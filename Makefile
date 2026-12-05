.PHONY: lint-md sync-issues

# Skips the files `openspec init` generates (`openspec update` overwrites them)
# and the Slidev/Obsidian deck sources, which are slide syntax, not prose.
lint-md:
	npx --yes markdownlint-cli2 "**/*.md" "#node_modules" "#.agents/skills/**" "#.claude/skills/**" "#example.md" "#examples/**"

sync-issues:
	bash scripts/sync-issues.sh
