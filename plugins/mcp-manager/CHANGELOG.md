# Changelog

All notable changes to this project will be documented in this file.

## [1.4.4] - 2026-12-25

### Changed
- **Documentation & Bilingual Visual Showcase (`README.md`, `README.en.md`, `assets/screenshots/*.webp`)**: Rewrote bilingual docs with refreshed layout, embedded the pixel-art power plug logo, replaced the legacy wireframe `preview.svg` with privacy-sanitized, compressed HiDPI WebP screenshots (Dashboard + Probe/Auto-Reconnect Watchdog drawer and Per-MCP Prompt Hook modal in both Chinese and English), and documented all recent v1.4.x capabilities.

## [1.4.3] - 2026-12-25

### Changed
- **Pixel-Art Color Logo (`assets/logo.svg`)**: Redesigned `assets/logo.svg` as a crisp `20×20` transparent-background emerald-teal & brass pixel-art power plug with a golden lightning bolt and spark (`shape-rendering="crispEdges"`), matching Antigravity's built-in Swarm pixel-art aesthetic across both the Plugins page and left sidebar on light and dark themes.

## [1.4.2] - 2026-12-25

### Fixed & Improved
- **Calibrated Native Sidebar Icon (`assets/logo.svg`)**: Resized the monochrome MCP plug icon to match Antigravity's native sidebar icon optical grid (`~80%` fill, `1.65` stroke) using pure neutral `#888888` so it stays clearly legible across light/dark/custom themes without Chromium `blob:` SVG `prefers-color-scheme` dark-mode glitches.
- **High-Contrast Sidecar Support (`sidecars/mcp_manager/styles.css`)**: Added `@media (prefers-contrast: more)` enhanced border contrast alongside native Antigravity Strong Contrast `--border` / `--card-border` token inheritance.

## [1.4.1] - 2026-12-25

### Added & Changed
- **Left Sidebar Entrypoint & Toggle (`sidecar.json`, `main.mjs`, `mcp_store.mjs`, `index.html`, `styles.css`, `app.js`)**:
  - Declared native `SIDECAR_UI_ENTRYPOINT_SIDEBAR` (`/sidebar`) alongside `SIDECAR_UI_ENTRYPOINT_AUX_PANE` (`/`) so Antigravity 2.43+ displays MCP Manager in the left sidebar Plugins section.
  - Added a default-ON **"左侧边栏 / Left Sidebar"** toggle pill (`#chk-show-in-sidebar`, `GET`/`POST /api/sidebar-setting`) persisted to `~/.gemini/antigravity/antigravity-plugins-sidebar.json` (never dirtying `--link` Git repos) with live parent-window sync.
- **Native Light/Dark Adaptive Monochrome Logo (`assets/logo.svg`)**: Redesigned `assets/logo.svg` as a minimal borderless monochrome plug icon adapting natively to light (`#1F2328`) and dark (`#E5E7EB` via `@media (prefers-color-scheme: dark)`) Antigravity themes.

## [1.4.0] - 2026-12-23

### Fixed (Antigravity 2.38–2.43.0 Compatibility)
- **Preserve 2.43 Auto-Mode Read-Only MCP Auto-Approval (`hooks/mcp_prompt_hook.mjs`)**: Changed `PreToolUse` passthrough decision from `"ask"` to `"allow"` (matching Antigravity 2.41+/2.43+ hook semantics) so normal permission rules and 2.43 Auto-mode automatic approval for read-only, non-destructive MCP tools are never overridden. Also tracked `rootConversationId` (2.38+) in session state and added Agent Plugins 1.1.0 `mcp.json` / `.antigravity-plugin/plugin.json` lookup.
- **Standard `serverUrl` vs Legacy `httpUrl`/`sseUrl` Diagnostics (`mcp_store.mjs`)**: Removed the outdated `legacy_server_url` info notice on `serverUrl` (both `serverUrl` and `url` are first-class Streamable HTTP fields in Antigravity 2.43) and added `unsupported_legacy_http_field` warnings for unsupported `httpUrl` / `sseUrl` fields.
- **MCP App `file` Entrypoint `extensions` Field (`mcp_probe.mjs`)**: Recognized `entrypoint.extensions` alongside `fileExtensions` / `file_extensions` so valid Antigravity 2.43 custom file viewer tools no longer trigger false `invalid_file_entrypoint` warnings.

### Added (Antigravity 2.39–2.43.0 Features)
- **Extended MCP Config Validation & Editor Support (`mcp_store.mjs`, `index.html`, `app.js`)**:
  - Added `timeoutSeconds` editor input, card metadata chip, and validation (warning on positive values `< 10s` that cap startup connection time).
  - Added `tools.<name>.eager` and `tools.<name>.background` (`"off"` | `"always"`) validation and card summary badges, `authProviderType: "google_credentials"` trusted domain check (`*.googleapis.com`, `*.google.com`, `localhost`, `unix://`), plugin plaintext `oauth.clientSecret` warning, and desktop + Remote Agents OAuth callback URI hints.
  - Added **Agent Plugins 1.1.0** (`mcp.json`, `.antigravity-plugin/plugin.json`) discovery in plugin scanning and `"$schema": "https://antigravity.google/schemas/v1/plugin.json"` in `exportAsPlugin` and `plugin.json`.
  - Added **Workspace Trust / Restricted Mode** hint in the workspace editor and **Auto-Approve RO** badges on read-only, non-destructive tools in the probe drawer.
- **MCP Apps 2.41–2.43 Metadata (`mcp_probe.mjs`, `host_bridge.mjs`, `app.js`)**:
  - Parsed `aux_pane` `hideFloatingComposer` (with warning when placed on other entrypoint types) and resource `_meta["com.google.antigravity/ui"].scrollable` (`false` raises inline max height from `800px` to `10000px`, surfaced in the UI resource inspector).

## [1.3.0] - 2026-11-30

### Fixed (Antigravity 2.36.0 Compatibility)
- **Live `GetMcpServerStates` Tool Schema & `toolUiMeta` Parsing (`host_bridge.mjs`, `main.mjs`)**: Parsed Antigravity 2.36.0 `ChatToolDefinition.jsonSchemaString` into `inputSchema` (instead of reading always-null `t.inputSchema`), merged `McpServerState.toolUiMeta` (including App-Only tools omitted from `st.tools`), and surfaced `instructions`, `error`, `toolErrors`, `authUrl`, `hasAuthToken`, `needsPluginSignIn`, `MCP_SERVER_STATUS_DISABLED_BY_ADMIN` / `PENDING`, and top-level `isLoading`.
- **`${PLUGIN_DATA}` Path Resolution (`mcp_store.mjs`)**: Fixed plugin data directory calculation to resolve `<appDataDir>/plugin_data/<dirName>` (`~/.gemini/antigravity/plugin_data/<dirName>`, deriving `<appDataDir>` from `ANTIGRAVITY_EXECUTABLE_DATA_DIR` when available) for both user and built-in plugins.
- **Sidecar Theme Synchronization (`app.js`)**: Added `theme-change` `postMessage` listener to sync `:root[data-theme]` immediately from `payload.themeType` alongside the CSS luminance `MutationObserver` and standalone `prefers-color-scheme` fallback.

### Added (Antigravity 2.36.0 Optimizations)
- **Native `ToggleMcpServer` LS RPC (`host_bridge.mjs`, `main.mjs`, `app.js`)**: Added `POST /api/host/toggle` and integrated `LanguageServerService/ToggleMcpServer` into `/api/server/toggle`, enabling live runtime toggling of both user-scoped and read-only plugin-bundled MCP servers.
- **Host-Side MCP Apps Inspector & Launcher (`host_bridge.mjs`, `mcp_probe.mjs`, `main.mjs`, `app.js`)**:
  - Added `POST /api/host/mcp-app/resource` (`GetMcpAppResource`, validating `text/html;profile=mcp-app`, non-empty HTML, 10 MiB cap, and CSP origins) and `POST /api/host/mcp-app/launch` (`LaunchMcpApp`, checking the 1 MiB trajectory cap).
  - Extended `extractMcpAppMeta` and `diagnoseMcpAppTools` for 2.36.0 `"file"` entrypoints (`MCP_APP_ENTRYPOINT_TYPE_FILE` + required `fileExtensions`), unknown entrypoint types, missing `resources` capability, and `_meta.ui.csp` bare-origin validation.
  - Detected plugin `auth.json` precedence over `mcp_config.json` `oauth` client in `analyzeServer`, and updated `exportAsPlugin` to emit 3 recommended `suggestedPrompts`.
- **Server `instructions` & Schema-Assisted Tool Runner (`index.html`, `app.js`, `styles.css`)**: Surfaced native MCP `instructions` in both the probe/host drawer and the Per-MCP Prompt modal (to prevent duplicating instructions in hooks), plus schema-derived parameter hints and default JSON skeletons in the tool runner.
- **Lifecycle Hooks 2.36.0 (`hooks/mcp_prompt_hook.mjs`)**: Added `payload.cwd` workspace fallback when `workspacePaths` is empty, workspace `.agents/plugins/` scanning, and concise `metadata.user_markdown` badges on injected `systemMessage` steps.

## [1.2.0] - 2026-11-23

### Added
- **Antigravity 2.34.0 Host Integration & Live Reload**:
  - Added `RefreshMcpServers` LS RPC integration (`POST /api/host/refresh` plus automatic background reload after saving, toggling, deleting, importing, restoring backups, or exporting plugins), and read-only `ListMcpResources` / `ListMcpPrompts` / `ListPluginAuthProviders` host discovery.
  - Subscribed to `window.sidecar.getWorkspaceUris()` & `onWorkspaceChange` (`POST /api/state/query`) for live workspace synchronization in Antigravity 2.34+ where `app.config.workspaceUris` is no longer populated.
  - Integrated `window.sidecar.ui.toggleAuxPane`, `window.sidecar.auth.requestCredentialRefresh`, and `window.sidecar.agent.sendMessage` for one-click config file viewing, credential refresh, and diagnostic escalation.
- **MCP Apps (`ui://`) Inspector & `tools/call` Sandbox Runner**:
  - Extended `mcp_probe.mjs` to query `resources/list` and `prompts/list` alongside `tools/list`, parse SEP-1865 `_meta.ui` (`ui://` resources, `visibility: ["app"]`) and `com.google.antigravity/ui` (`aux_pane` / `global` entrypoints), run `diagnoseMcpAppTools` compliance checks, and expose an inline `callServerTool` runner (`POST /api/probe/call-tool`) checking the 1 MiB trajectory cap.
  - Added `MCP App (2.34+)` status filter, badges, warnings against disabling `App-Only` tools, and quick editor template.
- **Plugin Variable Expansion & Namespacing**:
  - Added `expandPluginVariables` (`${PLUGIN_ROOT}`, `${PLUGIN_DATA}`) in `mcp_store.mjs` and `mcp_probe.mjs`, warning when used outside plugin `mcp_config.json`.
  - Resolved `<pluginName>_<serverName>` namespaced servers and `mcp_<plugin>_<server>_<tool>` calls in `getState` and `hooks/mcp_prompt_hook.mjs`, and added `grep_search` to `hooks.json` `PostToolUse` matcher.
  - Enhanced `exportAsPlugin` with clean server keys, `suggestedPrompts`, and optional `rules/AGENTS.md` bundling for saved server prompts.

## [1.1.0] - 2026-11-19

### Added
- **Per-MCP Custom Prompts & Native Lifecycle Hook Injection**:
  - Added `hooks/prompt_store.mjs` to store per-server system prompts (`~/.gemini/config/sidecar_data/mcp_manager/prompts.json`) independently from `mcp_config.json`, supporting Global, Workspace, and Plugin MCP servers plus automatic migration on server rename.
  - Added `hooks.json` and `hooks/mcp_prompt_hook.mjs` supporting three injection modes: `on_demand` (schema-read detection, incremental transcript fallback, optional user-input keywords, and tool-call fallback), `strict` (one-time `PreToolUse` gate before unbriefed calls), and `session_start` (active servers at `SessionStart` with catch-up).
  - Added Sidecar HTTP API endpoints (`/api/prompt/save`, `/api/prompt/delete`), status filter (`Has Prompt` / `仅含提示词`), searchable prompt text/keywords, clickable prompt badges, and the Per-MCP Prompt editor modal in the Aux Pane UI.
  - Updated `scripts/cli.mjs` standalone `--copy` runtime list to include `hooks.json` and `hooks/`.

## [1.0.0] - 2026-11-13

### Added
- **Sidecar Aux Pane UI (`MCP Manager`)**: Native light/dark theme integration, bilingual (`中文` / `EN`) UI switcher, scope tabs (`All`, `Global`, `Workspace`, `Plugins`), search, status filters, and keyboard shortcuts (`/`, `Cmd/Ctrl+K`, `Cmd/Ctrl+S`).
- **Multi-Scope Store (`mcp_store.mjs`)**: Manage `~/.gemini/config/mcp_config.json`, `<workspace>/.agents/mcp_config.json`, cross-scope server moves, conflict detection, atomic `0600` writes, and 15-slot automatic backups with one-click restore.
- **Live Protocol Probe (`mcp_probe.mjs`)**: Single and batch probing over Stdio (newline-delimited JSON and `Content-Length` framing, cross-platform executable & Windows `PATHEXT` resolution) and Streamable HTTP (`application/json` and `text/event-stream` SSE with `Mcp-Session-Id`).
- **Host Runtime Bridge**: Reads Antigravity Language Server `GetMcpServerStates` to surface `Host Ready` badges and instant tool inspection.
- **Standard Open-Source Tooling**: Cross-platform installer CLI (`scripts/cli.mjs`, `install.sh/.bat`, `uninstall.sh/.bat`), manifest/syntax checker (`scripts/check.mjs`), zero-dependency release packager (`scripts/package-release.mjs`), GitHub Actions CI & Release workflows, and automated unit tests.
