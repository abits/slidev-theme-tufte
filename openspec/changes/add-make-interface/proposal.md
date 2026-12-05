# Proposal

## Why

The project's workflows are spread over three tools: `npm run` scripts (dev, build, export, screenshot, test), a Makefile (`lint-md`, `sync-issues`) and loose commands in the README (`npx playwright install chromium`, `npm version`, `npm pack --dry-run`, `git push --follow-tags`, `npm publish`). The release steps exist only as prose, so every step is typed by hand and a step can be skipped. A contributor or an agent has to know which tool owns which task.

## What Changes

- The Makefile becomes the single interface for every workflow of this repository: setup, usage (run, build, export, screenshots), development (tests, lint, checks, specs), and publishing (bump, pack, push, publish).
- `make` with no target prints a help list generated from the targets themselves.
- Dependencies install on demand: a target that needs `node_modules` installs it first, so nobody has to remember `npm install`.
- Publishing is guarded: `make publish` refuses to run on a dirty tree, off `main`, with failing checks, or without an explicit `CONFIRM=yes`.
- README, `AGENTS.md`, `CLAUDE.md`, `docs/` and `.claude/rules/` name only `make` targets for these flows.
- `package.json` scripts stay as the implementation that the targets call; they are no longer documented as the interface.

Assumptions (recorded instead of asked):

- "All usage workflows" means this repository's own: running and exporting the demo deck and the example vault. Using the theme from another project (`npm install slidev-theme-tufte`) is documented for consumers and stays plain npm, because they do not have this Makefile.
- Publishing to npm stays a deliberate, separate step after the release commit and tag are pushed, never part of a plain check.

## Capabilities

### New Capabilities

- `make-workflows`: the `make` targets, their defaults, guards and error behavior, as the one interface to setup, usage, development and publishing.

### Modified Capabilities

None. `openspec/specs/` is empty.

## Impact

- `Makefile` is rewritten; `package.json` scripts are unchanged unless a target needs a new one.
- Docs change: `README.md` (Contributing, Releasing), `AGENTS.md` (Commands), `CLAUDE.md`, `.claude/rules/pre-commit-checklist.md`, `docs/team.md` if it names npm commands.
- `.claude/settings.json` permissions gain the safe targets (`make check`, `make test`) beside `make lint-md`.
- No new dependency. Publishing and pushing are outward-facing: they are the guarded part of the design.
