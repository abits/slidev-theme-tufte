# Proposal

## Why

Tufte's handouts put the commentary beside the figure, not in a separate script. In Slidev, a slide's speaker notes (the HTML comment at its end) show only in presenter view. A deck cannot be printed or exported as a handout where each slide carries its own notes in the margin, which is how this theme already sets sidenotes and sources.

## What Changes

- Add a `notes` layout. It is the `default` layout with the margin column filled from the slide's own speaker notes.
- An explicit `::margin::` section on the slide wins over the notes, so a slide can still choose its own margin text.
- A slide without notes and without `::margin::` renders exactly like a `default` slide.
- Document the layout in the README and add a slide to `example.md`.

Assumptions (the request was one line; recorded here instead of asked):

- "Speaker notes layout" means showing notes on the slide for handouts and exports. Restyling the presenter view and a separate print route are out of scope.
- The layout is opt-in per slide (`layout: notes`). There is no deck-wide switch.

## Capabilities

### New Capabilities

- `notes-layout`: a slide layout that sets the slide's speaker notes in the Tufte margin column.

### Modified Capabilities

None. `openspec/specs/` has no capabilities yet, so the existing layouts are not covered by a spec.

## Impact

- New `layouts/notes.vue`; the CSS in `styles/tufte.css` is reused, with at most a small rule for note markup.
- `README.md` (layouts table, now six layouts) and `example.md`; screenshots regenerate with `npm run screenshot`.
- No new dependency. Note: the notes become visible to the audience on any slide that uses this layout.
