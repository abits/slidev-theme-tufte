# Tasks

## 1. Look at real exports

- [ ] 1.1 Collect two real SVG exports (one from excalidraw.com with text and an arrow, one from the Obsidian plugin's auto-export with its `.excalidraw.md`) into `test/fixtures/`. Record in design.md what each contains: root `width`/`height`/`viewBox`, background rect, `@font-face` form, payload comment, and every `font-family` value (the exact family names, to match the `@font-face` rules in group 2). Verify by listing those features per file. Adjust the cleaning rules in design.md if a feature differs.
- [ ] 1.2 Verify that Slidev's Markdown pipeline passes a single-line inline `<svg>` inside a component tag to Vue unchanged, in the dev server and `slidev build`, with a hand-made slide. Record the result (and any escaping needed) in design.md.

## 2. Fonts

- [ ] 2.1 Compare every `font-family` value recorded in task 1.1 with the Excalidraw families in `fonts.txt` from `add-make-fonts`, and add a line there for any family it lacks. Verify, after `make fonts`, that a test `<svg>` with `font-family="Excalifont"` text renders in Excalifont in the dev server with the network blocked.
- [ ] 2.2 Name the Excalidraw fonts in the README Fonts section that `add-make-fonts` rewrites: installed by `make fonts`, not shipped. Verify `make lint-md` passes and `npm pack --dry-run` lists no font file.

## 3. SVG cleaning and lookup

- [ ] 3.1 Create `setup/excalidraw.ts` with `cleanSvg` (script, handlers, remote refs, remote fonts, payload comment, background rect, root sizing; `font-family` stays as exported) and verify with `npm test` cases built from the fixtures: each rule alone, `background` on and off, and an already clean SVG left unchanged.
- [ ] 3.2 Add `findExport` with the lookup order from design.md and the stale check; verify with tests for each name form (`x.excalidraw`, `x.excalidraw.md`, `x.svg`, `x.excalidraw.svg`), the missing case and the stale case (using `utimes`).

## 4. Component and transformer

- [ ] 4.1 Create `components/Excalidraw.vue` (figure, role, aria-label, optional caption, `background` attribute) and the CSS block in `styles/tufte.css`; verify in `make dev` or `npm run dev` that a pasted `<svg>` scales to the column, keeps its proportions and sits on the paper colour.
- [ ] 4.2 Extend `setup/transformers.ts` so `<Excalidraw src="…" … />` is replaced by the component with the cleaned SVG as its content, resolving `src` from the slide's folder; verify with `slidev build` of a test slide, by serving the build from a folder without the source and checking the drawing shows.
- [ ] 4.3 Add the placeholder and the two warnings (missing, stale); verify with tests that a missing export yields the placeholder markup and a warning and that nothing throws.

## 5. Obsidian embeds

- [ ] 5.1 In `setup/obsidian.ts`, resolve `![[x.excalidraw]]`, `![[x.excalidraw.md]]` and `![[x.svg]]` to the drawing figure (scene candidates tried explicitly, `|480` as width, other text as the accessible name); verify with tests in `test/obsidian.test.ts` including that the note's text is no longer transcluded.
- [ ] 5.2 Add a drawing and its `.excalidraw.svg` export to `examples/vault` and a slide that embeds it to `examples/vault/Talks/Response times.md`; verify by serving the example talk and seeing the drawing.

## 6. Docs and example

- [ ] 6.1 Add a drawing slide to `example.md`, regenerate the screenshots with `npm run screenshot`, and verify the new screenshot shows the figure with its caption in the Excalidraw font.
- [ ] 6.2 Document the component and the `src` forms in `README.md` and the plugin's auto-export setting, the embed forms and the stale/missing warnings in `docs/obsidian.md`; verify `make lint-md` passes and that every attribute in the text matches the component.
- [ ] 6.3 Run `npm test` and `npm run build` and verify both pass with the new files, that an exported PDF of the example deck shows the drawing in the Excalidraw font, and that `npm pack --dry-run` includes `components/Excalidraw.vue` and `setup/excalidraw.ts` and no font file.

## Workflow follow-up

- Run `openspec validate add-excalidraw-drawings --strict` before review.
- Archive the change after merge, which creates `openspec/specs/excalidraw-drawings/`.
