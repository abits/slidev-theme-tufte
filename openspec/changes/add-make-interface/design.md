# Design

## Context

The Makefile has two targets (`lint-md`, `sync-issues`); everything else is an npm script or README prose. `package.json` has the scripts `dev`, `build`, `export`, `screenshot`, `test`. Docs and `.claude/rules/pre-commit-checklist.md` quote npm commands; `.claude/settings.json` allows `make lint-md`. Slidev's CLI takes `-t/--theme` and `--executable-path` (checked on 53.1.0). See proposal.md for scope and assumptions.

## Goals / Non-Goals

**Goals:**

- One discoverable command set; `make` alone explains it.
- Release and publish are a guarded sequence in code, not a checklist in prose.
- Works the same for a person and for an agent (no prompts that block a non-interactive shell).

**Non-Goals:**

- Replacing npm as the package tooling; `npm run` keeps working.
- Consumer workflows outside this repo.
- CI configuration, Windows support (GNU make and a POSIX shell are assumed).
- Splitting the Makefile into includes; one file stays readable at this size.

## Decisions

- **Make wraps `npm run`, it does not replace it.** `make dev` runs `npm run dev`. The scripts remain the one definition of each command, `npm test` keeps working for tooling that expects it, and the Makefile adds ordering, guards and variables. Alternative: delete the scripts and call `npx slidev` from make. Rejected: it duplicates nothing but removes the conventional entry points for no gain.
- **Self-documenting help.** Each public target carries a `## description` comment; `help` (the default goal) greps the Makefile for them with `awk`. Variables are documented in the same comment. Alternative: a hand-written `echo` list. Rejected: it drifts, which the spec scenario "New target appears in help" forbids.
- **Install by file dependency.** `node_modules: package-lock.json` runs `npm ci` (or `npm install` if there is no lock) and touches `node_modules`; targets that need dependencies list it as a prerequisite. This gives the on-demand install without a flag file. `make install` forces it.
- **`check` = `test`, `lint-md`, `build`**, matching the pre-commit checklist. `lint-md` keeps its name because `.claude/settings.json` and the checklist refer to it.
- **Options as variables:** `CHROMIUM`, `BUMP`, `CONFIRM`, `PORT`, `DECK` (for `make dev DECK=path.md`). Defaults keep the plain command working.
- **`make vault` uses `slidev --theme ../../..`** on the example note, instead of editing the note's `theme:` line as the README tells people to now. If `--theme` does not take a path on 53.1.0, task 1.1 finds the fallback before anything else depends on it.
- **Release is a recipe with explicit guards**, run in this order: valid `BUMP`; clean tree; on `main`; `git fetch` and local equals remote; `make check`; `npm version $(BUMP)`; `git push --follow-tags`. Each guard is a small `@test` or `@git` line with its own message. The guard that `npm version` itself performs (clean tree) is kept anyway so the message is ours.
- **Release commits go to `main`.** `.claude/rules/git-hygiene.md` says never commit to `main`. `npm version` makes its commit where it runs, so `release` is the one allowed exception, and the rule gets a sentence saying so. Alternative: release from a branch and merge a PR. Rejected for a one-person project, and the tag would not be on `main`.
- **Publish is separate and needs `CONFIRM=yes`.** It runs `npm pack --dry-run` first so the file list is always printed. The tag guard (`git describe --exact-match --tags HEAD` plus `git ls-remote --tags origin`) stops publishing an unreleased commit. npm login is not scripted: the `npm publish` error is clear, and secrets stay out of the Makefile.
- **Tool checks via a tiny `need` function:** `need = @command -v $(1) >/dev/null || { echo "$(1) is required: $(2)"; exit 1; }`, used by `sync-issues`, the spec targets and `release`.

## Verified (tasks 1.1, 1.2)

- `slidev --theme ../../..` takes a path on 53.1.0: run from `examples/vault/Talks`, it serves `Response times.md` with this working copy's styles and leaves the note's `theme: tufte` untouched. No fallback needed.
- `npm ci` installs cleanly from the current `package-lock.json` (669 packages). With `node_modules: package-lock.json` plus `touch $@`, a second run skips the install and a newer lock file triggers it again.
- `make dev` calls `npx slidev $(DECK)` instead of `npm run dev`, because the npm script fixes `example.md` as the entry; with the default `DECK` it runs the same command.
- `make check` needed `openspec/.markdownlint.yaml`: OpenSpec writes requirement and scenario headings with their text directly below, which MD022 and MD032 reject. The file extends the root config and switches off only those two rules under `openspec/`.

## Risks / Trade-offs

- [A guard blocks a legitimate release] → Each message names the fix; `npm version` and `npm publish` still work directly, so the repo is never stuck.
- [`make publish` publishes something wrong] → Dry-run listing first, tag guard, explicit `CONFIRM=yes`; publishing stays a separate command from `release`.
- [Make and npm scripts drift] → Make never re-implements a script, it only calls it.
- [GNU make only] → `awk`-based help and `$(shell)` are used sparingly; stated in the docs.

## Open Questions

- Whether to add a `make doctor` that reports Node, npm and optional tool versions. It does not change specs or tasks, so it can wait.
