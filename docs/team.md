# Agent team

Three Claude Code sub-agents work on this theme. They come from the [viber](https://github.com/abits/viber) scaffold. A theme has no backend, infrastructure or product roadmap of its own, so only the three roles that touch it are kept.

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

- Use the `Task` tool with `subagent_type: <role>`.
- Write `@agent-<role>` in a Claude Code message, for example `@agent-designer`.

## Plugins

Each agent file lists optional plugins from the [`sethdford/claude-skills`](https://github.com/sethdford/claude-skills) marketplace. Add the marketplace once with `/plugin marketplace add sethdford/claude-skills`. Then install what an agent file names.

## Issue sync

`/sync-issues` mirrors every `- [ ] N.M Task text` line under `openspec/changes/*/tasks.md` into a GitHub Issue. `make sync-issues` does the same. Every issue is labelled `openspec` and `openspec/<change-id>`.

The sync keeps the state in step:

- A ticked task closes its issue.
- An un-ticked task reopens it.
- A removed task closes it as an orphan.

A `PostToolUse` hook in `.claude/settings.json` runs the same sync in the background whenever a `tasks.md` is written. It needs `jq` and an authenticated `gh`.
