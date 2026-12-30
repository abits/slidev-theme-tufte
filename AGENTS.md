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

`make` lists every target; use the targets, not raw `npm run` commands.

- `make dev` serves `example.md`; `make build` builds it; `make vault` serves the example vault's talk.
- `make fonts` installs the fonts listed in `fonts.txt`; run it before `make export` or `make screenshot` on a fresh computer.
- `make test` runs the tests; `make lint-md` lints prose (`markdownlint-cli2`); `make check` runs both plus the build.
- `make screenshot` re-renders `screenshots/`.
- `make spec-validate` validates the OpenSpec changes and specs.
- `make release BUMP=…` and `make publish CONFIRM=yes` cut and publish a release; run them only when the user asks.

## Workflow

Requirements and tech decisions are drafted with OpenSpec; everything lives under `openspec/`.

- `openspec/specs/` describes what the theme does today.
- `openspec/changes/<name>/` holds work in flight: `proposal.md` (why), `design.md` (how), `specs/` (behaviour deltas), and `tasks.md` (implementation steps).
- Start new work as a change (`openspec new change "<name>"`), implement it task by task, ticking each box in `tasks.md`, then archive it (`openspec archive <name>`).
- Run `openspec list` to see active changes and `openspec validate <name>` before handing a change off.
