# make-workflows Specification

## Purpose

Gives contributors and agents one interface, `make`, for every workflow of this repository, from setup to publishing, with guards on the steps that cannot be undone.

## Requirements

### Requirement: Help lists every target
Running `make` without a target SHALL print every public target with a one-line description and SHALL change nothing.

#### Scenario: Default target
- **WHEN** a user runs `make`
- **THEN** a list of targets with descriptions is printed and the exit status is 0

#### Scenario: New target appears in help
- **WHEN** a target is added with a description comment
- **THEN** it appears in the `make` output without editing a separate list

### Requirement: One target per workflow
The Makefile SHALL provide a target for each of these workflows: install dependencies, install the export browser, run the dev server, build, export a PDF, regenerate screenshots, preview the example vault, run tests, lint prose, run all checks, sync issues, validate specs, clean, bump the version, pack, push a release and publish.

#### Scenario: Daily flows
- **WHEN** a user runs `make dev`, `make build`, `make export` or `make screenshot`
- **THEN** the matching action runs on `example.md` as the npm scripts do today

#### Scenario: Example vault
- **WHEN** a user runs `make vault`
- **THEN** the example vault's talk is served with this working copy as its theme, with no edit to the note

### Requirement: Dependencies install on demand
A target that needs installed dependencies SHALL install them first when `node_modules` is missing or older than `package-lock.json`, and SHALL NOT reinstall otherwise.

#### Scenario: Fresh clone
- **WHEN** a user runs `make dev` in a clone with no `node_modules`
- **THEN** dependencies are installed, then the dev server starts

#### Scenario: Already installed
- **WHEN** `node_modules` is newer than `package-lock.json`
- **THEN** no install runs

### Requirement: Check bundles the pre-commit steps
`make check` SHALL run the tests, the prose lint and the example build, and SHALL stop with a non-zero status at the first failing step.

#### Scenario: A test fails
- **WHEN** a test fails during `make check`
- **THEN** the later steps do not run and `make` exits non-zero

### Requirement: Options are passed as variables
Targets SHALL take options as make variables, documented in the help text, so a flag is not edited into the Makefile.

#### Scenario: System browser
- **WHEN** a user runs `make screenshot CHROMIUM=/usr/bin/chromium`
- **THEN** the export uses that browser instead of Playwright's

### Requirement: Release is a guarded sequence
`make release BUMP=<patch|minor|major>` SHALL require a clean working tree on `main` that is up to date with its remote and that passes `make check`. It SHALL then bump the version, create the commit and tag, and push them with the tag. A missing or invalid `BUMP` SHALL fail before anything changes.

#### Scenario: Dirty tree
- **WHEN** the working tree has uncommitted changes
- **THEN** `make release` exits non-zero before changing the version and says why

#### Scenario: Invalid bump
- **WHEN** `BUMP` is empty or not one of patch, minor, major
- **THEN** `make release` exits non-zero and lists the valid values

#### Scenario: Successful release
- **WHEN** all guards pass
- **THEN** the version in `package.json` is bumped, a commit and a tag are created, and both are pushed

### Requirement: Publish needs explicit confirmation
`make publish` SHALL run `npm pack --dry-run`, SHALL refuse unless `CONFIRM=yes` is set, the tree is clean, and HEAD carries a version tag that is pushed, and only then SHALL run `npm publish`.

#### Scenario: No confirmation
- **WHEN** a user runs `make publish` without `CONFIRM=yes`
- **THEN** the package contents are listed, nothing is published, and the exit status is non-zero

#### Scenario: Untagged commit
- **WHEN** HEAD has no pushed version tag
- **THEN** `make publish` refuses and points to `make release`

### Requirement: Unknown prerequisites fail clearly
When a required external tool is missing (`gh` or `jq` for issue sync, `openspec` for spec targets), the target SHALL fail with a message naming the tool and how to get it.

#### Scenario: openspec not installed
- **WHEN** `make spec-validate` runs and `openspec` is not on the PATH
- **THEN** the target exits non-zero and names `openspec`

### Requirement: Docs name only make targets
The README, AGENTS.md and CLAUDE.md SHALL describe setup, development and release using `make` targets and SHALL NOT present raw `npm run` or `npm version` commands as the way to do them.

#### Scenario: Releasing section
- **WHEN** a reader follows the Releasing section of the README
- **THEN** every step is a `make` command
