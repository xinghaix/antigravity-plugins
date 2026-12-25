<div align="center">

<br />

<img src="assets/logo.svg" width="60" height="60" alt="Mattpocock Skills Logo" />

<h1>Antigravity Mattpocock Skills</h1>

<p>
  <a href="README.md">简体中文</a> · <strong>English</strong>
</p>

<p>
  A native <strong>Google Antigravity</strong> compilation of <a href="https://github.com/mattpocock/skills">mattpocock/skills</a> with a bilingual Studio UI.<br />
  39 skills · 4 dedicated leaf subagents · Antigravity 2.43+ multi-agent wave orchestration · Zero external npm dependencies
</p>

<p>
  <img src="https://img.shields.io/badge/Version-v1.4.4-6d4ce0?style=flat-square" alt="v1.4.4" />
  &nbsp;
  <img src="https://img.shields.io/badge/Skills-39%20%C2%B7%204%20Subagents-3b82f6?style=flat-square" alt="39 Skills" />
  &nbsp;
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-64748b?style=flat-square" alt="License: MIT" /></a>
</p>

<p>
  <a href="#screenshots">Screenshots</a> &nbsp;·&nbsp;
  <a href="#native-adaptations">Adaptations</a> &nbsp;·&nbsp;
  <a href="#quick-install">Install</a> &nbsp;·&nbsp;
  <a href="#development">Development</a>
</p>

</div>

<br />

## Screenshots

### 1. Skills Studio & Instruction Preview (`Skills`)

<p align="center">
  <img src="assets/screenshots/skills-studio-en.webp" alt="Mattpocock Skills Studio" width="860" />
</p>

- **2×2 Bucket Toggles**: Organizes all 39 upstream skills into `Engineering (20)`, `Productivity (7)`, `In-Progress (9)`, and `Misc (3)` with one-click presets (`Standard 27`, `Core Spine`, `All 39`) and `Deliver to Repo`.
- **Faceted Filtering & Preview**: Filter by trigger type and 7 workflow scenarios; inspect orchestration badges (`invoke_subagent / run_workflow`), leaf subagents, and side-by-side **Antigravity Native** vs **Upstream Original** `SKILL.md` views.

<br />

### 2. Idea → Ship Spine & Entry On-Ramps (`Workflow`)

<p align="center">
  <img src="assets/screenshots/workflow-orchestration-en.webp" alt="Mattpocock Skills Workflow Spine" width="860" />
</p>

- **8-Stage Engineering Spine**: Walk cleanly from `Repo Setup` and `Grill with Docs` through `To-Spec`, `To-Tickets`, `Implement (TDD)`, `Code Review & PR`, and `Retro` with inline **Phase Boundary Advice**.
- **On-Ramps & 2.43+ Blueprints**: Jump into `Triage`, `Diagnosing Bugs`, or `Wayfinder` with one-click `Send to Chat` / `New Session`, plus runnable `run_workflow`, Swarm, and `schedule` blueprints below.

<br />

### 3. Workspace Hub: `.scratch` Frontier DAG & Domain Docs (`Workspace Hub`)

<p align="center">
  <img src="assets/screenshots/workspace-hub-en.webp" alt="Mattpocock Skills Workspace Hub Frontier Board" width="860" />
</p>

- **Topological Wave Orchestrator**: Parses `.scratch/*/issues/*.md` `Blocked by` edges and cycles to compute parallel execution waves (`Wave 1 → Wave 2 → Wave 3`); click **`⚡ 2.43 Orchestrate`** to generate budgeted `run_workflow` scripts or Swarm plans.
- **Domain Docs, Zero-Copy Manifests & Rules Budget**: Edit `GLOSSARY.md` and open ADRs directly in Aux Pane; the upper Workspace Hub also writes zero-copy `.agents/skills.json`, audits `24 KB / 20K` rules budgets, and tracks runs via `ConversationService`.

<br />

---

<br />

## Native Adaptations

> Original English prompt precision is preserved inside every `SKILL.md`, paired with a live `EN / 中` Studio UI.

| Area | What Was Adapted for Antigravity |
| :--- | :--- |
| **Flat Zero-Warning Layout** | Compiles nested `skills/<bucket>/<name>` into flat `skills/<name>/SKILL.md`, strips Codex `agents/openai.yaml`, and keeps the plugin root free of `AGENTS.md` for zero-finding `agy plugin validate --strict`. |
| **Native `read_file` Calls** | Rewrites `Call the Skill tool` directives into relative `read_file` pointers (`../<skill>/SKILL.md`) with automatic dependency activation when toggling skills. |
| **4 Dedicated Leaf Subagents** | Bundles `mp-standards-reviewer`, `mp-spec-reviewer`, `mp-researcher`, and `mp-explorer` to enable live web research and prevent recursive `/code-review` loops (synced to `6634aff`, 400-word cap removed). |
| **2.43+ Multi-Agent Engine** | Upgrades `implement-spec` for budgeted `run_workflow` (`with_budget`/`tokens_used`), native `Swarm Channels`, and specific Gemini model tiers; maps `ea` onto continuing automations and `prototype`/`handoff` onto Conversation Forking. |
| **Manifests & Sidebar UX** | Generates zero-copy `.agents/skills.json`, audits `24 KB / 20K` rules budgets, and ships a pixel-art skill tome icon, default-ON Left Sidebar shortcut, high-contrast parity, and 3-layer clipboard fallback. |

<br />

---

<br />

## Quick Install

> Prerequisites: **Google Antigravity** (Desktop or IDE) and **Node.js >= 20.0.0**.

### Remote One-Liner (Recommended)

```bash
curl -fsSL https://raw.githubusercontent.com/xinghaix/antigravity-plugins/main/install.sh | bash -s -- mattpocock-skills
```

Restart Antigravity (or enable `mattpocock-skills` in Plugins), click the pixel-art skill tome icon in the Left Sidebar, open `[Mattpocock Skills](sidecar://mattpocock-skills/mp_studio/)`, or run `/ask-matt` directly in chat.

> [!TIP]
> **`--link` vs `--copy`**: `--link` (default) tracks source updates cleanly; switch to `--copy` inside **Sync & Settings** for untracked global skill toggling without modifying your git tree.

<details>
<summary><strong>Source install &amp; uninstall</strong></summary>

<br />

```bash
git clone https://github.com/xinghaix/antigravity-plugins.git
cd antigravity-plugins

node scripts/cli.mjs install mattpocock-skills          # Default --link symlink
# node scripts/cli.mjs install mattpocock-skills --copy # Standalone copy
# node scripts/cli.mjs uninstall mattpocock-skills      # Uninstall (or ./uninstall.sh)
```

</details>

<br />

---

<br />

## Development

```bash
npm run sync:upstream   # Sync upstream mattpocock/skills & recompile adaptations
npm run check           # Syntax, manifest, link & agy strict checks
npm test                # Run automated unit tests
```

<br />

---

<div align="center">
  <sub>Licensed under the <a href="LICENSE">MIT License</a> · Derived from <a href="https://github.com/mattpocock/skills">mattpocock/skills</a> by Matt Pocock (see <a href="NOTICE">NOTICE</a>)</sub>
</div>
