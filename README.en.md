<div align="center">

<br />

<p>
  <img src="plugins/mcp-manager/assets/logo.svg" width="44" height="44" alt="MCP Manager" />
  &nbsp;&nbsp;&nbsp;
  <img src="plugins/mattpocock-skills/assets/logo.svg" width="44" height="44" alt="Mattpocock Skills" />
  &nbsp;&nbsp;&nbsp;
  <img src="plugins/antigravity-context-viewer/assets/logo.svg" width="44" height="44" alt="Context Viewer" />
</p>

<h1>Antigravity Plugins</h1>

<p>
  <a href="README.md">简体中文</a> · <strong>English</strong>
</p>

<p>
  A curated open-source plugin collection for <strong>Google Antigravity</strong> (Desktop &amp; IDE).<br />
  Zero external npm dependencies · Live light/dark/high-contrast theme sync · Dual Sidebar &amp; Aux Pane entrypoints · Selective one-line install
</p>

<p>
  <a href="https://github.com/xinghaix/antigravity-plugins/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/xinghaix/antigravity-plugins/ci.yml?style=flat-square&label=CI" alt="CI" /></a>
  &nbsp;
  <a href="https://github.com/xinghaix/antigravity-plugins/releases"><img src="https://img.shields.io/github/v/release/xinghaix/antigravity-plugins?style=flat-square&color=3b82f6" alt="Release" /></a>
  &nbsp;
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-64748b?style=flat-square" alt="License: MIT" /></a>
</p>

<p>
  <a href="#plugin-catalog">Catalog</a> &nbsp;·&nbsp;
  <a href="#plugin-previews">Previews</a> &nbsp;·&nbsp;
  <a href="#quick-install">Install</a> &nbsp;·&nbsp;
  <a href="#development">Development</a>
</p>

</div>

<br />

## Plugin Catalog

> Verified for **Google Antigravity `2.36+` – `2.43+`** with zero-finding `agy plugin validate --strict` checks.

| Icon | Plugin | Purpose | Version | Docs |
| :---: | :--- | :--- | :---: | :---: |
| <img src="plugins/mcp-manager/assets/logo.svg" width="32" height="32" alt="MCP Manager" /> | **MCP Manager**<br /><sub>`mcp-manager`</sub> | Multi-scope MCP visual control, auto-reconnect watchdog, MCP Apps (`ui://`) probe & per-MCP hook prompts | `v1.4.4` | [Details](plugins/mcp-manager/README.en.md) |
| <img src="plugins/mattpocock-skills/assets/logo.svg" width="32" height="32" alt="Mattpocock Skills" /> | **Mattpocock Skills**<br /><sub>`mattpocock-skills`</sub> | 39 engineering & productivity skills, 4 leaf subagents & Antigravity 2.43+ multi-agent wave Studio | `v1.4.4` | [Details](plugins/mattpocock-skills/README.en.md) |
| <img src="plugins/antigravity-context-viewer/assets/logo.svg" width="32" height="32" alt="Context Viewer" /> | **Context Viewer**<br /><sub>`antigravity-context-viewer`</sub> | Unified single-shell 5-tab telemetry workbench, inline composer bar editor, token heatmap & context unlock | `v0.9.20` | [Details](plugins/antigravity-context-viewer/README.en.md) |

<br />

---

<br />

## Plugin Previews

### <img src="plugins/mcp-manager/assets/logo.svg" width="24" height="24" align="absmiddle" alt="MCP Manager" /> &nbsp;MCP Manager &nbsp;<sub>`v1.4.4` · First-Party</sub>

Manage Global, Workspace, and Plugin MCP servers visually in Aux Pane—without hand-editing fragile JSON or nursing dropped connections.

<p align="center">
  <img src="plugins/mcp-manager/assets/screenshots/overview-en.webp" alt="MCP Manager Dashboard" width="860" />
</p>

- **Live Host Control & Auto-Reconnect**: Native 2.43+ `ToggleMcpServer` / `RefreshMcpServers` plus an exponential-backoff watchdog with circuit breaking.
- **Tool Filtering & MCP Apps (`ui://`)**: Toggle `enabledTools`/`disabledTools`, inspect 2.43 `Auto-Approve RO` badges, and test tools inline via `tools/call`.
- **Per-MCP Hook Prompts**: Inject server-specific system guardrails (`on_demand`, `strict`, `session_start`) without touching `mcp_config.json`.

[Read MCP Manager docs & walkthrough →](plugins/mcp-manager/README.en.md)

<br />

---

<br />

### <img src="plugins/mattpocock-skills/assets/logo.svg" width="24" height="24" align="absmiddle" alt="Mattpocock Skills" /> &nbsp;Mattpocock Skills &nbsp;<sub>`v1.4.4` · Native Port</sub>

A native Google Antigravity port of [`mattpocock/skills`](https://github.com/mattpocock/skills)—preserving original English prompt precision inside a bilingual Studio UI.

<p align="center">
  <img src="plugins/mattpocock-skills/assets/screenshots/skills-studio-en.webp" alt="Mattpocock Skills Studio" width="860" />
</p>

- **39 Skills + 4 Leaf Subagents**: Synced to upstream `6634aff` (`ea` rename, `perfect-docs`), compiling cross-skill calls to native `read_file` pointers.
- **2.43+ Wave Orchestration**: Parses `.scratch` `Blocked by` graphs into parallel waves and generates budgeted `run_workflow` scripts & Swarm plans.
- **Zero-Copy Manifests & Rules Budget**: Write `.agents/skills.json` directly, audit `24 KB / 20K` rules budgets, and track runs via `ConversationService`.

[Read Mattpocock Skills docs & walkthrough →](plugins/mattpocock-skills/README.en.md)

<br />

---

<br />

### <img src="plugins/antigravity-context-viewer/assets/logo.svg" width="24" height="24" align="absmiddle" alt="Context Viewer" /> &nbsp;Context Viewer &nbsp;<sub>`v0.9.20` · Modified Edition</sub>

A deeply refined fork of [`elviscjn-cjn/antigravity-context-viewer`](https://github.com/elviscjn-cjn/antigravity-context-viewer) combining a patch-free Aux Pane workbench with non-blocking CDP hot-injection.

<p align="center">
  <img src="plugins/antigravity-context-viewer/assets/screenshots/workbench-overview-en.webp" alt="Context Viewer Unified 5-Tab Overview" width="860" />
</p>

- **Unified Single-Shell 5-Tab UI**: `Overview`, `Context`, `Quota`, `Usage`, and `Settings` in one calm neutral-charcoal shell with zero double headers.
- **Unified Semantics & Inline Composer Bar**: Synchronizes context meters and Gemini Helium/Neon `5h`·`7d` pools under `Used/Remaining`, with a WYSIWYG bar customizer.
- **Accurate & Isolated Telemetry**: Anti-fake-100% cache hit rate, speed-spike filtering, strict per-route split-pane isolation, and ARM64/x64 Gate 3B unlock fixes.

[Read Context Viewer docs & 4-view walkthrough →](plugins/antigravity-context-viewer/README.en.md)

<br />

---

<br />

## Quick Install

Every plugin installs independently under `~/.gemini/config/plugins/<plugin-id>` and can be toggled individually in Antigravity's Plugins panel.

### Remote One-Liner (Recommended, No Full Clone)

```bash
# Install an individual plugin
curl -fsSL https://raw.githubusercontent.com/xinghaix/antigravity-plugins/main/install.sh | bash -s -- mcp-manager
curl -fsSL https://raw.githubusercontent.com/xinghaix/antigravity-plugins/main/install.sh | bash -s -- mattpocock-skills
curl -fsSL https://raw.githubusercontent.com/xinghaix/antigravity-plugins/main/install.sh | bash -s -- antigravity-context-viewer

# Or install all plugins at once
curl -fsSL https://raw.githubusercontent.com/xinghaix/antigravity-plugins/main/install.sh | bash -s -- --all
```

> [!TIP]
> **Prefer letting Antigravity install it for you?** Just ask in chat:  
> *"Read `AGENTS.md` in `https://github.com/xinghaix/antigravity-plugins`, install `mcp-manager` and `mattpocock-skills`, and verify with `agy plugin validate`."*

<details>
<summary><strong>More options: Local CLI (<code>--link</code> / <code>--copy</code>) &amp; Official <code>agy</code> CLI</strong></summary>

<br />

**Unified Local CLI (ideal for contributors; defaults to `--link`)**

```bash
git clone https://github.com/xinghaix/antigravity-plugins.git
cd antigravity-plugins

node scripts/cli.mjs list
node scripts/cli.mjs doctor
node scripts/cli.mjs install mcp-manager
node scripts/cli.mjs install --all
node scripts/cli.mjs install mattpocock-skills --copy
node scripts/cli.mjs uninstall mcp-manager
```

**Official `agy` CLI**

```bash
agy plugin install ./plugins/mcp-manager
agy plugin validate ./plugins/mattpocock-skills --strict --json
```

</details>

<br />

---

<br />

## Development

```bash
npm run new:plugin -- my-plugin --ui   # Scaffold a new plugin with Sidecar UI & pixel logo
npm run check                          # Validate syntax, manifests, registry & agy strict checks
npm test                               # Run all monorepo & plugin unit tests
npm run pack:release                   # Build per-plugin & bundle archives in dist/release/
```

<br />

---

<div align="center">
  <sub>Licensed under the <a href="LICENSE">MIT License</a> · Third-party attributions in <a href="NOTICE">NOTICE</a></sub>
</div>
