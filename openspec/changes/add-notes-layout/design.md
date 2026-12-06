# Design

## Context

`layouts/default.vue` already adds a `with-margin` class and an `<aside class="margin">` when the `margin` slot is filled; `styles/tufte.css` styles both. Slidev keeps each slide's note as Markdown (`note`) and as rendered HTML (`noteHTML`) on the slide route (`meta.slide`), where its own notes page reads it. Slidev exposes it through `useSlideInfo(no)` and `NoteStatic`. See proposal.md for scope and assumptions.

## Goals / Non-Goals

**Goals:**

- Reuse the `default` markup and CSS so notes look exactly like margin text.
- Work in the dev server, in `slidev build` and in `slidev export`.

**Non-Goals:**

- Styling presenter view, a print route, or a handout page with thumbnails.
- A deck-wide switch.
- Reading notes from Obsidian files other than the slide's own comment.

## Decisions

- **Own layout file, not a `default` option.** `layouts/notes.vue` copies the six-line `default` template and fills the aside from the note. Alternative: a frontmatter flag on `default`. Rejected: it makes `default` depend on Slidev internals for every slide and hides the behaviour from the layouts table.
- **Render `noteHTML` with `v-html`.** Slidev has already turned the note's Markdown into HTML, so the layout does not need a Markdown parser. The notes are the author's own deck text, so this adds no new trust boundary. Alternative: `NoteStatic`. Rejected: it adds the note panel's click and scroll behaviour, which a static margin does not need.
- **Slot wins.** `v-if="$slots.margin"` is checked first, then the note, so `::margin::` overrides. This matches the way `fullwidth` and `default` already treat the slot.
- **Look up the slide's own note by page number** (`$page` from the slide context), not `currentSlideRoute`, so overview and print render each slide's own note, not the current one. Verified in task 1.1 (see below).
- **Read `noteHTML` from the slide's route, through public exports only:**

  ```ts
  import { useNav, useSlideContext } from '@slidev/client'
  const { $page } = useSlideContext()
  const { slides } = useNav()
  const noteHTML = computed(() => slides.value[$page.value - 1]?.meta?.slide?.noteHTML)
  ```

  Slidev puts the rendered note on every slide route (`meta.slide.noteHTML`) in dev, build and export; a build blanks only the Markdown `note`. Alternative: `useSlideInfo($page)`. It gives the same result but is not exported from `@slidev/client`, so it needs the deep import `@slidev/client/composables/useSlideInfo.ts` (without `.ts` the import fails to resolve) and fetches each slide's JSON from the dev server. Rejected for the deep import.

## Spike result (task 1.1)

A throwaway deck with three slides (a note with Markdown, a plain note, no note) and a layout printing both lookups gave each slide its own note, and an empty result for the slide without one, in all of these:

| Surface | Slidev 53.1.0 | Slidev 52.20.1 |
|---|---|---|
| Dev server, slide view | yes | not run (overview covers it) |
| Dev server, overview | yes | yes |
| Dev server, note edited while running | yes, after reload | not run |
| `slidev export` (PDF, system Chromium) | yes | yes |
| `slidev build`, served statically | yes | yes |

## Implementation notes

- Note markup (bold, links, lists) already renders like margin text with the existing `.margin` rules, so `styles/tufte.css` is unchanged (task 2.2).
- `screenshots/10.png` was exported into a scratch folder and copied in, not regenerated with `npm run screenshot`, because Slidev deletes the output folder first and would remove `screenshots/obsidian.png` (#44).

`slidev build --without-notes` empties `noteHTML`, so the layout then falls back to no margin, which matches the fallback below.

## Risks / Trade-offs

- [Notes leak to the audience] → The layout is opt-in per slide, and the README says so next to the layout.
- [Slidev internal API for notes changes] → The theme supports Slidev 52 and later. Task 1.1 checks 52 and the pinned dev version; the lookup lives in one file.
- [`noteHTML` is missing in some builds] → Fall back to the plain `note` text in a paragraph, then to no margin.
