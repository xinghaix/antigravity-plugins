<div align="center">

<br />

<img src="assets/logo.svg" width="60" height="60" alt="Context Viewer Logo" />

<h1>Antigravity Context &amp; Token Viewer</h1>

<p>
  <a href="README.md">简体中文</a> · <strong>English</strong>
</p>

<p>
  Monitor live conversation context, streaming speed, shared model quota pools, and cross-surface token history<br />
  right inside <strong>Google Antigravity 2.x</strong>'s topbar, inline composer bar, and Aux Pane workbench.
</p>

<p>
  <img src="https://img.shields.io/badge/Version-v0.9.20-2563eb?style=flat-square" alt="v0.9.20" />
  &nbsp;
  <img src="https://img.shields.io/badge/Antigravity-2.33%2B%20--%202.43%2B-3b82f6?style=flat-square" alt="Antigravity 2.33–2.43+" />
  &nbsp;
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-64748b?style=flat-square" alt="License: MIT" /></a>
</p>

<p>
  <a href="#4-view-walkthrough">Screenshots</a> &nbsp;·&nbsp;
  <a href="#highlights">Highlights</a> &nbsp;·&nbsp;
  <a href="#quick-install">Install</a> &nbsp;·&nbsp;
  <a href="#development">Reference</a>
</p>

</div>

<br />

> [!NOTE]
> **Upstream & Fork Notice**: Derived from [`elviscjn-cjn/antigravity-context-viewer`](https://github.com/elviscjn-cjn/antigravity-context-viewer) (MIT License) with a unified single-shell 5-tab workbench, patch-free Aux Pane + CDP dual-mode architecture, unified `Used / Remaining` semantics, default-ON right-aligned inline composer bar, anti-fake-100% cache hit rate, strict cross-session isolation, ARM64/x64 Gate 3B unlock fixes, and Gemini Helium pool support. Legacy client zh-CN DOM localization was removed in `v0.9.17` now that Antigravity natively supports Chinese (the plugin UI itself switches live across `简体中文`, `繁體中文`, and `English`).

<br />

## 4-View Walkthrough

### 1. Overview — Live Context Meter, Dual-Track Cache & Timing

<p align="center">
  <img src="assets/screenshots/workbench-overview-en.webp" alt="Context Viewer Overview Workbench" width="840" />
</p>

- **Decluttered Single-Shell Chrome**: One `44px` session selector + 5-tab rail with live context (`48%`) and quota (`22%`) pills—zero double headers and zero emoji clutter.
- **Dual-Track Breakdown & Anti-Fake-100% Cache Hit**: Separates fresh input vs. cache reads (strictly capped at `99.9%` whenever uncached tokens exist) alongside the Token Mix ring and TTFT/streaming timing breakdown.

<br />

### 2. Quota — Unified Used/Remaining Semantics & Shared Pools

<p align="center">
  <img src="assets/screenshots/workbench-quota-en.webp" alt="Context Viewer Quota Workbench" width="840" />
</p>

- **Semantics-Aware Palette**: Toggle globally between **`Used`** (default neutral load scale) and **`Remaining`** (emerald battery scale), with dual-metric hover cards.
- **Shared Pools & Accounts**: Tracks **Gemini 4 Neon & Helium** and **Claude / GPT** shared pools across 20-cell `5h` and `7d` rolling windows with pace badges (`Ahead +14%`), reset timers, and multi-account switching.

<br />

### 3. Usage — Cross-Source Token Heatmap, Cache Ratio & Est. Cost

<p align="center">
  <img src="assets/screenshots/workbench-usage-en.webp" alt="Context Viewer Usage and Heatmap Workbench" width="840" />
</p>

- **Desktop + CLI Ledger**: Combines Desktop, CLI, and WSL usage into `Total / Today / Month / Year` cards, weighted cache read ratio (`93.7%`), a customizable 5-level purple heatmap, and API-equivalent cost estimates.
- **Strict Session Isolation**: Switch across `Token Stats`, `By Model`, `Speed PK`, `API Est. Cost`, and `Live Requests`—with `Speed PK` and `Live Requests` scoped to **Current Session** by default.

<br />

### 4. Settings — WYSIWYG Status Bar Customizer & Preferences

<p align="center">
  <img src="assets/screenshots/workbench-settings-en.webp" alt="Context Viewer Settings and Bar Customizer" width="840" />
</p>

- **WYSIWYG Bar Editors**: Live-preview, toggle, and reorder blocks for both the **Topbar Strip** and the **Right-Aligned Inline Composer Bar** (`In toolbar` / `Below composer` with narrow-pane hysteresis and `0.5px`-precision `9–16px` font sizing).
- **Theme, Sidebar & Risk Controls**: Switch `Native neutral / Cobalt` palettes, trilingual UI, Left Sidebar shortcut, direct **Context Unlock (`Gate 3A/3B`)** entry, and conservative defaults (background quota polling and direct Google API requests OFF by default).

<br />

---

<br />

## Highlights

| Area | What Stands Out in `v0.9.20` |
| :--- | :--- |
| **Sidecar + CDP Dual-Mode** | Connects directly to the local Language Server even when `DevToolsActivePort` is disabled in Antigravity `2.33+`–`2.43+`, and hot-injects desktop bars non-blockingly whenever CDP is active. |
| **Accurate & Isolated Telemetry** | `computeSafeCacheHitPct` eliminates false `100%` cache hit rounding, filters `< 0.45s` / `> 1500 tok/s` speed spikes, isolates split panes & passive WS frames per route, and persists settings under cross-process file locks. |
| **2.43+ Unlock & Models** | Fixes inverted ARM64 (`tbz`/`cbz` + `codesign`) and x86-64 (`jz`) Gate 3B context unlocking, maps **Gemini Helium** (`M556`–`M559`) into shared quota pools, and supports lossless restore. |
| **Native Visual Polish** | `20×20` pixel-art Token Hourglass logo, native color Left Sidebar icon, live host theme & Strong Contrast sync, 3-layer clipboard fallback, and trilingual UI. |

<br />

---

<br />

## Quick Install

### Remote One-Liner (Recommended)

```bash
curl -fsSL https://raw.githubusercontent.com/xinghaix/antigravity-plugins/main/install.sh | bash -s -- antigravity-context-viewer
```

Restart Antigravity (or enable `antigravity-context-viewer` in Plugins), click the pixel-art Token Hourglass icon in the Left Sidebar, or open `[Context Viewer](sidecar://antigravity-context-viewer/live-loader/)`.

> [!TIP]
> **macOS `ElectronAsarIntegrity` Note**: Signed macOS `Antigravity.app` bundles enforce ASAR integrity. Prefer the **patch-free Sidecar workbench** or run `node cli.js watch` / `node cli.js launch --restart` to hot-inject desktop bars while keeping Apple signatures intact.

<details>
<summary><strong>Source install &amp; CLI manager commands</strong></summary>

<br />

```bash
git clone https://github.com/xinghaix/antigravity-plugins.git
cd antigravity-plugins
node scripts/cli.mjs install antigravity-context-viewer
```

Inside `plugins/antigravity-context-viewer/`:

```bash
node cli.js check              # Preflight Node, signing, ASAR integrity & CDP checks
node cli.js watch              # Patch-free background watcher (recommended on macOS)
node cli.js stop-watch
node cli.js live --relaunch    # One-shot patch-free CDP injection
node cli.js status             # Inspect runtime status & live session metrics
node cli.js install            # Persistent app.asar patch (blocked on protected macOS bundles)
node cli.js restore            # Lossless restore of original app.asar
```

</details>

<br />

---

<br />

## Development

```bash
npm test
```

<details>
<summary><strong>Security transparency (Windows CLI window helper)</strong></summary>

<br />

No prebuilt `.exe` binaries are tracked in Git. Windows release packages compile `scripts/cli-window-helper.cs` transparently from source with SHA-256 verification solely to center and focus newly spawned CLI consoles. Deleting `cli-window-helper.exe` cleanly falls back to standard `cmd.exe /d /k`.

</details>

<br />

---

<div align="center">
  <sub>Licensed under the <a href="LICENSE">MIT License</a> · Upstream author <a href="https://github.com/elviscjn-cjn">ELVISCHEN</a> · Credits in <a href="CONTRIBUTORS.md">CONTRIBUTORS.md</a> &amp; <a href="THIRD_PARTY_NOTICES.md">THIRD_PARTY_NOTICES.md</a></sub>
</div>
