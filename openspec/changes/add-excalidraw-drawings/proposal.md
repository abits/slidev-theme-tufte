# Proposal

## Why

Excalidraw is the usual tool for the sketches that go with a talk, and it is built into Obsidian through a plugin. Today a drawing reaches a slide only as a raster-style `<img>`, and an Obsidian embed `![[drawing.excalidraw]]` is worse: it finds the drawing's note file and pastes its placeholder text onto the slide. The drawing cannot be sized to the column, given a caption, kept free of the white box Excalidraw exports, or checked for network requests, and the theme's rules (local fonts, light paper, no decoration) do not apply to it.

## What Changes

- Add an `<Excalidraw>` component that sets an SVG drawing as a Tufte figure: scaled to the text column, on the slide's paper (no white background), with an accessible name and an optional caption.
- Add a Markdown transformer step that fills the component from a file. `<Excalidraw src="drawing.svg" caption="…" />` reads the file in Node and inlines the SVG, so dev, build and export behave identically and nothing is fetched at run time.
- Make Obsidian embeds work: `![[drawing.excalidraw]]`, `![[drawing.excalidraw.md]]` and `![[drawing.svg]]` resolve to the drawing's exported SVG through the existing vault lookup.
- Clean the SVG on the way in: remove scripts, event handlers, remote references and remote `@font-face` rules, so a drawing never makes a network request.
- Keep the drawing's own font families. The theme ships no font files: like TeX Gyre Pagella, the Excalidraw fonts are installed on the computer, by `make fonts` (change `add-make-fonts`) or by hand, so drawings keep their hand-drawn text offline and in PDF export. A font the SVG embeds as a `data:` URI is kept.
- A drawing whose SVG export is missing or older than the scene shows a visible placeholder and prints a warning that says how to export it; it does not fail the build.
- Document it (README, `docs/obsidian.md`), add an example drawing to the example vault and deck.

Assumptions (the request was one line; recorded instead of asked):

- "Based on SVG" means v1 draws the SVG that Excalidraw already exports (`excalidraw.com` "Export image → SVG", or the Obsidian plugin's auto-export, which writes `Name.excalidraw.svg` beside the drawing). Rendering a scene (`.excalidraw` JSON or `.excalidraw.md`) directly into SVG is out of scope, see design.md.
- Drawings use Excalidraw's own fonts, installed on the computer like the theme's other fonts; where one is missing, the text falls back to the drawing's own fallback list. The package bundles no fonts: the files in `@excalidraw/excalidraw` carry no licence texts and partly inconsistent licence metadata, so this project does not redistribute them (decided 2026-12-06, see `add-make-fonts`).

## Capabilities

### New Capabilities

- `excalidraw-drawings`: placing Excalidraw drawings on slides, from Markdown and from Obsidian embeds, as clean inline SVG figures.

### Modified Capabilities

None. `openspec/specs/` is empty, so the Obsidian embeds are not yet covered by a spec.

## Impact

- New `components/Excalidraw.vue` and `setup/excalidraw.ts`; `setup/transformers.ts` and `setup/obsidian.ts` call it. A small CSS block in `styles/tufte.css`.
- Tests in `test/` for the SVG cleaning, file lookup and embed rewriting (`npm test`).
- `examples/vault` gains a drawing and its SVG export; `example.md` gains a slide; screenshots regenerate.
- No font files in the package; `add-make-fonts` lists the Excalidraw families among the fonts it installs.
- `README.md` (components, Obsidian, and the Fonts section, which says the theme loads no web fonts) and `docs/obsidian.md`; no new npm dependency.
- Behavior change: `![[x.excalidraw.md]]` no longer pastes the note text onto the slide.
