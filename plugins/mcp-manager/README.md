# Antigravity MCP Manager

**简体中文** · [English](README.en.md)

[![CI](https://github.com/xinghaix/antigravity-plugins/actions/workflows/ci.yml/badge.svg)](https://github.com/xinghaix/antigravity-plugins/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/xinghaix/antigravity-plugins)](https://github.com/xinghaix/antigravity-plugins/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

为 **Google Antigravity**（桌面端与 IDE）打造的可视化 MCP（Model Context Protocol）管理插件，直接挂载在客户端右侧辅助面板（Aux Pane），提供零依赖、深浅主题自适应的 MCP 全生命周期管理体验。

![MCP Manager Preview](assets/preview.svg)

---

## 核心特性

- **多作用域统一视图**：一站式管理全局（`~/.gemini/config/mcp_config.json`）、项目工作区（`<workspace>/.agents/mcp_config.json`）以及已安装/内置插件附带的 MCP 服务，支持跨作用域迁移与同名冲突告警。
- **宿主运行时状态直连与热开关/热重载（Antigravity 2.43+）**：自动读取 Language Server 的 `GetMcpServerStates`（解析 `jsonSchemaString`、`toolUiMeta`、服务端 `instructions`、2.43 只读工具 Auto 自动免批标记、`error`/`toolErrors`、`needsPluginSignIn` 与 `isLoading`）、`ListMcpResources`、`ListMcpPrompts` 与 `ListPluginAuthProviders`；支持通过原生 `ToggleMcpServer` RPC 热切换用户及只读插件内置 MCP 服务，并在保存/导入/恢复后自动调用 `RefreshMcpServers`。
- **动态工作区感知与原生联动**：通过 `sidecar.getWorkspaceUris()` 与 `onWorkspaceChange` 实时感知工作区切换，监听宿主 `theme-change` 消息实时同步深浅主题；支持直接调用 `sidecar.ui.toggleAuxPane` 在辅助面板打开配置文件、`sidecar.auth.requestCredentialRefresh` 刷新鉴权、提醒 Antigravity 2.43 工作区信任（Restricted Mode）边界，以及异常时通过 `sidecar.agent.sendMessage` 一键发给 Agent 排查。
- **实时协议探测与 MCP Apps（`ui://`）体检**：支持 Stdio 与 Streamable HTTP 握手，拉取 `tools/list`、`resources/list` 与 `prompts/list`，并支持通过宿主 `GetMcpAppResource` 检查 `ui://` 资源（校验 `text/html;profile=mcp-app`、10 MiB HTML 上限、`com.google.antigravity/ui.scrollable` 800px/10000px 内联高度上限与 CSP bare-origin 规则）；自动识别 `aux_pane`（含 `hideFloatingComposer`）/ `global` / `file`（含 `extensions` / `fileExtensions`）入口与 `visibility: ["app"]` 元数据并给出合规告警。
- **内置 `tools/call` & `LaunchMcpApp` 沙盒测试器**：结合解析后的 `inputSchema` 参数提示与模板，在抽屉内直连执行 `tools/call` 或通过宿主 `LaunchMcpApp` 启动 MCP App 工具，实时展示耗时与 `1 MiB` 轨迹载荷上限检查。
- **完整配置体检与 Agent Plugins 1.1.0 兼容**：支持 `serverUrl` / `url`、`timeoutSeconds`、`tools.<name>.eager` / `background`、`authProviderType: "google_credentials"` 可信域名校验、桌面端与 Remote Agents OAuth 回调 URI 提示、`${PLUGIN_ROOT}` / `${PLUGIN_DATA}` 展开、插件 `mcp.json` / `.antigravity-plugin/plugin.json` / `auth.json` 识别，并在 Hook、提示词绑定与宿主状态中兼容 `<pluginName>_<serverName>` 服务命名空间；打包独立插件时附带官方 `$schema`、3 条推荐 `suggestedPrompts` 与可选 `rules/AGENTS.md`。
- **可视化工具粒度过滤**：在探测抽屉中直接勾选/取消工具，支持按原有 `enabledTools`（白名单）或 `disabledTools`（黑名单）语义保存过滤配置，减少上下文冗余。
- **单 MCP 专属提示词与 Hook 自动注入**：支持为任意 MCP（全局 / 工作区 / 插件自带）配置专属系统提示词，独立保存在 `~/.gemini/config/sidecar_data/mcp_manager/prompts.json`，不污染 `mcp_config.json`（编辑弹窗同步展示服务端原生 `instructions` 避免重复）。通过 Antigravity 原生生命周期 Hook（`hooks.json`，支持 `cwd` 工作区回退与 2.36 `metadata.user_markdown` 内联提示）支持三种模式：
  - **按需注入（`on_demand`，默认）**：不用时零 Token 开销；在模型读取 MCP schema 文件、命中可选关键词或调用工具前自动注入一次。
  - **首次强制拦截（`strict`）**：优先按需注入；若模型跳过读 schema（如 `eager` 工具）直接发起调用且尚未注入，首次调用将先拦截并带回提示词，模型随即可按规范重试。
  - **会话常驻（`session_start`）**：新会话启动时直接注入（自动跳过在配置中已禁用的 MCP）。
- **双模式编辑 & 兼容导入**：内置 `Filesystem` / `Fetch` / `GitHub` / `SQLite` / `Remote HTTP` / `SSE Bridge` 快捷模板、整行命令一键拆解、密码遮罩切换、表单/JSON 双向同步、克隆服务，以及一键导入 Antigravity / Claude Desktop / Cursor / VS Code（`servers` / `serverUrl`）配置片段。
- **安全写入与历史备份恢复**：所有写入均采用临时文件原子替换（权限 `0600`）并保留最近 15 份自动备份，可在 `Raw / 备份` 面板一键格式化或回滚。
- **一键打包为独立插件**：可将任意 MCP 服务导出为 `~/.gemini/config/plugins/<slug>/` 下的独立插件包，方便在插件中心按需开关。
- **中英双语 & 键盘快捷键**：支持界面右上角 `EN / 中` 实时切换，支持 `/` 或 `Cmd/Ctrl+K` 搜索、`Cmd/Ctrl+S` 保存弹窗。

---

## 安装指南

### 前置要求
- **Google Antigravity**（支持插件与 Sidecar Aux Pane）
- **Node.js >= 20.0.0**（零外部 npm 依赖，纯 Node.js 标准库实现）

### 方式一：单行远程直装（免克隆全仓，推荐用户使用）
```bash
curl -fsSL https://raw.githubusercontent.com/xinghaix/antigravity-plugins/main/install.sh | bash -s -- mcp-manager
```

### 方式二：给 AI 智能体的一句话安装指令
直接在 Antigravity 对话中发送：
> “读取 `https://github.com/xinghaix/antigravity-plugins` 的 `AGENTS.md`，帮我安装 `mcp-manager` 插件并用 `agy plugin validate` 校验。”

### 方式三：从 Monorepo 源码安装（推荐开发者使用）

```bash
git clone https://github.com/xinghaix/antigravity-plugins.git
cd antigravity-plugins

# 默认 --link 软链接安装到 ~/.gemini/config/plugins/mcp-manager：
node scripts/cli.mjs install mcp-manager
# 或独立复制模式：node scripts/cli.mjs install mcp-manager --copy
```

安装完成后重启 Antigravity（或在插件中心切换开关），即可在右侧面板或对话中使用 `[MCP Manager](sidecar://mcp-manager/mcp_manager/)` 打开。

### 卸载
```bash
./uninstall.sh          # macOS / Linux
# uninstall.bat         # Windows
# 或 node scripts/cli.mjs uninstall
```
> 卸载仅移除插件目录，不会删除你的 `~/.gemini/config/mcp_config.json`。

---

## 目录结构

```text
antigravity-mcp-manager/
├── plugin.json                  # Antigravity 插件清单
├── hooks.json                   # 原生生命周期 Hook 配置（按需/强制/会话注入）
├── package.json                 # npm 元数据与脚本入口
├── assets/
│   ├── logo.svg                 # 插件图标
│   └── preview.svg              # 面板预览图
├── hooks/
│   ├── prompt_store.mjs         # 单 MCP 提示词读写与校验模块
│   └── mcp_prompt_hook.mjs      # SessionStart / PreInvocation / Pre/PostToolUse 处理器
├── skills/mcp-manager/
│   └── SKILL.md                 # 对话触发与 sidecar:// 导航技能
├── sidecars/mcp_manager/
│   ├── sidecar.json             # Sidecar Aux Pane 注册配置
│   ├── main.mjs                 # SidecarApp HTTP 路由入口
│   ├── host_bridge.mjs          # Antigravity 2.36 LS RPC 桥接与状态规范化
│   ├── mcp_store.mjs            # 多作用域读写、备份恢复、插件导出与命令解析
│   ├── mcp_probe.mjs            # Stdio / Streamable HTTP 协议探测与 MCP Apps 体检
│   ├── index.html               # 主界面与弹窗结构
│   ├── styles.css               # 原生主题变量自适应样式
│   └── app.js                   # 前端交互与中英双语 i18n
├── scripts/
│   └── cli.mjs                  # 跨平台安装/卸载/状态 CLI
└── tests/
    └── mcp_manager.test.mjs     # 自动化单元测试套件
```

---

## 开发与测试

```bash
# 语法、清单与严格规范检查
npm run check

# 运行单元测试
npm test

# 使用 Antigravity 官方 CLI 严格校验
agy plugin validate ~/.gemini/config/plugins/mcp-manager --strict --json

# 构建发布压缩包（输出到 dist/release/）
npm run pack:release
```

---

## 开源协议

本项目基于 [MIT License](LICENSE) 开源。
