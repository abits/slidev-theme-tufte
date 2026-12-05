# Tasks

## 1. Check the assumptions

- [ ] 1.1 Verify that `slidev --theme ../../..` works with a path on 53.1.0 by serving `examples/vault/Talks/Response times.md` with it (no edit to the note), and record the result in design.md; if not, note the fallback.
- [ ] 1.2 Verify `npm ci` is usable with the current `package-lock.json` (reproducible install), and that `make`'s file-dependency rule re-runs it after the lock changes, using a throwaway target.

## 2. Setup, usage and help

- [ ] 2.1 Rewrite the Makefile skeleton: `.DEFAULT_GOAL := help`, the `help` target generated from `##` comments, the `node_modules` rule, `install` and `install-browser`. Verify `make`, `make help` list the targets and `make dev` in a clone without `node_modules` installs first, then starts.
- [ ] 2.2 Add `dev`, `build`, `export`, `screenshot` (with `CHROMIUM`, `PORT`, `DECK`) and `vault`, calling the npm scripts. Verify each runs on this repo, and `make screenshot CHROMIUM=/usr/bin/chromium` passes the flag.
- [ ] 2.3 Add `clean` (build output, `*.pdf`, generated `dist/`, never `node_modules` unless `make clean-all`) and verify with `git status` that no tracked file is touched.
- [ ] 2.4 Update README sections for install, dev and Obsidian example to use these targets and verify `make lint-md` passes.

## 3. Development flows

- [ ] 3.1 Add `test`, keep `lint-md` as is, add `check` (test, lint-md, build) and verify a deliberately failing test stops `make check` before `build`, then revert it.
- [ ] 3.2 Add `spec-validate` and `spec-list` using `openspec`, and `sync-issues` using the `need` helper for `gh`, `jq` and `openspec`. Verify a PATH without `openspec` gives the named-tool error.
- [ ] 3.3 Update `AGENTS.md` (Commands), `CLAUDE.md`, `.claude/rules/pre-commit-checklist.md` and `docs/team.md` to name make targets, and add `make check` and `make test` to the allow list in `.claude/settings.json`. Verify with `grep -rn "npm run" README.md AGENTS.md CLAUDE.md docs .claude/rules` that none remain as instructions.

## 4. Publishing

- [ ] 4.1 Add `pack` (`npm pack --dry-run`) and `release` with the guards in the order of design.md. Verify each guard in a scratch clone: invalid `BUMP`, dirty tree, wrong branch, behind remote, failing check each stop with their message, without changing `package.json`.
- [ ] 4.2 Add `publish` with the dry-run listing, the `CONFIRM=yes` guard and the pushed-tag guard. Verify without `CONFIRM`, on an untagged commit, and (against a scratch remote, with `npm publish --dry-run` substituted) the success path.
- [ ] 4.3 Rewrite the README Releasing section as `make release BUMP=…` then `make publish CONFIRM=yes`, add the release exception to `.claude/rules/git-hygiene.md`, and verify `make lint-md` passes.

## 5. Integration

- [ ] 5.1 From a fresh clone, run `make`, `make check`, `make vault` and `make pack` with no other command and verify they all work; confirm the spec requirements by walking the scenarios once.

## Workflow follow-up

- Run `openspec validate add-make-interface --strict` before review.
- Archive the change after merge, which creates `openspec/specs/make-workflows/`.
