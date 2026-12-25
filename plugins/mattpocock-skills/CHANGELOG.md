# Changelog

All notable changes to this project will be documented in this file.

## [1.4.4] - 2026-12-25

### Changed
- **Documentation & Bilingual Visual Showcase (`README.md`, `README.en.md`, `assets/screenshots/*.webp`)**: Rewrote bilingual docs with cleaner typography, embedded the pixel-art skill tome logo, replaced the legacy wireframe `preview.svg` with privacy-sanitized, compressed HiDPI WebP screenshots (Skills Studio, Workflow Spine & On-Ramps, and Workspace Hub `.scratch` DAG Frontier Board in both Chinese and English), and highlighted all Antigravity 2.43+ multi-agent features.

## [1.4.3] - 2026-12-25

### Changed
- **Pixel-Art Color Logo (`assets/logo.svg`)**: Redesigned `assets/logo.svg` as a crisp `20×20` transparent-background royal-violet & gold pixel-art skill tome featuring a luminous `>_` terminal rune, layered parchment pages, and golden sparkle (`shape-rendering="crispEdges"`), matching Antigravity's built-in Swarm pixel-art aesthetic across both the Plugins page and left sidebar on light and dark themes.

## [1.4.2] - 2026-12-25

### Fixed & Improved
- **Calibrated Native Sidebar Icon (`assets/logo.svg`)**: Resized the monochrome terminal-node icon to match Antigravity's native sidebar optical grid (`~80%` fill, `1.65–1.7` stroke) using pure neutral `#888888` for reliable visibility across light, dark, and custom Antigravity themes.
- **Native Theme & High-Contrast Parity (`sidecars/mp_studio/{styles.css,app.js}`)**: Replaced hardcoded dark `--elevated-bg` with dynamic `color-mix(in srgb, var(--card-bg) 93%, var(--fg) 7%)` for custom dark themes (Nord/Dracula/Catppuccin/Solarized), added `@media (prefers-contrast: more)` support, and expanded `applyHostThemeType` to recognize `hc-black` / `hc-light` high-contrast theme types.

## [1.4.1] - 2026-12-25

### Added & Changed
- **Left Sidebar Entrypoint & Toggle (`sidecar.json`, `main.mjs`, `studio_store.mjs`, `app.js`)**:
  - Declared native `SIDECAR_UI_ENTRYPOINT_SIDEBAR` (`/sidebar`) alongside `SIDECAR_UI_ENTRYPOINT_AUX_PANE` (`/`) so Antigravity 2.43+ displays Mattpocock Skills in the left sidebar Plugins section.
  - Added a default-ON **"在左侧侧边栏显示快捷入口 / Show in Left Sidebar"** toggle card (`#chk-mp-show-in-sidebar`, `GET`/`POST /api/sidebar-setting`) in Sync & Settings persisted to `~/.gemini/antigravity/antigravity-plugins-sidebar.json` (zero Git dirtying in `--link` mode) with live sync.
- **Native Light/Dark Adaptive Monochrome Logo (`assets/logo.svg`)**: Redesigned `assets/logo.svg` as a minimal borderless monochrome terminal-node icon adapting natively to light (`#1F2328`) and dark (`#E5E7EB` via `@media (prefers-color-scheme: dark)`) Antigravity themes.

## [1.4.0] - 2026-12-23

### Changed & Added
- **Synced Upstream `mattpocock/skills` (`v1.3.2` @ `6634aff`, +41 commits since `58af1d7`, 39 total skills, 27 promoted)**:
  - **Renamed `chief-of-staff` → `ea` (`#1612`)** and removed archived `misc/setup-pre-commit` & orphaned `teach/GLOSSARY-FORMAT.md` (`#1565`); updated `overrides/metadata.mjs` buckets, recipes, and `upstream_sync.mjs` runtime notes accordingly.
  - **`code-review` (`#1605`) & Leaf Subagents**: Dropped the artificial 400-word cap on subagent review reports in both `skills/code-review` and bundled `agents/mp-standards-reviewer.md` / `agents/mp-spec-reviewer.md`.
  - **`implement` & `implement-spec` (`#1546`, `#1548`, `#1556`, `#1608`)**: Fetch a ticket's originating spec alongside the ticket, review all commits made in the session, delegate all hands-on work including debugging, and rewrite the PR body before marking ready.
  - **`wayfinder` & `prototype` (`#1545`, `#1549`, `#1620`, `#1621`)**: Let `prototype` define prototype tickets, ensure research tickets always block a grilling ticket, require `Not yet specified` to be empty before finishing a map, and cut redundant branch summaries.
  - **`setup-matt-pocock-skills`, `domain-modeling`, `grilling`, `handoff`, `teach`, `wizard`, `improve-codebase-architecture`, `retro` (`#1504`, `#1539`, `#1540`, `#1547`, `#1550`–`#1554`, `#1603`, `#1604`, `#1616`, `#1629`)**: Added bounded-context `GLOSSARY-MAP` support, stopped asking questions while subagents explore, dated handoffs, added `glab mr note create` GitLab template, hardened `.env` wizard re-prompting, and tightened `teach` URL citation discipline.
- **Antigravity 2.38–2.43.0 Native Upgrades (`studio_store.mjs`, `upstream_sync.mjs`, `overrides/metadata.mjs`, `app.js`, `plugin.json`)**:
  - Added `with_budget(max_tokens=..., max_agents=..., max_seconds=...)` & `tokens_used()` cost-bounding guards to generated `run_workflow` scripts and orchestration blueprints (`implement-spec`, `loop-me`, `wayfinder`, `triage`, `diagnosing-bugs`, `software-factory`).
  - Added Antigravity 2.39+ **Conversation Forking** (`Fork in Current Folder` / `Fork in New Git Worktree`) guidance in `prototype`, `handoff`, `ask-matt`, and Workflow Phase Boundaries.
  - Added Antigravity 2.38+ **Continuing Automations** ("Same conversation each run") guidance to `ea`, 2.41.1+ customization budget accuracy (`~/` expansion in `skills.json`/`rules.json`, built-in skills excluded from 20K budget), 2.43.0 **Workspace Trust / Restricted Mode** awareness, specific Gemini model subagent scheduling (including **Gemini Helium**), and `"$schema": "https://antigravity.google/schemas/v1/plugin.json"` in `plugin.json`.

## [1.3.2] - 2026-12-04

### Changed
- **Synced Upstream `mattpocock/skills` (`v1.3.2` @ `58af1d7`, +4 commits since `fe3b143`)**:
  - **`setup-matt-pocock-skills` (`#1530`, `#1535`)**: Pointed GitLab repos at `pr` for merge requests and removed the brittle hardcoded list of config-reading skills.
  - **`code-review` (`#1532`)**: Added support for reviewing uncommitted local changes alongside commit/branch diffs.
  - **`implement-spec` (`#1537`)**: Updated close-out instructions to post the review reports directly as a PR comment.

## [1.3.1] - 2026-12-02

### Added & Changed
- **Synced Upstream `mattpocock/skills` (`v1.3.2` @ `fe3b143`, +16 commits since `abeeaf95`)**:
  - **`implement` (`#1478`)**: Reordered close-out flow to commit work to the current branch **before** running `code-review`, then commit any review fixes on top.
  - **`domain-modeling` (`#1485`, `#1507`)**: Updated `GLOSSARY-FORMAT.md` to bold cross-referenced glossary terms inside definitions to make term relationships explicit; updated `ADR-FORMAT.md` to remove the `Status` frontmatter bullet and add `When a decision changes` (write a new ADR referencing the dropped approach under `Considered Options` and delete the superseded ADR).
  - **`to-tickets` (`#1495`, `#1505`)**: Updated the issue template to `## Parent (optional)` requiring the parent issue title alongside its tracker reference, and omitting the section when there is no parent issue.
  - **`setup-matt-pocock-skills` (`#1508`)**: Updated the Wayfinder GitHub frontier query in `issue-tracker-github.md` to read open unblocked unassigned sub-issues directly via `gh api --paginate repos/{owner}/{repo}/issues/<map>/sub_issues`.
  - **`chief-of-staff` (`#1473`, `#1474`)**: Refocused the experimental skill around delegating work to fresh subagents and maintaining a dated historical wiki, with friction-only convention improvement offers while keeping Antigravity 2.36+ `schedule`/`automation`/`swarm` native runtime notes.
  - **New Experimental Skill `perfect-docs` (`#1510`, `#1511`)**: Compiled into `catalog/adapted/in-progress/perfect-docs/` (40 total catalog skills, 27 promoted enabled by default) with all 6 companion topic files (`examples.md`, `guides.md`, `learn.md`, `links.md`, `reference.md`, `style.md`), stripped Codex `agents/openai.yaml`, and added bilingual Studio metadata in `overrides/metadata.mjs`.

## [1.3.0] - 2026-11-30

### Fixed
- **Antigravity 2.36.0 Sidecar Theme Sync (`sidecars/mp_studio/app.js`, `styles.css`)**: Added explicit `theme-change` `postMessage` listener syncing `document.documentElement.dataset.theme` directly from `payload.themeType` (`dark` | `light`) with luminance fallback, and updated dark-theme `--accent` to honor host `var(--primary, #3b82f6)`.
- **Version Metadata Alignment**: Updated plugin manifests, sidecar UI copy, skill runtime notes, and documentation from `2.34+` / `2.35+` to `Antigravity 2.36+`.

### Added & Changed
- **Complete 2.36+ `ConversationService` Integration (`conversations_client.mjs`, `main.mjs`, `app.js`)**:
  - Added `deleteConversation()` (`POST /product.v1.ConversationService/DeleteConversation`, `/api/conversations/delete`), exported `CONVERSATION_MODEL_TIERS` (`flash_lite`, `flash`, `pro`), and aligned default `pageSize` to `20`.
  - Upgraded Studio Conversation Tracker & Orchestrate modal with a persistent model tier selector (`flash_lite` / `flash` / `pro`), `Include archived` filter & unarchive toggle, Star/Unstar, permanent Delete (with archive-first confirmation), and styled `RUN_STATE_CANCELLING` badge.
- **2.36+ `run_workflow` & Native `swarm` Orchestration Upgrades (`studio_store.mjs`, `overrides/metadata.mjs`, `upstream_sync.mjs`)**:
  - Upgraded generated `run_workflow` wave scripts with configurable `modelTier` / `reviewerModelTier` (`inherit` | `flash_lite` | `flash` | `pro`), stateful multi-turn two-axis reviewers (`standards_reviewer` + `spec_reviewer` with fix-and-reverify round and `del` cleanup), and `trajectory()` evidence-mining notes.
  - Added 8th orchestration blueprint (`diagnosing-bugs-trajectory`) using `await trajectory(tools=["run_command"], last=20)` + `model="flash_lite"` + `WaitMsBeforeAsync=10000`, and updated `chief-of-staff-cron` with 2.36+ persistent `automation` sidecar (`"builtin": "schedule"` + `CRON_TZ`).
  - Upgraded generated `swarm` briefs and `implement-spec` runtime notes with 2.36.0 Swarm Channels (`action:"channel"`, `@#channel` recommended automatically when >8 unfinished tickets or >=2 features), `fork:"coordinator"`, `tasks:[...]` sharding, `swarm{action:"model"}` quota recovery (never `kill`+re-`add`), `[done]`/`#seq` peer handoff discipline, `Screenshot: <abs path> | <caption <=10 words>` timeline flagging, 1–6 thread clamping in `plan.json`, and explicit no-`narrator` guidance with `swarm_pane`.
- **2.36+ Workspace Rules Budget & Manifest Inspector (`studio_store.mjs`, `app.js`)**:
  - Added `inspectWorkspaceRulesBudget()` walking upward to `.git` root to inspect `AGENTS.md`, `GEMINI.md`, and `.agents/rules/*.md` against Antigravity 2.36.0's `24,000`-byte per-file cap and `20,000`-token `defaultRulesBudget`, surfaced visually in Workspace Hub Repo Setup.
  - Extended `inspectSkillsManifests()` to also detect `.agents/plugins.json`, and added offline `recompileLocalCatalog()` (`node scripts/sync-upstream.mjs --local`) to recompile catalog & active skills cleanly without touching companion files.

## [1.2.0] - 2026-11-24

### Added & Changed
- **Antigravity 2.35.0 Hierarchical Manifests (`.agents/skills.json` & `.agents/rules.json`)**:
  - Added `inspectSkillsManifests()` in `sidecars/mp_studio/studio_store.mjs` walking upward from the workspace to `.git` root to inspect ancestor `.agents/skills.json` / `rules.json`, `inherits` chains, `include_only`, and `exclude` filters.
  - Added `saveWorkspaceSkillsJson()`, `POST /api/workspace/skills-json`, and zero-copy `"manifest"` delivery mode in `deliverToWorkspace()` & **Deliver to Repo** modal (with automatic `0600` config backup snapshots).
- **Antigravity 2.35.0 Native `ConversationService` Integration**:
  - Added `sidecars/mp_studio/conversations_client.mjs` (`http://$ANTIGRAVITY_LS_ADDRESS/product.v1.ConversationService/*` with `Connect-Protocol-Version: 1` & `x-antigravity-csrf-token`) plus `/api/conversations`, `/api/conversations/query`, `/api/conversations/create`, and `/api/conversations/update`.
  - Upgraded Studio **New Session** actions to dispatch tagged sessions (`tags: ["mp-studio"]`) via `CreateConversation` (falling back gracefully to `sidecar.agent.startConversation` or clipboard) and added a live **2.35+ Conversation Tracker** card in Workspace Hub with focus, pin, and archive controls.

## [1.1.0] - 2026-11-23

### Added & Changed
- **Synced Upstream `mattpocock/skills` (`v1.3.2` @ `abeeaf95`)**: Pulled upstream PR #1453/#1455 frontmatter hardening (`software-factory` quoted description) and added `validateFrontmatter` in `sidecars/mp_studio/upstream_sync.mjs`.
- **Antigravity 2.34.0 Multi-Agent Orchestration (`run_workflow` + `swarm` + `schedule`)**:
  - Added 7 `ORCHESTRATION_RECIPES` in `overrides/metadata.mjs` and upgraded compiler runtime notes for `implement-spec`, `code-review`, `wayfinder`, `codebase-design`, `triage`, `diagnosing-bugs`, `loop-me`, `chief-of-staff`, and `software-factory`.
  - Upgraded `parseScratchTickets` in `sidecars/mp_studio/studio_store.mjs` with topological `waves` calculation and dependency `cycles` detection, plus `workflows/*.md` inspection.
  - Added `buildOrchestrationPlan()` & `POST /api/orchestrate/plan` generating runnable `run_workflow` Python wave scripts, `swarm` `.system_generated/swarm/plan.json` prompts, and sparse-pointer per-ticket prompts.
- **MP Studio Live Host Integration**:
  - Subscribed to Antigravity 2.34+ `window.sidecar.getWorkspaceUris()` and `onWorkspaceChange` (`POST /api/state/query`).
  - Added one-click **Send to Chat** (`sidecar.agent.sendMessage`), **New Session** (`sidecar.agent.startConversation` + `sidecar.ui.toggleConversation`), **Aux Pane File Viewer** (`sidecar.ui.toggleAuxPane`) for tickets/specs/maps/GLOSSARY/ADRs, topological Wave lanes, an Orchestration Preview modal, and a Workflow **Orchestration Blueprints** grid.

## [1.0.0] - 2026-11-13

### Added
- Native Google Antigravity migration of `mattpocock/skills` (`v1.3.2`, 39 total skills across `engineering`, `productivity`, `in-progress`, and `misc`; 27 promoted skills + `mp-studio` active by default).
- Deterministic upstream compiler (`sidecars/mp_studio/upstream_sync.mjs`) flattening nested buckets, stripping `agents/openai.yaml`, rewriting `Skill tool` calls to relative `read_file` pointers, and adding Plan Mode / Generative UI / shared-workspace adaptations.
- Four dedicated leaf subagents under `agents/`: `mp-standards-reviewer`, `mp-spec-reviewer`, `mp-researcher`, and `mp-explorer`.
- Visual **Mattpocock Skills** Sidecar Aux Pane UI (`sidecar://mattpocock-skills/mp_studio/`) featuring:
  - 2×2 skill bucket cards, preset profiles, search (`/` / `Cmd+K`), invocation/status/scenario filters, and inline adapted vs upstream instruction preview.
  - Interactive **Workflow** spine navigator and Phase Boundaries cheat-sheet.
  - **Workspace Hub** with `.agents/skills/` delivery, visual Repo Setup wizard with `0600` backups, `.scratch` Frontier DAG Kanban, and `GLOSSARY.md` editor.
  - **Sync & Settings** tab for online upstream sync, `--link` / `--copy` mode switching, and snapshot restore.
- Cross-platform CLI (`scripts/cli.mjs`, `install.sh`, `install.bat`, `uninstall.sh`, `uninstall.bat`) defaulting to `--link` with full `--copy` support.
- CI, Release, and Upstream Sync GitHub Actions workflows plus strict validation (`npm run check`) and unit test suite (`npm test`).
