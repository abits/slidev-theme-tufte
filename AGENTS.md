# AGENTS.md

Instructions for coding agents working in this repository.

## Project

**slidev-theme-tufte** is a [Slidev](https://sli.dev) theme after Edward Tufte: show the data, maximise data-ink, no chartjunk. It also presents Obsidian notes as decks (see `docs/obsidian.md`).

Read `intend.md` for the current problem, goals, and constraints before proposing or changing anything.

## Layout

- `layouts/`, `components/`, `styles/`, `slide-bottom.vue` and `setup/` are what the npm package ships (`files` in `package.json`).
- `example.md` is the demo deck; `screenshots/` are rendered from it.
- `test/` holds `node --test` tests.

## Commands

- `npm run dev` serves `example.md`; `npm run build` builds it.
- `npm test` runs the tests.
- `npm run screenshot` re-renders `screenshots/`.
- `make lint-md` lints prose (`markdownlint-cli2`).

## Workflow

Requirements and tech decisions are drafted with OpenSpec; everything lives under `openspec/`.

- `openspec/specs/` describes what the theme does today.
- `openspec/changes/<name>/` holds work in flight: `proposal.md` (why), `design.md` (how), `specs/` (behaviour deltas), and `tasks.md` (implementation steps).
- Start new work as a change (`openspec new change "<name>"`), implement it task by task, ticking each box in `tasks.md`, then archive it (`openspec archive <name>`).
- Run `openspec list` to see active changes and `openspec validate <name>` before handing a change off.
