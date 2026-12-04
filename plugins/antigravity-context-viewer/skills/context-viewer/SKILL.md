---
name: context-viewer
description: "Inspect and manage the modified Antigravity Context Viewer & Token Dashboard plugin (v0.9.9: Antigravity 2.36+–2.38+ compatibility, v2.38.0 zh-CN dictionary, dynamic client UA, anti-risk-control quota defaults, short-burst tok/s spike guard, default-on inline/below switchable composer status bar with compact/full display modes and auto-fit hover mini-cards, uniform topbar/composer spacing, fast non-blocking CDP hot-injection & stale live-host auto-reclaim, full-feature Aux Pane Sidecar UI, native Settings integration, full cross-restart settings persistence & write locking, CDP auto-loader, and optional modules)."
---

# Antigravity Context Viewer (`antigravity-context-viewer`)

This plugin is a modified edition (`v0.9.9`, based on upstream `v0.9.3` with `v0.9.4` anti-risk-control / dynamic UA / speed-spike backports and `Antigravity-Chinese-Localization` `v2.38.0`) of upstream [`elviscjn-cjn/antigravity-context-viewer`](https://github.com/elviscjn-cjn/antigravity-context-viewer), packaged as a native Antigravity plugin with the `live-loader` background Sidecar.

## How It Works

- **Native Aux Pane Web UI (Antigravity 2.33+–2.36+ default)**: Antigravity 2.33+–2.36+ disables `DevToolsActivePort` (CDP) by default, omits `--csrf_token` from `language_server` argv (using authenticated UI bootstrap + `ANTIGRAVITY_SERVER_CSRF_TOKEN`), and macOS enforces `ElectronAsarIntegrity` in `Info.plist`. The bundled `sidecars/live-loader` Sidecar serves a native Aux Pane panel (`[Context Viewer](sidecar://antigravity-context-viewer/live-loader/)`) powered by `sidecar_sdk` (with host `theme-change` `postMessage` sync), connecting directly to the local Language Server via `ANTIGRAVITY_LS_ADDRESS` / `ANTIGRAVITY_CSRF_TOKEN`, `authBootstrap`, `daemon/hub_*.json`, and `main.log` discovery without patching `app.asar` or needing CDP.
- **Topbar Overlay via CDP (`watch` / `launch`) or `app.asar`**: If CDP is active (e.g. via `node cli.js watch` or `node cli.js launch --restart`, defaulting to `--remote-debugging-port=0` and honoring `AGY_BROWSER_ACTIVE_PORT_FILE`), `sidecars/live-loader` automatically hot-injects the compact topbar gauge into the main window (handling 2.36+ `sash-drag-handle`, `data-context-window`, conditional `Browser` / full-screen Settings drawer, and standalone Settings windows). On macOS `2.34.0+`–`2.36.0+`, NEVER modify `app.asar` in-place unless intentionally re-signing with `--force-mac-asar` — use the Sidecar UI or `watch`.
- To check live status, inspect modules, or manage optional enhancements (`sidecar:status`, `status`, `check`, `launch --restart`, `unlock-status`), run `node cli.js <command>` inside `~/.gemini/config/plugins/antigravity-context-viewer`.
- To open the Aux Pane UI directly, provide the clickable pill `[Context Viewer](sidecar://antigravity-context-viewer/live-loader/)`, or link `[antigravity-context-viewer](customization://antigravity-context-viewer)` for plugin settings.
