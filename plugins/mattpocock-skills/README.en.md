# Antigravity Mattpocock Skills

[简体中文](README.md) · **English**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![CI](https://github.com/xinghaix/antigravity-plugins/actions/workflows/ci.yml/badge.svg)](https://github.com/xinghaix/antigravity-plugins/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/xinghaix/antigravity-plugins)](https://github.com/xinghaix/antigravity-plugins/releases)

A native **Google Antigravity** migration of [mattpocock/skills](https://github.com/mattpocock/skills) bundled with an interactive **Mattpocock Skills** Sidecar Aux Pane UI.

- **English Prompt Precision + Bilingual Studio UI**: `SKILL.md` instructions keep Matt Pocock's original English wording (with targeted Antigravity native adaptations), while the Studio UI provides bilingual (`中 / EN`) summaries, faceted filters, side-by-side instruction previews, and one-click workspace delivery.
- **Zero External npm Dependencies**: Built purely with Node.js >= 20 standard library and `sidecar_sdk`.
- **MIT Licensed**: Preserves upstream MIT attribution in [NOTICE](NOTICE).

![Mattpocock Skills Preview](assets/preview.svg)

---

## Key Antigravity Native Adaptations

1. **Flat Single-Level Plugin Layout**: Compiles `skills/<bucket>/<name>` into flat `skills/<name>/SKILL.md`, strips Codex-specific `agents/openai.yaml`, and keeps the plugin root free of `AGENTS.md` so `agy plugin validate --strict` passes with zero warnings.
2. **Native `read_file` Cross-Skill Calls**: Rewrites every `Call the Skill tool with "..."` directive into relative `read_file` pointers (`../<skill>/SKILL.md`), with automatic dependency resolution when toggling skills in the UI.
3. **Dedicated Leaf Subagents**: Ships 4 non-recursive subagents under `agents/` (`mp-standards-reviewer`, `mp-spec-reviewer`, `mp-researcher`, `mp-explorer`) so `research` has live `search_web` + `write_file` access and two-axis `code-review` never enters recursive subagent loops.
4. **Antigravity 2.43+ Native Multi-Agent Orchestration (`run_workflow` + `swarm` + `schedule`/`automation`)**:
   - Upgrades `implement-spec` with topological wave execution via `run_workflow` (`parallel(..., workspace="share", model=...)` wrapped in `with_budget`/`tokens_used` cost caps + wave merger + stateful multi-turn two-axis `code-review` with `del` cleanup), native `swarm` (channels/`@#channel`, `fork`, `tasks` sharding, `swarm{action:"model"}` quota recovery, `[done]`/`#seq` peer handoffs, `Screenshot:` timeline, and `.system_generated/swarm/plan.json` without redundant `narrator`), and lightweight `invoke_subagent` (supporting specific Gemini models such as Gemini Helium on 2.43+).
   - Adapts `code-review`, `wayfinder`, `codebase-design`, `triage`, `diagnosing-bugs` (`await trajectory()` failure mining), and `loop-me` (budgeted stateful Generator ↔ Verifier `agent()` loops) to `run_workflow`; maps `ea` (formerly `chief-of-staff`) & `software-factory` onto `schedule` / persistent continuing `automation` sidecars (`"builtin": "schedule"`, `CRON_TZ`, 2.38+ Same conversation each run) and root `hooks.json`; integrates 2.39+ **Conversation Forking** into `prototype`/`handoff`.
   - **Live Studio Wave Orchestrator & Host Dispatch**: Syncs host theme (`theme-change` `payload.themeType`) and workspaces (`sidecar.getWorkspaceUris()` / `onWorkspaceChange`), computes `.scratch` topological ticket waves & cycles, generates budgeted model-tier-configurable `run_workflow` Python scripts and `Swarm` briefs, integrates all 5 `ConversationService` methods (`flash_lite`/`flash`/`pro` creation, star, pin, archive/unarchive, permanent delete), and opens tickets, `spec.md`, `GLOSSARY.md`, and ADRs directly in Aux Pane tabs.
5. **Antigravity 2.43+ Hierarchical Manifests & Rules Budget Inspector (`.agents/skills.json` + 24KB/20K Rules Budget)**:
   - Walks upward from the active workspace to `.git` root to inspect `.agents/skills.json` / `rules.json` / `plugins.json` (`inherits`, `include_only`, `exclude`, `~/` expansion) for zero-copy manifest delivery, and audits `AGENTS.md` / `GEMINI.md` / `.agents/rules/*.md` against Antigravity's `24,000`-byte per-file cap and `20,000`-token `defaultRulesBudget` (with 2.43 Workspace Trust awareness).

---

## Installation

### Prerequisites
- **Google Antigravity** (Desktop or IDE)
- **Node.js >= 20.0.0**

### Remote Single-Plugin Install (No Full Clone)

```bash
curl -fsSL https://raw.githubusercontent.com/xinghaix/antigravity-plugins/main/install.sh | bash -s -- mattpocock-skills
```

### Install from Monorepo (Defaults to `--link`)

```bash
git clone https://github.com/xinghaix/antigravity-plugins.git
cd antigravity-plugins

# Default symlink install into ~/.gemini/config/plugins/mattpocock-skills
node scripts/cli.mjs install mattpocock-skills
# Or standalone copy: node scripts/cli.mjs install mattpocock-skills --copy
```

Use `node scripts/cli.mjs install --copy` (or switch inside the Studio **Sync & Settings** tab) for a standalone copy that supports untracked global dynamic skill toggling without modifying your git working tree. You can also deliver any skill subset directly into `<workspace>/.agents/skills/` from the **Workspace Hub**.

Open the Studio panel in Antigravity via `[Mattpocock Skills](sidecar://mattpocock-skills/mp_studio/)`.

### Development & Verification

```bash
npm run sync:upstream
npm run check
npm test
npm run pack:release
```

## License

[MIT License](LICENSE). Derived skills retain upstream MIT attribution to Matt Pocock ([NOTICE](NOTICE)).
