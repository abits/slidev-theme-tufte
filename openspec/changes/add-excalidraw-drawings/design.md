# Design

## Context

- The theme already has a Node-side Markdown transformer (`setup/transformers.ts` → `setup/obsidian.ts`) that rewrites embeds before Slidev parses them, and a vault lookup `resolveInVault`. Images become `<img src>` URLs (`/@fs/…` in dev, a relative path in builds); tests live in `test/obsidian.test.ts` and run with `node --test`.
- Obsidian's Excalidraw plugin stores a drawing as `Name.excalidraw.md` (frontmatter plus a `compressed-json` block) and can auto-export `Name.excalidraw.svg` and `.png` beside it (Context7 docs of the plugin). A legacy drawing is `Name.excalidraw` (JSON). `excalidraw.com` exports SVG with `exportToSvg`, which needs a DOM and returns an SVG element.
- Observed: `resolveInVault` adds `.md` only to links with no extension, and `x.excalidraw` has one (`.excalidraw`). So `![[x.excalidraw]]` finds no file, and `![[x.excalidraw.md]]` transcludes the note's placeholder text.
- The theme's constraints: local fonts (TeX Gyre Pagella, installed on the computer), light paper, no web font provider (intend.md). Excalidraw's fonts follow the same rule: installed on the computer, by `make fonts` from `add-make-fonts`. The `.woff2` files in `@excalidraw/excalidraw/dist/prod/fonts` are not redistributed: in 0.18.1 they carry no licence texts, and the name tables of Cascadia Code, Liberation Sans and Excalifont contradict the OFL. Its font families are Virgil, Excalifont, Nunito, Lilita One, Comic Shanns, Cascadia, Liberation Sans and Assistant, plus `Helvetica`, a system name without a file. See proposal.md for scope and assumptions.

## Goals / Non-Goals

**Goals:**

- A drawing is a first-class figure: styled by the theme, accessible, sized by the column.
- One code path for dev, build and export, with no run-time fetch.
- The pure parts (cleaning, lookup, rewriting) are unit-tested in Node.

**Non-Goals:**

- Rendering `.excalidraw` JSON or the compressed `.excalidraw.md` scene to SVG ourselves. That means shipping `@excalidraw/utils` (needs a DOM and loads fonts from a CDN by default) or a headless browser, for a feature the plugin's auto-export already provides.
- Fonts for non-Latin scripts (Excalidraw's CJK and other subsets); such text falls back to a system font.
- Live reload when the SVG file changes; editing the slide reloads it.
- Editing drawings, dark mode, animation, links inside drawings.

## Decisions

- **Inline the SVG on the Node side.** The transformer reads the file and puts the cleaned markup into the component's slot. Alternatives: `<img>` (no theme styling, no cleaning, fonts inside an image cannot use the page's font), a run-time `fetch` of the file (needs URL handling for dev, build and export, and fails offline), or `?raw` imports (cannot reach the vault). Inlining avoids all three and makes "same in dev, build and export" true by construction.
- **`<Excalidraw>` is a thin figure component.** `components/Excalidraw.vue` renders `<figure class="excalidraw" role="img" :aria-label>` with the default slot and an optional `<figcaption>`. The transformer turns `<Excalidraw src="x.svg" … />` into `<Excalidraw …>{svg}</Excalidraw>`; an author can also paste an `<svg>` into the tag by hand and get the same figure without the transformer.
- **One module for the SVG work, `setup/excalidraw.ts`**, beside `obsidian.ts` and with the same style: pure functions `findExport(file)`, `cleanSvg(svg, { background })` and `figure(file, opts)`, so tests need no Slidev. `obsidian.ts` calls it when an embed resolves to a drawing.
- **Finding the export.** For a requested name, try in order: the name if it ends in `.svg`; `<base>.excalidraw.svg`; `<base>.svg`, where `<base>` strips `.excalidraw` and `.md`. The scene is `<base>.excalidraw.md` or `<base>.excalidraw`. Embed lookup tries the scene candidates explicitly, because the extension rule above cannot resolve them.
- **Cleaning is a short list of regex rewrites, not an SVG parser:** drop `<script>…</script>`, drop `on…=` attributes, drop `href`/`xlink:href` values that start with `http(s):` or `//`, drop `@font-face` blocks whose `src` is not a `data:` URI (the page's own faces replace them), drop Excalidraw's `<!-- payload-… -->` comment (it is the scene and can be large), drop the first full-canvas `<rect>` unless `background`, and replace fixed `width`/`height` on the root with the `viewBox` so CSS sizes it. Alternative: an XML parser. Rejected for a dependency; the input is the author's own export, and the rules are tested on real exports (task 1.1).
- **Fonts come from the computer.** The transformer leaves `font-family` alone, so the inline SVG's text uses the installed Excalidraw fonts, and an `@font-face` with a `data:` source from the export is kept. Where a family is missing, the browser uses the drawing's own fallback list. `Helvetica` resolves through the system's usual alias (Liberation Sans on Linux). Alternatives: vendor the `.woff2` files into the package (rejected 2026-12-06: this project would redistribute files whose licence metadata is inconsistent, see `add-make-fonts`); copy them from `@excalidraw/excalidraw` at install time (rejected: same files, plus React and a large dependency).
- **Failure is soft.** A missing export renders `<figure class="excalidraw missing">` with the name, and `console.warn` names the drawing and the export step. A stale export (scene `mtime` newer) warns once per drawing. Build exit status is unchanged.
- **Embed width** reuses `media()`'s `|480` rule, so Obsidian users keep one habit.

## Risks / Trade-offs

- [Authors must export an SVG; a fresh drawing shows a placeholder until they do] → The warning says exactly how; in the plugin it is a one-time auto-export setting, documented in `docs/obsidian.md`. Rendering scenes directly stays a possible later change.
- [Excalidraw's SVG structure changes between versions and breaks a cleaning rule] → Each rule is a separate tested function and failing to match leaves the markup unchanged, never broken.
- [Regex cleaning misses a hostile construct] → The SVG is the author's own file, the same trust as the rest of the note; scripts, handlers and remote references are the cases that matter and are tested. The README states that the SVG is inlined as is otherwise.
- [A computer without the Excalidraw fonts shows the drawing in a fallback font] → `make fonts` installs them; the README's Fonts section names them. The drawing stays legible.
- [Excalidraw adds a family that `fonts.txt` does not list] → It falls back like a missing font until a line is added to `fonts.txt`.
- [Text outside Latin falls back to a system font] → Documented as a limit.
- [Inline SVG slows the markdown for very large drawings] → Payload comments are dropped, which is most of the size; no further handling.
- [`mtime` staleness is unreliable after a git checkout] → It only produces a warning, never an error.

## Open Questions

- Whether `.excalidraw.png` exports should be accepted as a fallback when no SVG exists. It would not change the specs for SVG, so it can wait.
