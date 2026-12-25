<div align="center">

<br />

<img src="assets/logo.svg" width="60" height="60" alt="Context Viewer Logo" />

<h1>Antigravity Context &amp; Token Viewer</h1>

<p>
  <strong>简体中文</strong> · <a href="README.en.md">English</a>
</p>

<p>
  在 <strong>Google Antigravity 2.x</strong> 顶栏、输入栏与原生 Aux Pane 工作台中，<br />
  实时洞察对话上下文水位、流式生成速度、共享模型配额池与跨端 Token 历史用量。
</p>

<p>
  <img src="https://img.shields.io/badge/Version-v0.9.20-2563eb?style=flat-square" alt="v0.9.20" />
  &nbsp;
  <img src="https://img.shields.io/badge/Antigravity-2.33%2B%20--%202.43%2B-3b82f6?style=flat-square" alt="Antigravity 2.33–2.43+" />
  &nbsp;
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-64748b?style=flat-square" alt="License: MIT" /></a>
</p>

<p>
  <a href="#4-大核心视图预览">界面预览</a> &nbsp;·&nbsp;
  <a href="#核心能力">核心能力</a> &nbsp;·&nbsp;
  <a href="#快速安装">快速安装</a> &nbsp;·&nbsp;
  <a href="#开发与参考">更多参考</a>
</p>

</div>

<br />

> [!NOTE]
> **上游与改版说明**：本插件基于开源上游 [`elviscjn-cjn/antigravity-context-viewer`](https://github.com/elviscjn-cjn/antigravity-context-viewer)（MIT License）深度重构与持续增强，提供统一单壳 5 视图工作台、原生 Aux Pane + 免改盘 CDP 双模运行、统一「已使用/剩余」进度语义、右对齐输入栏状态条、防假 100% 缓存命中、严格跨会话隔离、ARM64/x64 Gate 3B 解锁修复与 Gemini Helium 配额池支持。鉴于新版客户端已原生支持中文，自 `v0.9.17` 起已移除客户端汉化注入（插件面板保留简中/繁中/英文三语即时切换）。

<br />

## 4 大核心视图预览

### 1. 总览 (`Overview`) — 上下文水位、双轨缓存与并发耗时

<p align="center">
  <img src="assets/screenshots/workbench-overview-zh.webp" alt="Context Viewer 总览视图" width="840" />
</p>

- **零冗余单壳头栏**：单一 `44px` 会话选择器 + 5 视图导航条（实时显示上下文占比 `48%` 与额度 `22%`），告别双层标题栏与 Emoji 噪音。
- **双轨缓存与防假 100% 命中**：清晰拆解新增输入 / 缓存读取占比（存在未缓存输入时严格封顶 `99.9%`），同屏呈现 Token 构成环与 TTFT / 流式耗时分布。

<br />

### 2. 额度 (`Quota`) — 统一「已使用 / 剩余」语义与共享配额池

<p align="center">
  <img src="assets/screenshots/workbench-quota-zh.webp" alt="Context Viewer 额度视图" width="840" />
</p>

- **统一进度语义配色**：全局一键切换 `已使用`（默认中性负载色阶）或 `剩余`（健康绿电量色阶），悬停微卡同步展示双口径百分比。
- **共享池与多账号子导航**：完整追踪 **Gemini 4 Neon & Helium** 与 **Claude / GPT** 共享池的 20 格 `5h` / `7d` 滚动窗口、重置倒计时与消耗节奏，支持多账号凭据与阈值切号。

<br />

### 3. 用量 (`Usage`) — 跨端 Token 热力图、缓存占比与参考费用

<p align="center">
  <img src="assets/screenshots/workbench-usage-zh.webp" alt="Context Viewer Token 用量与热力图视图" width="840" />
</p>

- **桌面端 + CLI 全量聚合**：提供 `累计 / 今日 / 本月 / 年度` 统计、加权缓存占比（`93.7%`）、可自定义 5 档色阶的活动热力图与 API 参考费用估算。
- **当前会话严格隔离**：顶部一键切换 `Token 统计 / 按模型 / 速度对比 / API 参考金额 / 实时请求`，速度与实时请求默认锁定**当前会话**，彻底杜绝分屏串数。

<br />

### 4. 设置 (`Settings`) — 常驻状态条可视化定制与工作台偏好

<p align="center">
  <img src="assets/screenshots/workbench-settings-zh.webp" alt="Context Viewer 设置与状态条定制" width="840" />
</p>

- **所见即所得状态条编辑**：直接预览、开关并排序 **顶栏指标条** 与 **输入栏内联状态条** 全部区块，支持 `工具栏内 / 输入框下方` 窄屏自动回落与 `9–16px`（`0.5px` 步进）字号微调。
- **外观、侧栏与风控策略**：支持 `原生中性 / 钴蓝仪盘` 双色板、三语言切换、`左侧边栏快捷入口`、直达 `上下文解锁 (Gate 3A/3B)`，并默认关闭高频后台轮询与直连 Google 接口。

<br />

---

<br />

## 核心能力

| 能力模块 | 核心亮点 |
| :--- | :--- |
| **原生 Sidecar + CDP 双模** | 免改盘直连本地 Language Server，即使 `2.33+`–`2.43+` 默认关闭 `DevToolsActivePort` 也能在 Aux Pane 完整使用；存在 CDP 时极速无阻塞热注入顶栏与输入栏状态条。 |
| **精准度量与防干扰** | 全链路 `computeSafeCacheHitPct` 杜绝假 `100%` 缓存命中、过滤 `< 0.45s` / `> 1500 tok/s` 速度尖峰、分屏与被动 WebSocket 按会话 ID 严格隔离，配置写入跨进程加锁持久化。 |
| **2.43+ 上下文解锁与模型** | 修复 ARM64 (`tbz`/`cbz` + `codesign`) 与 x86-64 (`jz`) Gate 3B 极性解锁，完整收录 **Gemini Helium** (`M556`–`M559`) 与共享配额池，支持无损备份还原。 |
| **视觉与交互体验** | `20×20` 像素风蓝晶金框沙漏图标、左侧边栏原色展示、实时深浅/高对比度主题同步、三层剪贴板复制兜底与简/繁/英三语面板。 |

<br />

---

<br />

## 快速安装

### 单行远程插件直装（推荐）

```bash
curl -fsSL https://raw.githubusercontent.com/xinghaix/antigravity-plugins/main/install.sh | bash -s -- antigravity-context-viewer
```

安装完成后重启 Antigravity（或在插件中心启用 `antigravity-context-viewer`），点击左侧侧边栏的像素风沙漏图标，或在对话中打开 `[Context Viewer](sidecar://antigravity-context-viewer/live-loader/)`。

> [!TIP]
> **macOS `ElectronAsarIntegrity` 签名保护提示**：  
> 官方签名版 macOS `Antigravity.app` 启用了 ASAR 完整性校验。请优先使用**原生 Sidecar 面板（免改盘）**，或运行 `node cli.js watch` / `node cli.js launch --restart` 免改盘热注入顶栏与输入栏状态条，完整保留 Apple 原生签名。

<details>
<summary><strong>源码安装、CLI 常用命令与 AI 智能体边界</strong></summary>

<br />

**从 Monorepo 源码安装（默认 `--link` 软链接）**

```bash
git clone https://github.com/xinghaix/antigravity-plugins.git
cd antigravity-plugins
node scripts/cli.mjs install antigravity-context-viewer
```

**插件目录内 CLI 管理命令**

```bash
node cli.js check              # 环境、签名与完整性预检
node cli.js watch              # 免改盘后台守护热注入（macOS 推荐）
node cli.js stop-watch         # 停止后台守护
node cli.js live --relaunch    # 单次 CDP 热挂载
node cli.js status             # 查看运行状态与当前会话上下文
node cli.js install            # 持久化写入 app.asar（受签名保护的 macOS 包默认拦截）
node cli.js restore            # 无损还原原始 app.asar
```

**AI 智能体操作规范**：请先阅读 [skills/context-viewer/SKILL.md](skills/context-viewer/SKILL.md)。零外部依赖，无需 `npm install`；严禁在对话内强杀宿主进程，也切勿直接对受签名保护的 macOS 官方包改盘。

</details>

<br />

---

<br />

## 开发与参考

```bash
npm test   # 运行上下文估算、配额池、账本隔离与持久化回归测试
```

<details>
<summary><strong>查看目录结构与 Windows 辅助程序安全说明</strong></summary>

<br />

```text
plugins/antigravity-context-viewer/
├── plugin.json                      # 插件清单（含官方 $schema）
├── assets/
│   ├── logo.svg                     # 20×20 像素风蓝晶金框沙漏图标
│   └── screenshots/                 # 压缩 WebP 中英双语工作台截图
├── sidecars/live-loader/            # Aux Pane & Left Sidebar 单壳工作台
├── src/renderer/ & meter-renderer.js # 渲染层源码与构建产物
├── meter-core.js / meter-collector.js # 核心估算、防假 100% 缓存与写锁持久化
├── meter-context-unlock.js / unlock/ # 跨平台 ARM64/x64 Gate 3A/3B 上下文解锁
├── meter-accounts.js / meter-enhance.js # 多账号隔离与可选系统增强（默认全关）
├── sidecar-live.js / live-host.js / local-api.js / asar-engine.js / cli.js
└── skills/context-viewer/SKILL.md
```

**Windows 窗口辅助程序透明度（`scripts/cli-window-helper.cs`）**：仓库不跟踪任何预编译 `.exe`；Windows 发布包由 CI 现场源码编译并附 SHA-256 校验，仅用于启动 CLI 时居中置前窗口。删除该 `.exe` 会自动无损降级为标准 `cmd.exe /d /k`。

</details>

<br />

---

<div align="center">
  <sub>基于 <a href="LICENSE">MIT License</a> 开源 · 上游原作者 <a href="https://github.com/elviscjn-cjn">ELVISCHEN</a> · 完整致谢见 <a href="CONTRIBUTORS.md">CONTRIBUTORS.md</a> 与 <a href="THIRD_PARTY_NOTICES.md">THIRD_PARTY_NOTICES.md</a></sub>
</div>
