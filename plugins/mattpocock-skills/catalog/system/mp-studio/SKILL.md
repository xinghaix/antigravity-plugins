---
name: mp-studio
description: Open the visual Mattpocock Skills panel in the auxiliary pane to browse, toggle, preview, sync skills, orchestrate .scratch ticket waves with Antigravity 2.43+ run_workflow (with_budget/tokens_used)/swarm, inspect 24KB/20K rules budgets, or manage conversations via ConversationService.
---

# Mattpocock Skills (`mp-studio`)

This plugin provides the **Mattpocock Skills** (`v1.4.0`) visual UI panel in the auxiliary pane (`sidecar://mattpocock-skills/mp_studio/`).

## When to Surface the Studio Panel

Whenever the user asks to:
- open the Mattpocock Skills / dashboard / UI panel,
- browse, enable, disable, preview, or sync Matt Pocock's skills with upstream,
- deliver skills into a project's `.agents/skills/` directory or manage hierarchical `.agents/skills.json` / `rules.json` / `plugins.json` manifests (`Antigravity 2.43+`, with `~/` expansion and Workspace Trust awareness),
- track, star, pin, archive, delete, or dispatch `mp-studio` conversations via `ConversationService` (`flash_lite` / `flash` / `pro` tiers),
- visually initialize a repository (`setup-matt-pocock-skills`) or inspect Antigravity `2.43+` per-file (`24,000` bytes) and aggregate (`20,000` tokens) rules budgets,
- inspect `.scratch/` tracer-bullet ticket waves, `GLOSSARY.md`, or ADRs in Aux Pane tabs, or
- generate Antigravity `2.43+` `run_workflow` Python scripts (`with_budget`/`tokens_used` cost caps, model tiers, stateful two-axis review, `trajectory()`) or native `swarm` briefs (`channels`, `fork`, `plan.json`, `Screenshot:` timeline) from a `.scratch/` feature board,

surface the clickable sidecar pill link in your response:

[Mattpocock Skills](sidecar://mattpocock-skills/mp_studio/)

## Antigravity-Specific Usage Notes

- **Slash command disambiguation (`/grill-me`)**: Antigravity ships a built-in `/grill-me` slash command. Inside a code repository, prefer `/grill-with-docs` (which has no name collision and maintains `GLOSSARY.md` and `docs/adr/`). For non-code sessions using Matt Pocock's `grill-me`, read `../grill-me/SKILL.md` directly or refer to it explicitly by plugin name (`mattpocock-skills:grill-me`).
- **Context hygiene & Conversation Forking**: Upstream instructions referencing `/clear` map to starting a **New Conversation** in Antigravity (`/compact` works natively, and **Fork Conversation** in 2.39+ branches prototypes in the current folder or a new Git worktree).
