# Antigravity Plugins

[简体中文](README.md) · **English**

[![CI](https://github.com/xinghaix/antigravity-plugins/actions/workflows/ci.yml/badge.svg)](https://github.com/xinghaix/antigravity-plugins/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/xinghaix/antigravity-plugins)](https://github.com/xinghaix/antigravity-plugins/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A curated monorepo of native **Google Antigravity** plugins (Desktop & IDE). Every plugin is built with **zero external npm dependencies** (pure Node.js >= 20 standard library + `sidecar_sdk`), supports selective per-plugin installation, and adapts seamlessly to Antigravity's light/dark Sidecar Aux Pane themes.

---

## Plugin Catalog

> Verified for **Google Antigravity 2.36+–2.38+** (including live Sidecar `theme-change` synchronization, macOS `Gemini.app/Contents/Helpers/agy` CLI discovery, and zero-finding `agy plugin validate --strict` gates).

| Plugin ID | Name | Version | Origin & License | Summary | Components | Entry / Panel | Docs |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `mcp-manager` | **MCP Manager** | `1.3.0` | First-party · MIT | Multi-scope MCP manager, 2.36+ host `ToggleMcpServer` live toggle & `RefreshMcpServers` reload, `GetMcpAppResource` / `LaunchMcpApp` (`ui://`) inspector, `tools/call` runner & `hooks.json` prompts | 1 Skill · Hooks · 1 Sidecar UI | `sidecar://mcp-manager/mcp_manager/` | [Details](plugins/mcp-manager/README.en.md) |
| `mattpocock-skills` | **Mattpocock Skills** | `1.3.2` | Native port ([`mattpocock/skills`](https://github.com/mattpocock/skills)) · MIT | 40 skills, 4 leaf subagents, 2.36+ stateful `run_workflow` DAGs & model tiers, Swarm channels/`fork`/`plan.json`, full `ConversationService` tracking & 24KB/20K rules budget inspector | 28 Default Skills · 4 Subagents · 1 Sidecar UI | `sidecar://mattpocock-skills/mp_studio/` | [Details](plugins/mattpocock-skills/README.en.md) |
| `antigravity-context-viewer` | **Context Viewer** | `0.9.15` | Modified edition (upstream: [`elviscjn-cjn/antigravity-context-viewer`](https://github.com/elviscjn-cjn/antigravity-context-viewer) + `v2.38.0` zh-CN) · MIT | 2.36+–2.38+ fully unified single-shell 5-tab Aux Pane & Popover workbench (identical 44px SVG headers, zero emojis, hairline inner pages, unclipped 13-column Live Requests table, Quota/Accounts & Speed/Usage subbars, direct Context Unlock entrypoints, actionable multi-account switching & standalone OAuth launch, native neutral default palette + optional Cobalt theme via `uiPalette`), anti-fake-100% unified cache hit rate formatting (`99.9%` cap on partial hits), native-matched wake icon, strict cross-session data isolation, anti-risk-control quota defaults, dynamic client UA, default-on composer status bar with `0.5px` font-size control, fast non-blocking CDP hot-injection & write-locked settings persistence | 1 Skill · 1 Sidecar UI & Auto-Loader | `sidecar://antigravity-context-viewer/live-loader/` | [Details](plugins/antigravity-context-viewer/README.en.md) |

---

## Installation (Selective or All)

### Option 1: Remote One-Liner (No Full Clone)

```bash
# Install mcp-manager only
curl -fsSL https://raw.githubusercontent.com/xinghaix/antigravity-plugins/main/install.sh | bash -s -- mcp-manager

# Install mattpocock-skills only
curl -fsSL https://raw.githubusercontent.com/xinghaix/antigravity-plugins/main/install.sh | bash -s -- mattpocock-skills

# Install antigravity-context-viewer only
curl -fsSL https://raw.githubusercontent.com/xinghaix/antigravity-plugins/main/install.sh | bash -s -- antigravity-context-viewer

# Install all plugins
curl -fsSL https://raw.githubusercontent.com/xinghaix/antigravity-plugins/main/install.sh | bash -s -- --all
```

### Option 2: Unified Local CLI (Defaults to `--link`)

```bash
git clone https://github.com/xinghaix/antigravity-plugins.git
cd antigravity-plugins

node scripts/cli.mjs list
node scripts/cli.mjs install mcp-manager
node scripts/cli.mjs install --all              # Symlink all plugins (same as ./install.sh)
node scripts/cli.mjs install mattpocock-skills --copy
node scripts/cli.mjs uninstall mcp-manager
```

### Option 3: Official `agy` CLI

```bash
agy plugin install ./plugins/mcp-manager
agy plugin validate ./plugins/mattpocock-skills --strict --json
```

---

## Authoring & Testing

```bash
# Scaffold a new plugin (with optional Sidecar Aux Pane UI)
npm run new:plugin -- my-new-plugin --ui

# Validate all plugins, manifests, and registry.json
npm run check

# Run all root + plugin test suites
npm test

# Package per-plugin and bundle release archives into dist/release/
npm run pack:release
```

## License

Unified under the [MIT License](LICENSE). Third-party attributions are listed in [NOTICE](NOTICE).
