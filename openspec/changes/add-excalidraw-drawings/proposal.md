# Proposal

## Why

Excalidraw is the usual tool for the sketches that go with a talk, and it is built into Obsidian through a plugin. Today a drawing reaches a slide only as a raster-style `<img>`, and an Obsidian embed `![[drawing.excalidraw]]` is worse: it finds the drawing's note file and pastes its placeholder text onto the slide. The drawing cannot be sized to the column, given a caption, kept free of the white box Excalidraw exports, or checked for network requests, and the theme's rules (local fonts, light paper, no decoration) do not apply to it.

## What Changes

- Add an `<Excalidraw>` component that sets an SVG drawing as a Tufte figure: scaled to the text column, on the slide's paper (no white background), with an accessible name and an optional caption.
- Add a Markdown transformer step that fills the component from a file. `<Excalidraw src="drawing.svg" caption="…" />` reads the file in Node and inlines the SVG, so dev, build and export behave identically and nothing is fetched at run time.
- Make Obsidian embeds work: `![[drawing.excalidraw]]`, `![[drawing.excalidraw.md]]` and `![[drawing.svg]]` resolve to the drawing's exported SVG through the existing vault lookup.
- Clean the SVG on the way in: remove scripts, event handlers, remote references and remote `@font-face` rules, so a drawing never makes a network request.
- Ship Excalidraw's fonts with the theme: every font family Excalidraw ships as a file (Latin subsets only), as local files with their OFL licences and `@font-face` rules, so drawings keep their hand-drawn text offline and in PDF export. A font is loaded only when a drawing on a slide uses it.
- A drawing whose SVG export is missing or older than the scene shows a visible placeholder and prints a warning that says how to export it; it does not fail the build.
- Document it (README, `docs/obsidian.md`), add an example drawing to the example vault and deck.

Assumptions (the request was one line; recorded instead of asked):

- "Based on SVG" means v1 draws the SVG that Excalidraw already exports (`excalidraw.com` "Export image → SVG", or the Obsidian plugin's auto-export, which writes `Name.excalidraw.svg` beside the drawing). Rendering a scene (`.excalidraw` JSON or `.excalidraw.md`) directly into SVG is out of scope, see design.md.
- Drawings use Excalidraw's own fonts, bundled in the package. Only the Latin subsets are shipped, so text outside Latin falls back to a system font. This is a deliberate change from the theme's "fonts are installed on the computer" rule, limited to these files: they are local, there is still no web font provider.

## Capabilities

### New Capabilities

- `excalidraw-drawings`: placing Excalidraw drawings on slides, from Markdown and from Obsidian embeds, as clean inline SVG figures.

### Modified Capabilities

None. `openspec/specs/` is empty, so the Obsidian embeds are not yet covered by a spec.

## Impact

- New `components/Excalidraw.vue` and `setup/excalidraw.ts`; `setup/transformers.ts` and `setup/obsidian.ts` call it. A small CSS block in `styles/tufte.css`.
- Tests in `test/` for the SVG cleaning, file lookup and embed rewriting (`npm test`).
- `examples/vault` gains a drawing and its SVG export; `example.md` gains a slide; screenshots regenerate.
- New `fonts/excalidraw/` (vendored `.woff2` files and OFL licence texts) and `styles/excalidraw-fonts.css`; `package.json` `files` gains `fonts`, so the package grows by the size of the subsets (measured in task 2.1).
- `README.md` (components, Obsidian, and the Fonts section, which says the theme loads no web fonts) and `docs/obsidian.md`; no new npm dependency.
- Behavior change: `![[x.excalidraw.md]]` no longer pastes the note text onto the slide.
