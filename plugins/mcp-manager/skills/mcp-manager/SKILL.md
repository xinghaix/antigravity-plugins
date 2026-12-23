---
name: mcp-manager
description: Manage Antigravity MCP servers visually via the MCP Manager sidecar panel or assist with MCP configuration, probing, and troubleshooting.
---

# MCP Manager (`mcp-manager`)

This plugin provides the **MCP Manager** (`v1.4.0`) visual UI panel in the auxiliary pane for managing global (`~/.gemini/config/mcp_config.json`), workspace (`.agents/mcp_config.json`), and plugin MCP servers (`mcp_config.json` and Agent Plugins 1.1.0 `mcp.json`) on Google Antigravity `2.43+`.

When the user wants to open or use the visual MCP manager, surface the sidecar pill link:

[MCP Manager](sidecar://mcp-manager/mcp_manager/)

You can also help the user:
- Inspect, add, edit, toggle, or troubleshoot MCP server entries (including `serverUrl` / `url`, `timeoutSeconds`, `tools.<name>.eager` & `background: "off" | "always"`, `authProviderType: "google_credentials"` domain rules, OAuth redirect URIs for local & Remote Agents, `${PLUGIN_ROOT}` / `${PLUGIN_DATA}`, plugin `auth.json` OAuth precedence, `<plugin>_<server>` namespacing, and Antigravity 2.43 Workspace Trust / Restricted Mode behavior for repository `.agents/mcp_config.json`).
- Trigger live host reloads (`RefreshMcpServers`) or runtime server toggles (`ToggleMcpServer`, including read-only plugin MCP servers), inspect native server `instructions`, parsed tool `jsonSchemaString`, `toolUiMeta`, `autoApproveReadOnly` hints (2.43 Auto mode read-only auto-approval), `error` / `toolErrors`, and `needsPluginSignIn` states from `GetMcpServerStates`.
- Inspect and validate MCP Apps (`ui://` resources via `GetMcpAppResource` against the 10 MiB HTML cap, `com.google.antigravity/ui.scrollable` 800px/10000px inline ceiling & CSP bare-origin rules; `aux_pane` with optional `hideFloatingComposer`, `global`, and `file` with `extensions` / `fileExtensions` entrypoints; `visibility: ["app"]`), and test tool execution via direct `tools/call` or host `LaunchMcpApp` within the 1 MiB trajectory cap.
- Configure per-MCP custom system prompts (`~/.gemini/config/sidecar_data/mcp_manager/prompts.json`) injected automatically via native lifecycle hooks (`hooks.json`, returning `decision: "allow"` on passthrough to preserve Auto-mode read-only MCP auto-approval, tracking `rootConversationId`, `cwd` workspace fallback, and `metadata.user_markdown` inline badge).
