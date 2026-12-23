# Antigravity Mattpocock Skills

**简体中文** · [English](README.en.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![CI](https://github.com/xinghaix/antigravity-plugins/actions/workflows/ci.yml/badge.svg)](https://github.com/xinghaix/antigravity-plugins/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/xinghaix/antigravity-plugins)](https://github.com/xinghaix/antigravity-plugins/releases)

将 [mattpocock/skills](https://github.com/mattpocock/skills)（Matt Pocock 的工程与生产力技能集）**原生迁移**至 **Google Antigravity**（桌面端与 IDE），并配备挂在客户端右侧辅助面板（Aux Pane）的 **Mattpocock Skills** 可视化工作台。

- **指令保留英文，UI 全中文/双语导读**：给模型阅读的 `SKILL.md` 保留原版英文语义精度并完成 Antigravity 原生原语编译；右侧 Studio 面板提供中英双语切换、分桶开关、二级场景多选、源码对照预览与一键投递。
- **零外部 npm 依赖**：纯 Node.js >= 20 标准库 + `sidecar_sdk` 实现。
- **MIT 开源协议**：沿用上游 MIT 协议并在 [NOTICE](NOTICE) 保留 Matt Pocock 署名。

![Mattpocock Skills Preview](assets/preview.svg)

---

## 相比直接搬运，做了哪些 Antigravity 原生化改造？

1. **目录展平与清单对齐**：将上游二级分桶 `skills/<bucket>/<name>` 自动编译展平为 Antigravity 单层 `skills/<name>/SKILL.md`，剔除 Codex 专属 `agents/openai.yaml`，并保持插件根目录无 `AGENTS.md` 冲突（通过 `agy plugin validate --strict` 零告警）。
2. **消除 `Skill tool` 幻觉**：将所有 `Call the Skill tool with "..."` 编译替换为 Antigravity 原生的相对路径 `read_file` 指针（`../<skill>/SKILL.md`），并在 UI 开关切换时自动联动启用依赖技能。
3. **专用叶子子代理（防断网、防递归）**：新增 4 个受限原生子代理（`agents/mp-standards-reviewer.md`、`agents/mp-spec-reviewer.md`、`agents/mp-researcher.md`、`agents/mp-explorer.md`），修复内置 `research` 子代理无网只读问题，并从工具权限层面杜绝 `/code-review` 子代理递归重入。
4. **Antigravity 2.43+ 原生多智能体编排引擎（`run_workflow` + `swarm` + `schedule`/`automation`）**：
   - `implement-spec` 新增三模式调度：3 张以上票据推荐 `run_workflow`（Python 拓扑波次 + `with_budget`/`tokens_used` 成本与时长护栏 + `workspace="share"` + `inherit/flash_lite/flash/pro` 模型档位 + 有状态双轴复审 `del` 释放），跨智能体协作推荐原生 `swarm`（Channels `@#channel`、`fork`、`tasks` 分片、`swarm{action:"model"}` 配额切换、`[done]/#seq` 点对点交接、`Screenshot:` 时间线与 `.system_generated/swarm/plan.json` 实时看板，无需额外 `narrator`），1-2 票据沿用轻量 `invoke_subagent`（2.43+ 支持指定具体 Gemini 模型如 Helium/Neon/Carbon）。
   - `code-review`、`wayfinder`、`codebase-design`、`triage`、`diagnosing-bugs`（`await trajectory()` 线索挖掘）与 `loop-me` 适配 `run_workflow`；`ea`（原 `chief-of-staff`）与 `software-factory` 映射 Antigravity `schedule` / `automation`（`"builtin": "schedule"` + `CRON_TZ`，支持 2.38+ 同一对话持续续跑）与插件根目录 `hooks.json`；`prototype`/`handoff` 集成 2.39+ **会话派生（Conversation Forking / Git Worktree）**。
   - **Studio 在线编排与会话直连**：支持动态感知主题切换（`theme-change` `themeType`）与工作区切换（`sidecar.getWorkspaceUris()` / `onWorkspaceChange`），自动为 `.scratch` 票据计算拓扑波次与环检测并生成带 `with_budget`/`tokens_used` 护栏的 `run_workflow` Python 脚本 / `Swarm` 看板；同时集成完整 `ConversationService`（支持 `flash_lite`/`flash`/`pro` 创建、标星、置顶、归档/取消归档与永久删除）以及在 **Aux Pane 打开票据 / `spec.md` / `GLOSSARY.md` / ADR**。
5. **Antigravity 2.43+ 零复制层级声明清单与规则预算巡检（`.agents/skills.json` + 24KB/20K 规则预算）**：
   - 在项目工作台自动沿父目录至仓库根扫描 `.agents/skills.json` / `rules.json` / `plugins.json`（含 `inherits`、`include_only`、`exclude` 与 `~/` 展开），支持一键零复制生成 `.agents/skills.json`，并实时校验 `AGENTS.md` / `GEMINI.md` / `.agents/rules/*.md` 是否逼近或超出单文件 `24,000` 字节上限与汇总 `20,000` Tokens 预算（提示 2.43 工作区信任与 2.41.1 内置技能不计入自定义预算边界）。

---

## Sidecar 可视化控制台（`sidecar://mattpocock-skills/mp_studio/`）

1. **技能编排 (`Skills`)**：
   - **2x2 分桶卡片开关**：`Engineering (20)`、`Productivity (7)`、`In-Progress (9)`、`Misc (4)` 一键启停，支持「标准 27 / 精简主干 / 全量」预设包。
   - **多维筛选与内联预览**：按分桶、触发方式（用户命令 / 自动加载）、启用状态、7 大二级场景（采访与建模、架构与原型、规格与领航、TDD 与实施、审查与门禁、交接与自动化、教学与写作）筛选；点击「预览」同屏对比 **Antigravity 原生指令** 与 **上游原版** 及附属文档。
2. **流程领航 (`Workflow`)**：可视化 Idea → Ship 主干流、三大入口（`Triage` / `Diagnosing-Bugs` / `Wayfinder`）及上下文阶段边界速查。
3. **项目工作台 (`Workspace Hub`)**：
   - **一键投递到 `.agents/skills/`**：支持将全局已启用技能或单个技能复制/软链接到指定项目，团队克隆即可使用。
   - **可视化仓库初始化**：图形化替代 `/setup-matt-pocock-skills` 多轮对话，一键生成 `docs/agents/*.md`、写入 `AGENTS.md` 或 `.agents/rules/mattpocock-skills.md`（写入前自动创建快照备份，支持随时回滚）。
   - **`.scratch` 票据前沿看板**：自动解析 `.scratch/*/issues/*.md` 的 `Blocked by` 依赖边，分列展示 Ready Frontier / Blocked / Done。
4. **同步与设置 (`Sync & Settings`)**：在线检查并同步上游 `mattpocock/skills` 最新提交与版本、切换 `--link` / `--copy` 安装模式、恢复配置备份。

---

## 安装与使用

### 前置要求
- **Google Antigravity**（支持插件与 Sidecar Aux Pane）
- **Node.js >= 20.0.0**

### 单行远程直装（免克隆全仓）

```bash
curl -fsSL https://raw.githubusercontent.com/xinghaix/antigravity-plugins/main/install.sh | bash -s -- mattpocock-skills
```

### 从 Monorepo 源码安装（默认 `--link` 软链接模式）

```bash
git clone https://github.com/xinghaix/antigravity-plugins.git
cd antigravity-plugins

# 默认以 --link 软链接模式安装到 ~/.gemini/config/plugins/mattpocock-skills
node scripts/cli.mjs install mattpocock-skills
# 或复制模式：node scripts/cli.mjs install mattpocock-skills --copy
```

> **关于 `--link` 与 `--copy` 两种模式**：
> - **`--link`（默认）**：适合跟随源码/上游同步，直接软链接仓库到 `~/.gemini/config/plugins/mattpocock-skills`。在 UI 中切换全局技能开关会实时同步到仓库 `skills/` 目录；如不想改动仓库工作区，可通过 UI 的 **「投递到项目」** 功能按需投递到具体项目的 `.agents/skills/`。
> - **`--copy`**：使用 `node scripts/cli.mjs install --copy`（或在 UI「同步与设置」一键切换），将插件独立复制到 `~/.gemini/config/plugins/mattpocock-skills`，支持完全不污染仓库 Git 的**全局无痕动态技能开关**。

安装完成后，在 Antigravity 插件中心确认启用 `mattpocock-skills`（或重启客户端），即可在对话中通过 `[Mattpocock Skills](sidecar://mattpocock-skills/mp_studio/)` 打开面板，或直接使用 `/ask-matt`、`/grill-with-docs` 等技能。

### 卸载
```bash
./uninstall.sh   # 或 node scripts/cli.mjs uninstall
```

---

## 常用开发命令

```bash
# 从 GitHub 同步最新 mattpocock/skills 并重新编译适配
npm run sync:upstream

# 语法、清单、死链与 agy plugin validate --strict 检查
npm run check

# 运行自动化测试
npm test

# 构建 Release 压缩包 (dist/release/)
npm run pack:release
```

---

## 致谢与协议

- 上游技能来源：[mattpocock/skills](https://github.com/mattpocock/skills)（MIT License，作者 Matt Pocock）。
- 本项目基于 [MIT License](LICENSE) 开源。
