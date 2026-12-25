<div align="center">

<br />

<img src="assets/logo.svg" width="60" height="60" alt="Mattpocock Skills Logo" />

<h1>Antigravity Mattpocock Skills</h1>

<p>
  <strong>简体中文</strong> · <a href="README.en.md">English</a>
</p>

<p>
  <a href="https://github.com/mattpocock/skills">mattpocock/skills</a> 的 <strong>Google Antigravity</strong> 原生编译版与双语 Studio 控制台。<br />
  39 项精选技能 · 4 个专用叶子子代理 · 2.43+ 多智能体波次编排 · 零外部 npm 依赖
</p>

<p>
  <img src="https://img.shields.io/badge/Version-v1.4.4-6d4ce0?style=flat-square" alt="v1.4.4" />
  &nbsp;
  <img src="https://img.shields.io/badge/Skills-39%20%C2%B7%204%20Subagents-3b82f6?style=flat-square" alt="39 Skills" />
  &nbsp;
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-64748b?style=flat-square" alt="License: MIT" /></a>
</p>

<p>
  <a href="#界面预览">界面预览</a> &nbsp;·&nbsp;
  <a href="#原生化改造亮点">原生改造</a> &nbsp;·&nbsp;
  <a href="#快速安装">快速安装</a> &nbsp;·&nbsp;
  <a href="#常用命令">开发命令</a>
</p>

</div>

<br />

## 界面预览

### 1. 技能编排台与源码对照预览 (`Skills`)

<p align="center">
  <img src="assets/screenshots/skills-studio-zh.webp" alt="Mattpocock Skills 技能编排与指令预览" width="860" />
</p>

- **2×2 分桶开关**：将 39 项技能划分为 `Engineering (20)`、`Productivity (7)`、`In-Progress (9)` 与 `Misc (3)`，一键切换「标准 27 / 精简主干 / 全量 39」预设或投递到项目。
- **原生对照预览**：按触发方式与 7 大二级场景组合筛选；展开技能即可查看绑定的**叶子子代理**与适配标记，同屏对比 **Antigravity 原生指令** 与 **上游原版 `SKILL.md`**。

<br />

### 2. 主干研发流程领航 (`Workflow`)

<p align="center">
  <img src="assets/screenshots/workflow-orchestration-zh.webp" alt="Mattpocock Skills 流程领航" width="860" />
</p>

- **Idea → Ship 八步主干**：完整串联 `Setup` → `Grill with Docs` → `Prototype` → `To-Spec` → `To-Tickets` → `Implement (TDD)` → `Code Review & PR` → `Retro`，随时查看上下文阶段边界建议。
- **快捷入口与编排蓝图**：内置 `Triage`、`Diagnosing-Bugs`、`Wayfinder` 非标入口，支持一键 `发送到对话` 或 `新会话执行`，下方附带 2.43+ `run_workflow` / Swarm / `schedule` 蓝图。

<br />

### 3. 项目工作台：`.scratch` 拓扑波次前沿看板 (`Workspace Hub`)

<p align="center">
  <img src="assets/screenshots/workspace-hub-zh.webp" alt="Mattpocock Skills 项目工作台前沿看板" width="860" />
</p>

- **自动并发波次与 2.43 编排**：自动解析 `.scratch/*/issues/*.md` 中的 `Blocked by` 依赖边与环路，划分 **`Wave 1 → Wave 2 → Wave 3`** 并发前沿；点击 **`⚡ 2.43 编排执行`** 直接生成带预算护栏的 `run_workflow` 脚本或 Swarm 方案。
- **领域文档、零复制清单与规则预算**：底部内置 `GLOSSARY.md` 编辑器与 ADR 侧栏直达；工作台上方同时提供 `.agents/skills.json` 零复制声明、`24 KB / 20K Tokens` 规则预算审计与 `ConversationService` 原生会话追踪。

<br />

---

<br />

## 原生化改造亮点

> 英文原版提示词精准留存，Sidecar 控制台提供完整中英双语导读与主题自适应。

| 改造维度 | 具体优化 |
| :--- | :--- |
| **零告警单层展平** | 将上游二级分桶编译展平为 `skills/<name>/SKILL.md`，剔除 Codex 专属 `openai.yaml`，根目录无 `AGENTS.md` 冲突，通过 `agy plugin validate --strict` 零告警校验。 |
| **原生跨技能指针** | 将所有 `Call the Skill tool` 编译为 Antigravity 原生相对路径 `read_file`（`../<skill>/SKILL.md`），开关技能时自动联动启用依赖。 |
| **4 个专用叶子子代理** | 内置 `mp-standards-reviewer`、`mp-spec-reviewer`、`mp-researcher`、`mp-explorer`，解决默认研究子代理无网受限问题并杜绝 `/code-review` 递归（同步上游 `6634aff`，移除 400 词审查上限）。 |
| **2.43+ 多智能体编排** | `implement-spec` 升级支持带 `with_budget`/`tokens_used` 成本护栏的 `run_workflow`、`Swarm Channels` 与指定 Gemini 模型子代理；`ea`（原 `chief-of-staff`）适配持续续跑 `automation`，`prototype`/`handoff` 集成会话派生（Fork）。 |
| **零复制清单与双入口** | 支持零复制写入 `.agents/skills.json` 与 `24 KB / 20K` 规则预算体检；配备像素风技能典籍图标、默认开启的左侧边栏入口、高对比度主题适配与三层剪贴板兜底。 |

<br />

---

<br />

## 快速安装

> 前置要求：**Google Antigravity**（桌面端或 IDE）与 **Node.js >= 20.0.0**。

### 单行远程直装（推荐）

```bash
curl -fsSL https://raw.githubusercontent.com/xinghaix/antigravity-plugins/main/install.sh | bash -s -- mattpocock-skills
```

安装完成后重启 Antigravity（或在插件中心启用 `mattpocock-skills`），点击左侧侧边栏的像素风技能典籍图标、打开 `[Mattpocock Skills](sidecar://mattpocock-skills/mp_studio/)`，或直接在对话中调用 `/ask-matt`、`/grill-with-docs`。

> [!TIP]
> **关于 `--link` 与 `--copy` 安装模式**：
> - **`--link`（默认）**：软链接跟随源码更新；需要给项目共享时可用面板内的 **「投递到项目」** 零复制写入 `.agents/skills.json`。
> - **`--copy`**：在控制台「同步与设置」一键切换，支持完全不改动仓库 Git 的全局无痕动态开关。

<details>
<summary><strong>源码安装与卸载方式</strong></summary>

<br />

```bash
git clone https://github.com/xinghaix/antigravity-plugins.git
cd antigravity-plugins

node scripts/cli.mjs install mattpocock-skills          # 默认 --link 软链接
# node scripts/cli.mjs install mattpocock-skills --copy # 独立复制模式
# node scripts/cli.mjs uninstall mattpocock-skills      # 卸载（或运行 ./uninstall.sh）
```

</details>

<br />

---

<br />

## 常用命令

```bash
npm run sync:upstream   # 从 GitHub 同步最新 mattpocock/skills 并重新编译适配
npm run check           # 语法、清单、死链与 agy plugin validate --strict 检查
npm test                # 运行自动化单元测试
```

<br />

---

<div align="center">
  <sub>基于 <a href="LICENSE">MIT License</a> 开源 · 上游技能源自 <a href="https://github.com/mattpocock/skills">mattpocock/skills</a>（Matt Pocock，详见 <a href="NOTICE">NOTICE</a>）</sub>
</div>
