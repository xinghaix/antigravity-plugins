<div align="center">

<br />

<img src="assets/logo.svg" width="60" height="60" alt="MCP Manager Logo" />

<h1>Antigravity MCP Manager</h1>

<p>
  <strong>简体中文</strong> · <a href="README.en.md">English</a>
</p>

<p>
  为 <strong>Google Antigravity</strong> 打造的可视化 MCP 全生命周期管理工作台。<br />
  零外部 npm 依赖 · 宿主热开关与断线自动重连 · MCP Apps (<code>ui://</code>) 体检 · 单 MCP 专属 Hook 提示词
</p>

<p>
  <img src="https://img.shields.io/badge/Version-v1.4.4-0d9488?style=flat-square" alt="v1.4.4" />
  &nbsp;
  <img src="https://img.shields.io/badge/Antigravity-2.36%2B%20--%202.43%2B-3b82f6?style=flat-square" alt="Antigravity 2.36–2.43+" />
  &nbsp;
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-64748b?style=flat-square" alt="License: MIT" /></a>
</p>

<p>
  <a href="#界面预览">界面预览</a> &nbsp;·&nbsp;
  <a href="#核心能力">核心能力</a> &nbsp;·&nbsp;
  <a href="#快速安装">快速安装</a> &nbsp;·&nbsp;
  <a href="#开发与测试">开发与测试</a>
</p>

</div>

<br />

## 界面预览

### 1. 多作用域总览、实时探测与断线自动重连

<p align="center">
  <img src="assets/screenshots/overview-zh.webp" alt="MCP Manager 主界面与协议探测抽屉" width="860" />
</p>

- **顶部工具栏**：按 `全部 / 全局 / 工作区 / 插件` 筛选，内置 **`自动重连`** 与 **`左侧边栏`** 快捷开关，一键 `重载宿主`、`探测全部` 或恢复历史备份。
- **工具抽屉与 MCP Apps**：展开 `design-canvas` 可直接查看服务端原生 `instructions`、勾选工具白/黑名单、识别 2.43 **`Auto只读免批`** 与 `Destructive` 标记，并点击 **`测试`** 在沙盒内直连运行 `tools/call`。
- **异常自愈**：当 `analytics-warehouse` 发生断连时，看门狗自动展示 **`自动重连 2/6 · 5s`** 退避倒计时，并支持 **`问 Agent 排查`** 一键派发诊断。

<br />

### 2. 单 MCP 专属提示词与原生 Hook 自动注入

<p align="center">
  <img src="assets/screenshots/prompt-hook-zh.webp" alt="MCP Manager 单 MCP 专属提示词弹窗" width="860" />
</p>

- **独立配置，零污染**：为全局、工作区或插件自带的任意 MCP 绑定系统提示词，独立保存在 `sidecar_data/mcp_manager/prompts.json`，不改动 `mcp_config.json`。
- **三种注入时机**：`按需注入`（闲置 0 Token 开销）、`首次调用强制拦截`（未读规范直接调用时拦截一次并附带规则）与 `会话启动常驻`。
- **原生对照 & Auto 兼容**：弹窗直接展开服务端自带 `instructions` 避免重复编写；`PreToolUse` 透传 `"allow"`，完整保留 2.43 Auto 模式只读免批体验。

<br />

---

<br />

## 核心能力

| 能力模块 | 核心亮点 |
| :--- | :--- |
| **多作用域统一管理** | 一站式管理全局（`~/.gemini/config/mcp_config.json`）、工作区（`.agents/mcp_config.json`）与插件 MCP（支持 Agent Plugins 1.1.0 `mcp.json` / `auth.json`），支持跨作用域迁移与同名冲突检测。 |
| **宿主直连与热重载** | 自动读取 Language Server 运行时状态，支持原生 `ToggleMcpServer` 热切换用户/插件 MCP 与 `RefreshMcpServers` 自动重载，实时同步工作区与深浅/高对比度主题。 |
| **断线自动重连看门狗** | 后台持续巡检异常断连与超时，采用指数退避 + 均衡抖动（`2s → 4s → 8s…`）自动恢复；支持休眠唤醒宽限、连续失败熔断，并智能跳过鉴权与缺失命令错误。 |
| **协议探测与 MCP Apps** | 支持 Stdio / Streamable HTTP 实时握手；校验 `ui://` 资源（`10 MiB` 上限、`scrollable` 高度、CSP 规则、`aux_pane` / `file` `extensions`）并内置 `tools/call` 与 `LaunchMcpApp` 测试器。 |
| **配置体检与安全写入** | 校验 `serverUrl`、`timeoutSeconds`、`eager` / `background`、`google_credentials` 可信域名与 Workspace Trust 边界；`0600` 原子写入并保留 15 份可回滚备份。 |
| **效率与独立导出** | 内置 6 种快捷模板、整行命令拆解、表单/JSON 双向同步、Claude/Cursor/VS Code 配置导入、三层剪贴板复制兜底，以及一键打包为独立插件（可选附带 `rules/AGENTS.md`）。 |

<br />

---

<br />

## 快速安装

> 前置要求：**Google Antigravity**（桌面端或 IDE）与 **Node.js >= 20.0.0**。

### 单行远程直装（推荐）

```bash
curl -fsSL https://raw.githubusercontent.com/xinghaix/antigravity-plugins/main/install.sh | bash -s -- mcp-manager
```

安装完成后重启 Antigravity（或在插件中心切换开关），点击左侧侧边栏的像素风电源插头图标，或在对话中通过 `[MCP Manager](sidecar://mcp-manager/mcp_manager/)` 打开面板。

<details>
<summary><strong>源码安装、AI 指令安装与卸载方式</strong></summary>

<br />

**从 Monorepo 源码安装（默认 `--link` 软链接）**

```bash
git clone https://github.com/xinghaix/antigravity-plugins.git
cd antigravity-plugins
node scripts/cli.mjs install mcp-manager
# 或独立复制安装：node scripts/cli.mjs install mcp-manager --copy
```

**交给 AI 智能体安装**

> “读取 `https://github.com/xinghaix/antigravity-plugins` 的 `AGENTS.md`，帮我安装 `mcp-manager` 插件并用 `agy plugin validate` 校验。”

**卸载**（仅移除插件目录，不会删除 `~/.gemini/config/mcp_config.json`）

```bash
./uninstall.sh          # macOS / Linux（Windows 运行 uninstall.bat）
# 或在仓根运行：node scripts/cli.mjs uninstall mcp-manager
```

</details>

<br />

---

<br />

## 开发与测试

```bash
npm run check                                                        # 语法、清单与 agy strict 检查
npm test                                                             # 运行自动化单元测试
agy plugin validate ~/.gemini/config/plugins/mcp-manager --strict --json
```

<details>
<summary><strong>查看插件目录结构</strong></summary>

```text
plugins/mcp-manager/
├── plugin.json                  # 插件清单（含官方 $schema）
├── hooks.json                   # 原生生命周期 Hook 配置
├── assets/
│   ├── logo.svg                 # 20×20 像素风电源插头图标
│   └── screenshots/             # 压缩 WebP 中英双语截图
├── hooks/                       # 单 MCP 提示词存储与生命周期处理器
├── skills/mcp-manager/SKILL.md  # 对话触发与导航技能
├── sidecars/mcp_manager/        # Aux Pane & Left Sidebar 服务、宿主桥接、看门狗与前端 UI
└── tests/mcp_manager.test.mjs   # 单元测试套件
```

</details>

<br />

---

<div align="center">
  <sub>基于 <a href="LICENSE">MIT License</a> 开源 · 支持界面右上角 <code>EN / 中</code> 即时切换与 <code>/</code>、<code>Cmd/Ctrl+K</code> 快捷键</sub>
</div>
