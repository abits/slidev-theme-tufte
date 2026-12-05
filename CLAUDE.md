# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository. Project instructions shared with other coding agents live in `AGENTS.md`, imported here:

@AGENTS.md

## OpenSpec in Claude Code

OpenSpec ships as skills in `.claude/skills/` (linked from `.agents/skills/`): `openspec-explore` to think a change through, `openspec-propose` to draft it, `openspec-apply-change` to implement it, and `openspec-archive-change` to finish it.

## Team

Three role-specific sub-agents live in `.claude/agents/`: designer, frontend engineer and QA engineer. See `docs/team.md` for the flow and the `/sync-issues` command.

## Hooks

- A `PostToolUse` hook in `.claude/settings.json` mirrors `openspec/changes/*/tasks.md` into GitHub Issues on write (needs `gh` and `jq`; silently skipped without them).
- A `TaskCompleted` hook blocks while `.env` is tracked in git.
