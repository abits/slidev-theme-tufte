# Agent team

This project carries a small Claude Code sub-agent team taken from the [viber](https://github.com/abits/viber) scaffold. A theme has no backend, infrastructure or product roadmap of its own, so only the three roles that touch it are kept.

## Flow

    intend.md
        ↓
    openspec change (proposal.md · design.md · tasks.md)
        ↓
    designer  →  frontend-engineer  →  qa-engineer  →  merge

## Roles

| Role              | File                                  | Focus                                                     |
|-------------------|---------------------------------------|-----------------------------------------------------------|
| Designer          | `.claude/agents/designer.md`          | Typography, layout, Tufte principles, accessibility       |
| Frontend engineer | `.claude/agents/frontend-engineer.md` | Layouts, Vue components, styles, setup code, and tests    |
| QA engineer       | `.claude/agents/qa-engineer.md`       | Test plan, rendered-deck checks, sign-off before merge    |

## How to invoke

- `Task` tool with `subagent_type: <role>`
- `@agent-<role>` shorthand in a Claude Code message (e.g. `@agent-designer`)

## Plugins

Each agent file lists optional plugins from the [`sethdford/claude-skills`](https://github.com/sethdford/claude-skills) marketplace. Add it once with `/plugin marketplace add sethdford/claude-skills`, then install what an agent file names.

## Issue sync

`/sync-issues` (or `make sync-issues`) mirrors every `- [ ] N.M Task text` line under `openspec/changes/*/tasks.md` into a GitHub Issue and keeps their state in step: ticked closes, un-ticked reopens, removed closes as orphan. Every issue is labelled `openspec` and `openspec/<change-id>`. A `PostToolUse` hook in `.claude/settings.json` runs the same sync in the background whenever a `tasks.md` is written. It needs `gh` (authenticated) and `jq`.
