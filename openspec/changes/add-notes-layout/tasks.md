# Tasks

## 1. Confirm how a layout reads the note

- [x] 1.1 Spike in a throwaway slide: read the slide's own note from inside a layout by page number (via `useSlideInfo`, or `$slidev.nav`) and verify it is correct in the dev server, on the overview page and in `npx slidev export`, for both Slidev 52.x and the pinned 53.1.0. Record the working lookup in design.md.

## 2. The layout

- [ ] 2.1 Create `layouts/notes.vue` as specified (margin slot first, then note HTML, else no margin) and verify with the example deck: a slide with notes shows them in the margin, a slide with `::margin::` shows only that, a slide with neither looks like `default`.
- [ ] 2.2 Add a rule to `styles/tufte.css` only if note markup (lists, links, code) renders differently from margin text, and verify visually in `npm run dev`.
- [ ] 2.3 Add a `notes` slide to `example.md`, regenerate `screenshots/` with `npm run screenshot`, and verify the new screenshot shows the margin note (needs the Playwright install script approved).

## 3. Docs

- [ ] 3.1 Update the layouts section of `README.md` (now six layouts, add the `notes` row and the warning that the audience sees the notes) and verify `make lint-md` passes.
- [ ] 3.2 Check that `docs/obsidian.md` still describes how Obsidian notes map to slide notes correctly with this layout, and add one sentence if not. Verify by reading the page against the example vault.

## Workflow follow-up

- Run `openspec validate add-notes-layout` before review.
- Archive the change after merge, which creates `openspec/specs/notes-layout/`.
