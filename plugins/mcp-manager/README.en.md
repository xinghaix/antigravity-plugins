<div align="center">

<br />

<img src="assets/logo.svg" width="60" height="60" alt="MCP Manager Logo" />

<h1>Antigravity MCP Manager</h1>

<p>
  <a href="README.md">简体中文</a> · <strong>English</strong>
</p>

<p>
  A visual MCP lifecycle manager built natively for <strong>Google Antigravity</strong>.<br />
  Zero external npm dependencies · Live host control &amp; auto-reconnect watchdog · MCP Apps (<code>ui://</code>) probe · Per-MCP hook prompts
</p>

<p>
  <img src="https://img.shields.io/badge/Version-v1.4.4-0d9488?style=flat-square" alt="v1.4.4" />
  &nbsp;
  <img src="https://img.shields.io/badge/Antigravity-2.36%2B%20--%202.43%2B-3b82f6?style=flat-square" alt="Antigravity 2.36–2.43+" />
  &nbsp;
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-64748b?style=flat-square" alt="License: MIT" /></a>
</p>

<p>
  <a href="#screenshots">Screenshots</a> &nbsp;·&nbsp;
  <a href="#capabilities">Capabilities</a> &nbsp;·&nbsp;
  <a href="#quick-install">Install</a> &nbsp;·&nbsp;
  <a href="#development">Development</a>
</p>

</div>

<br />

## Screenshots

### 1. Multi-Scope Dashboard, Live Probe & Auto-Reconnect Watchdog

<p align="center">
  <img src="assets/screenshots/overview-en.webp" alt="MCP Manager Dashboard and Probe Drawer" width="860" />
</p>

- **Topbar Controls**: Switch cleanly across `All / Global / Workspace / Plugins`, toggle **`Auto-Reconnect`** and **`Left Sidebar`** live, reload host state, batch-probe servers, or inspect backups.
- **Tool Drawer & MCP Apps**: Expanding `design-canvas` reveals native server `instructions`, `enabledTools` / `disabledTools` checkboxes, 2.43 **`Auto-Approve RO`** & `Destructive` badges, and inline **`Test`** triggers for `tools/call` and `LaunchMcpApp`.
- **Self-Healing Recovery**: When `analytics-warehouse` encounters a transient `ECONNRESET`, the watchdog shows a live **`Retry 2/6 · 5s`** backoff countdown with one-click **`Ask Agent`** escalation.

<br />

### 2. Per-MCP Custom Prompts & Native Hook Injection

<p align="center">
  <img src="assets/screenshots/prompt-hook-en.webp" alt="MCP Manager Per-MCP Prompt Hook Modal" width="860" />
</p>

- **Clean Sidecar Storage**: Attach server-specific system instructions to any Global, Workspace, or Plugin MCP in `sidecar_data/mcp_manager/prompts.json` without cluttering `mcp_config.json`.
- **Three Injection Modes**: **`On-Demand`** (0 idle tokens), **`Strict Gate Before 1st Call`** (blocks an unbriefed first call once with your guardrails so the model retries cleanly), and **`Session Start`**.
- **Native Reference & Auto-Mode Safety**: Displays built-in server `instructions` right inside the modal to prevent duplication and passes through `"allow"` on `PreToolUse` to preserve 2.43 Auto-mode read-only auto-approval.

<br />

---

<br />

## Capabilities

| Area | Highlights |
| :--- | :--- |
| **Multi-Scope Control** | Manage Global (`~/.gemini/config/mcp_config.json`), Workspace (`.agents/mcp_config.json`), and Plugin MCPs (including Agent Plugins 1.1.0 `mcp.json` & `auth.json`) with conflict detection and cross-scope migration. |
| **Live Host Integration** | Connects directly to Antigravity Language Server states, supports `ToggleMcpServer` (including read-only plugin servers) and automatic `RefreshMcpServers`, and syncs workspaces & light/dark/high-contrast themes live. |
| **Auto-Reconnect Watchdog** | Monitors enabled servers and recovers transient disconnects with exponential backoff + jitter (`2s → 4s → 8s…`), wake-from-sleep grace, circuit breaking, and automatic pausing on auth or missing-binary errors. |
| **Protocol Probe & MCP Apps** | Handshakes with Stdio and Streamable HTTP servers; audits `ui://` resources (`10 MiB` HTML cap, `scrollable` ceiling, bare-origin CSP, `aux_pane`/`file` `extensions`) and runs `tools/call` / `LaunchMcpApp` inline. |
| **Diagnostics & Safe Writes** | Validates `serverUrl`, `timeoutSeconds`, `eager`/`background` tools, `google_credentials` domains, and Workspace Trust boundaries; atomic `0600` writes with 15 restorable backup snapshots. |
| **Ergonomics & Export** | 6 starter templates, command splitter, Form/JSON sync, Claude/Cursor/VS Code snippet import, 3-layer clipboard fallback, and one-click standalone plugin export (with optional `rules/AGENTS.md`). |

<br />

---

<br />

## Quick Install

> Prerequisites: **Google Antigravity** (Desktop or IDE) and **Node.js >= 20.0.0**.

### Remote One-Liner (Recommended)

```bash
curl -fsSL https://raw.githubusercontent.com/xinghaix/antigravity-plugins/main/install.sh | bash -s -- mcp-manager
```

Restart Antigravity (or toggle the plugin in Customizations), then click the pixel-art power plug icon in the Left Sidebar or open `[MCP Manager](sidecar://mcp-manager/mcp_manager/)`.

<details>
<summary><strong>Source install, AI prompt install &amp; uninstall</strong></summary>

<br />

**From Monorepo Source (defaults to `--link`)**

```bash
git clone https://github.com/xinghaix/antigravity-plugins.git
cd antigravity-plugins
node scripts/cli.mjs install mcp-manager
# Standalone copy: node scripts/cli.mjs install mcp-manager --copy
```

**Via AI Agent**

> *"Read `AGENTS.md` in `https://github.com/xinghaix/antigravity-plugins` and install the `mcp-manager` plugin."*

**Uninstall** (removes only the plugin folder; leaves `~/.gemini/config/mcp_config.json` intact)

```bash
./uninstall.sh          # macOS / Linux (uninstall.bat on Windows)
# or from monorepo root: node scripts/cli.mjs uninstall mcp-manager
```

</details>

<br />

---

<br />

## Development

```bash
npm run check
npm test
agy plugin validate ~/.gemini/config/plugins/mcp-manager --strict --json
```

<br />

---

<div align="center">
  <sub>Licensed under the <a href="LICENSE">MIT License</a> · Instant <code>EN / 中</code> toggle · Shortcuts: <code>/</code>, <code>Cmd/Ctrl+K</code>, <code>Cmd/Ctrl+S</code></sub>
</div>
