# One interface for every workflow of this repository. `make` lists the targets.
# Targets call the npm scripts in package.json; they add ordering, guards and options.
# Needs GNU make and a POSIX shell.

.DEFAULT_GOAL := help
.PHONY: help install install-browser fonts dev build export screenshot vault clean clean-all \
	test lint-md check spec-list spec-validate sync-issues pack release publish

DECK ?= example.md
PORT ?=
CHROMIUM ?=
BUMP ?=
CONFIRM ?=
FONTS_DIR ?=

port_flag = $(if $(PORT),--port $(PORT))
browser_flag = $(if $(CHROMIUM),--executable-path $(CHROMIUM))
need = command -v $(1) >/dev/null || { echo "$(1) is required: $(2)"; exit 1; }

help: ## Show this list
	@awk 'BEGIN {FS = ":.*## "} /^[a-zA-Z_-]+:.*## / {printf "  %-15s %s\n", $$1, $$2}' $(MAKEFILE_LIST)

# Setup

node_modules: package-lock.json
	npm ci
	@touch $@

install: ## Install dependencies (again)
	npm ci
	@touch node_modules

install-browser: node_modules ## Install Playwright's Chromium for export and screenshots
	npx playwright install chromium

fonts: ## Install the theme's fonts for your user account: FONTS_DIR=folder to use another folder
	@$(call need,curl,https://curl.se)
	@$(call need,unzip,apt install unzip)
	@$(call need,woff2_decompress,apt install woff2 or brew install woff2)
	@command -v sha256sum >/dev/null || $(call need,shasum,it comes with Perl)
	@test "$$(uname -s)" != Linux || $(call need,fc-cache,apt install fontconfig)
	@FONTS_DIR="$(FONTS_DIR)" bash scripts/fonts.sh

# Usage

dev: node_modules ## Serve a deck: DECK=example.md, PORT=
	npx slidev $(DECK) $(port_flag)

build: node_modules ## Build the example deck into dist/
	npm run build

export: node_modules ## Export the example deck as PDF: CHROMIUM=path to use a system browser
	npm run export -- $(browser_flag)

screenshot: node_modules ## Re-render screenshots/: CHROMIUM=path to use a system browser
	npm run screenshot -- $(browser_flag)

vault: node_modules ## Serve the example vault's talk with this working copy as theme: PORT=
	cd "examples/vault/Talks" && npx slidev "Response times.md" --theme ../../.. $(port_flag)

clean: ## Remove build output and the PDFs exported into the repository root
	rm -rf dist
	rm -f *.pdf

clean-all: clean ## Also remove node_modules
	rm -rf node_modules

# Development

test: node_modules ## Run the tests
	npm test

# Skips the files `openspec init` generates (`openspec update` overwrites them)
# and the Slidev/Obsidian deck sources, which are slide syntax, not prose.
lint-md: ## Lint the prose
	npx --yes markdownlint-cli2 "**/*.md" "#node_modules" "#.cache" "#.agents/skills/**" "#.claude/skills/**" "#example.md" "#examples/**"

check: test lint-md build ## Run tests, prose lint and build, stopping at the first failure

spec-list: ## List OpenSpec changes in flight
	@$(call need,openspec,npm install -g @fission-ai/openspec)
	openspec list

spec-validate: ## Validate all OpenSpec changes and specs
	@$(call need,openspec,npm install -g @fission-ai/openspec)
	openspec validate --all --strict

sync-issues: ## Mirror openspec/changes/*/tasks.md into GitHub issues
	@$(call need,gh,https://cli.github.com)
	@$(call need,jq,https://jqlang.org)
	@$(call need,openspec,npm install -g @fission-ai/openspec)
	bash scripts/sync-issues.sh

# Publishing

pack: ## List what the npm package would contain
	npm pack --dry-run

release: ## Bump, commit, tag and push a release from main: BUMP=patch|minor|major
	@case "$(BUMP)" in patch|minor|major) ;; *) echo "BUMP must be one of: patch, minor, major"; exit 1;; esac
	@test -z "$$(git status --porcelain)" || { echo "The working tree is not clean: commit or stash first"; exit 1; }
	@test "$$(git branch --show-current)" = main || { echo "Releases are cut from main: git switch main"; exit 1; }
	@git fetch --quiet origin main
	@test "$$(git rev-parse HEAD)" = "$$(git rev-parse origin/main)" || { echo "main differs from origin/main: pull or push first"; exit 1; }
	@$(MAKE) --no-print-directory check
	npm version $(BUMP)
	git push --follow-tags origin main

publish: ## Publish the released version to npm: CONFIRM=yes
	npm pack --dry-run
	@test "$(CONFIRM)" = yes || { echo "Nothing published: rerun with CONFIRM=yes"; exit 1; }
	@test -z "$$(git status --porcelain)" || { echo "The working tree is not clean: commit or stash first"; exit 1; }
	@tag=$$(git describe --exact-match --tags --match 'v*' HEAD 2>/dev/null) || { echo "HEAD has no version tag: run make release first"; exit 1; }; \
	git ls-remote --exit-code --tags origin "refs/tags/$$tag" >/dev/null || { echo "Tag $$tag is not pushed: run make release first"; exit 1; }
	npm publish
