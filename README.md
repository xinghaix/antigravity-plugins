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
  <strong>简体中文</strong> · <a href="README.en.md">English</a>
</p>

<p>
  面向 <strong>Google Antigravity</strong>（桌面端与 IDE）的原生开源插件精选集。<br />
  零外部 npm 依赖 · 原生深浅/高对比度主题同步 · 左侧边栏与 Aux Pane 双入口 · 单行命令按需直装
</p>

<p>
  <a href="https://github.com/xinghaix/antigravity-plugins/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/xinghaix/antigravity-plugins/ci.yml?style=flat-square&label=CI" alt="CI" /></a>
  &nbsp;
  <a href="https://github.com/xinghaix/antigravity-plugins/releases"><img src="https://img.shields.io/github/v/release/xinghaix/antigravity-plugins?style=flat-square&color=3b82f6" alt="Release" /></a>
  &nbsp;
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-64748b?style=flat-square" alt="License: MIT" /></a>
</p>

<p>
  <a href="#插件一览">插件一览</a> &nbsp;·&nbsp;
  <a href="#界面预览与亮点">界面预览</a> &nbsp;·&nbsp;
  <a href="#快速安装">快速安装</a> &nbsp;·&nbsp;
  <a href="#开发与扩展">开发指南</a>
</p>

</div>

<br />

## 插件一览

> 全面适配 **Google Antigravity `2.36+` – `2.43+`**，全仓通过 `agy plugin validate --strict` 零告警校验。

| 图标 | 插件 | 定位 | 版本 | 文档 |
| :---: | :--- | :--- | :---: | :---: |
| <img src="plugins/mcp-manager/assets/logo.svg" width="32" height="32" alt="MCP Manager" /> | **MCP Manager**<br /><sub>`mcp-manager`</sub> | 多作用域 MCP 可视化管理、断线自动重连、MCP Apps (`ui://`) 探测与专属 Hook 提示词 | `v1.4.4` | [查看详情](plugins/mcp-manager/README.md) |
| <img src="plugins/mattpocock-skills/assets/logo.svg" width="32" height="32" alt="Mattpocock Skills" /> | **Mattpocock Skills**<br /><sub>`mattpocock-skills`</sub> | 39 项工程与生产力技能原生迁移、4 专用叶子子代理与 2.43+ 波次编排工作台 | `v1.4.4` | [查看详情](plugins/mattpocock-skills/README.md) |
| <img src="plugins/antigravity-context-viewer/assets/logo.svg" width="32" height="32" alt="Context Viewer" /> | **Context Viewer**<br /><sub>`antigravity-context-viewer`</sub> | 统一单壳 5 视图上下文与配额看板、输入栏状态条定制、Token 热力图与上下文解锁 | `v0.9.20` | [查看详情](plugins/antigravity-context-viewer/README.md) |

<br />

---

<br />

## 界面预览与亮点

### <img src="plugins/mcp-manager/assets/logo.svg" width="24" height="24" align="absmiddle" alt="MCP Manager" /> &nbsp;MCP Manager &nbsp;<sub>`v1.4.4` · 自研</sub>

告别手改 JSON 与远程断连烦恼，在 Aux Pane 一站式掌控全局、工作区与插件 MCP 服务。

<p align="center">
  <img src="plugins/mcp-manager/assets/screenshots/overview-zh.webp" alt="MCP Manager 主界面" width="860" />
</p>

- **宿主热控与自动重连**：直连 Antigravity 2.43+ `ToggleMcpServer` / `RefreshMcpServers`，异常断连自动按指数退避 + 熔断保护恢复。
- **工具过滤与 MCP Apps (`ui://`)**：可视化勾选工具白/黑名单、识别 `Auto只读免批` 标记，并内置 `tools/call` 沙盒测试。
- **单 MCP 专属 Hook 提示词**：支持按需 / 首次强制拦截 / 常驻三种模式自动注入规则，不污染 `mcp_config.json`。

[查看 MCP Manager 完整文档与截图 →](plugins/mcp-manager/README.md)

<br />

---

<br />

### <img src="plugins/mattpocock-skills/assets/logo.svg" width="24" height="24" align="absmiddle" alt="Mattpocock Skills" /> &nbsp;Mattpocock Skills &nbsp;<sub>`v1.4.4` · 原生迁移</sub>

将 [`mattpocock/skills`](https://github.com/mattpocock/skills) 原生编译适配至 Antigravity，保留英文原版指令精度，配备双语 Studio 控制台。

<p align="center">
  <img src="plugins/mattpocock-skills/assets/screenshots/skills-studio-zh.webp" alt="Mattpocock Skills 技能编排台" width="860" />
</p>

- **39 技能 + 4 叶子子代理**：同步上游 `6634aff`（含 `ea` 更名与 `perfect-docs`），消除 `Skill tool` 幻觉并杜绝审查递归。
- **2.43+ 多智能体波次编排**：解析 `.scratch` 依赖边生成并发波次，一键输出带成本护栏的 `run_workflow` 脚本与原生 Swarm 方案。
- **零复制交付与规则预算**：一键写入 `.agents/skills.json`，实时审计 `24 KB / 20K Tokens` 规则预算并集成 `ConversationService`。

[查看 Mattpocock Skills 完整文档与截图 →](plugins/mattpocock-skills/README.md)

<br />

---

<br />

### <img src="plugins/antigravity-context-viewer/assets/logo.svg" width="24" height="24" align="absmiddle" alt="Context Viewer" /> &nbsp;Context Viewer &nbsp;<sub>`v0.9.20` · 上游改版增强</sub>

基于 [`elviscjn-cjn/antigravity-context-viewer`](https://github.com/elviscjn-cjn/antigravity-context-viewer) 深度重构，免改盘 Sidecar 原生看板 + 极速无阻塞 CDP 热注入双模运行。

<p align="center">
  <img src="plugins/antigravity-context-viewer/assets/screenshots/workbench-overview-zh.webp" alt="Context Viewer 统一 5 视图总览" width="860" />
</p>

- **统一单壳 5 视图**：`总览 / 上下文 / 额度 / 用量 / 设置` 一脉贯通，原生中性灰默认配色，零冗余双头栏与 Emoji 噪音。
- **统一进度语义与输入栏状态条**：上下文与 Gemini Helium / Neon `5h`·`7d` 共享池统一 `已使用/剩余` 口径，状态条默认右对齐内联且支持可视化拖拽定制。
- **精准度量与跨会话隔离**：防假 `100%` 缓存命中、短耗时尖峰过滤、分屏零串数，并修复 ARM64/x64 Gate 3B 上下文解锁。

[查看 Context Viewer 完整文档与 4 大视图截图 →](plugins/antigravity-context-viewer/README.md)

<br />

---

<br />

## 快速安装

每个插件独立挂载在 `~/.gemini/config/plugins/<plugin-id>`，可在客户端插件中心随时单独开关。

### 单行远程直装（推荐，免克隆全仓）

```bash
# 按需安装单个插件
curl -fsSL https://raw.githubusercontent.com/xinghaix/antigravity-plugins/main/install.sh | bash -s -- mcp-manager
curl -fsSL https://raw.githubusercontent.com/xinghaix/antigravity-plugins/main/install.sh | bash -s -- mattpocock-skills
curl -fsSL https://raw.githubusercontent.com/xinghaix/antigravity-plugins/main/install.sh | bash -s -- antigravity-context-viewer

# 或一键安装全部插件
curl -fsSL https://raw.githubusercontent.com/xinghaix/antigravity-plugins/main/install.sh | bash -s -- --all
```

> [!TIP]
> **也可以直接让 Antigravity AI 帮你安装** —— 在对话中发送：  
> “读取 `https://github.com/xinghaix/antigravity-plugins` 的 `AGENTS.md`，帮我安装 `mcp-manager` 和 `mattpocock-skills` 插件并用 `agy plugin validate` 校验。”

<details>
<summary><strong>更多安装方式：本地 CLI（<code>--link</code> / <code>--copy</code>）与官方 <code>agy</code> CLI</strong></summary>

<br />

**本地统一 CLI（适合开发者，默认软链接跟随 `git pull` 更新）**

```bash
git clone https://github.com/xinghaix/antigravity-plugins.git
cd antigravity-plugins

node scripts/cli.mjs list                       # 查看插件列表与安装状态
node scripts/cli.mjs doctor                     # 本机客户端与插件环境体检
node scripts/cli.mjs install mcp-manager        # 安装单个插件（默认 --link）
node scripts/cli.mjs install --all              # 软链接安装全部插件
node scripts/cli.mjs install mattpocock-skills --copy  # 独立复制安装
node scripts/cli.mjs uninstall mcp-manager      # 卸载单个插件（全量卸载用 ./uninstall.sh）
```

**官方 `agy` CLI**

```bash
agy plugin install ./plugins/mcp-manager
agy plugin validate ./plugins/mattpocock-skills --strict --json
```

</details>

<br />

---

<br />

## 开发与扩展

```bash
npm run new:plugin -- my-plugin --ui   # 5 秒生成带 Sidecar 面板与像素图标的新插件骨架
npm run check                          # 全仓语法、清单、registry 与 agy strict 校验
npm test                               # 运行全仓自动化测试
npm run pack:release                   # 打包单插件与合集 Release 产物 (dist/release/)
```

<details>
<summary><strong>查看仓库目录结构</strong></summary>

```text
antigravity-plugins/
├── AGENTS.md                  # AI 智能体自动安装与开发约定
├── registry.json              # 插件注册表索引（npm run sync:registry 生成）
├── install.sh / install.bat   # 远程单插件直装 & 本地一键安装
├── uninstall.sh / .bat        # 统一卸载脚本
├── plugins/
│   ├── mcp-manager/                  # MCP Manager（自研）
│   ├── mattpocock-skills/            # Mattpocock Skills（原生迁移）
│   └── antigravity-context-viewer/   # Context Viewer（上游改版增强）
├── scripts/                   # 统一 CLI、脚手架、门禁检查与发布打包工具
└── tests/                     # Monorepo CLI 与脚手架回归测试
```

</details>

<br />

---

<div align="center">
  <sub>基于 <a href="LICENSE">MIT License</a> 开源 · 第三方归属与致谢见 <a href="NOTICE">NOTICE</a></sub>
</div>
