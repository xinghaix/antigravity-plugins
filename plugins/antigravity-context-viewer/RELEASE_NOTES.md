## v0.9.20

全面刷新中英双语说明文档、图标展示与压缩 WebP 实景截图，并清理 11 张过期旧版 PNG 截图以显著缩减发布包体积：

- **统一单壳 5 视图双语实景截图（`assets/screenshots/*.webp`）**：
  - 采集并压缩总览（`Overview`）、额度池（`Quota`）、Token 热力图用量（`Usage`）与状态条定制设置（`Settings`）四大核心视图的中英双语高清脱敏截图（共 8 张，47–83 KB/张，零私人信息）；
  - 移除 11 张过期的 v2.7 时期旧版 PNG/JPG（减少约 1.59 MB 历史冗余图片体积）。
- **优雅排版双语文档（`README.md`、`README.en.md`）**：
  - 居中呈现像素风 Token 沙漏图标，精炼 4 大视图导读、核心能力对照表、macOS `ElectronAsarIntegrity` 免改盘提示与折叠式进阶参考。

---

## v0.9.19

全系插件升级为与 Antigravity 内置 Swarm 同风格的彩色像素风图标，并恢复左侧侧边栏原生彩色图标展示：

- **像素风蓝晶金框配额沙漏图标（`assets/logo.svg`）**：
  - 将 `assets/logo.svg` 重绘为 `20×20` 透明底 `shape-rendering="crispEdges"` 彩色像素风 **Token Hourglass（蓝晶金框配额沙漏）**，在深浅主题下兼具 Token 流速与 5h/7d 配额重置周期双意象，在插件列表页（44px）与左侧边栏（16px）均清晰醒目。
- **侧边栏原色直出（`src/renderer/main.js`、`meter-renderer.js`、`lsb-v5`）**：
  - 升级左侧边栏注入样式版本至 `lsb-v5`，移除此前针对三款插件侧边栏 `<img>` 的 `filter: brightness(var(--ag-sidebar-icon-brightness))` 单色亮度覆盖，并自动清理旧版残留 CSS 变量，确保插件页与左侧边栏统一展示原生彩色像素图标。

---

## v0.9.18

统一上下文与模型额度进度条语义及配色体系，并全面适配 Antigravity 2.43+ 原生主题与高对比度模式：

- **统一进度条显示语义（`已使用` / `剩余`，默认 `已使用`）**（`meter-collector.js`、`sidecars/live-loader/{ui-server.js,app.js}`、`src/renderer/{main.js,styles.css,context-settings-ui.js,template.html,i18n.js}`）：
  - 在原生设置页、Sidecar 设置页与悬浮窗设置页新增单一全局分段开关 `progressBarSemantics`，统一驱动输入栏状态条、顶栏入口、额度看板 20 格分段条/迷你圆环/紧凑池条、时间刻点、模型列表芯片与账号共享池摘要；
  - **语义联动配色**（`csb-inline-v8`）：`已使用` 模式下上下文与 `5h`/`7d` 额度统一采用中性负载色系（常态中性灰白 → 琥珀预警 → 红色危急），消除“低已用亮绿弧像快没电”的视觉反直觉；`剩余` 模式下同步切换为健康绿 → 琥珀 → 红电量色系；
  - 悬停微卡显式展示双口径百分比（如 `已用 30% · 余 70%`），且已用模式下存在非零余量时严格封顶 `99.9%` 防假 `100%`。
- **侧栏插件图标比例与原生亮度实时校准 + Sidecar 主题/高对比度修复**（`assets/logo.svg`、`src/renderer/{main.js,colors.js}`、`sidecars/live-loader/{styles.css,app.js}`）：
  - 将 `assets/logo.svg` 重绘为与原生 `自动化`/`插件` 图标比例与线宽一致的纯中性 `#888888` 线性图标，并通过实时采样原生侧栏图标亮度（`--ag-sidebar-icon-brightness`，`lsb-v4`）与监听 `data-agy-theme` 动态对齐任意深浅/自定义/高对比度主题；
  - 修复 Sidecar `styles.css` 中 `--border: var(--border, ...)` 自引用循环（改名 `--border-col`），完整继承宿主 `--border`/`--card-border`/`--primary`/`--link`/`--success`/`--warning`/`--error`，并支持 `hc-black`/`hc-light` 与 `prefers-contrast: more`。

---

## v0.9.17

鉴于最新版 **Antigravity** 客户端已原生支持中文界面，本版本全面精简并移除插件内置的客户端界面汉化相关代码、词典资源、注入逻辑与设置项（同步保留插件自身面板的简/繁/英三语言切换与「自动生成简体中文会话标题」提示词补丁）：

- **彻底移除客户端汉化词典与运行时引擎**（删除 `i18n/{zh-CN.json,i18n-runtime.js}`、`src/i18n/*`、`meter-i18n-upstream.test.js`，约减少 ~1.9 MB 冗余体积）；
- **移除客户端汉化 ASAR/CDP 注入与后台路由**（`install.js`、`modular-installer.js`、`sidecar-live.js`、`live-host.js`、`meter-main.js`、`modules-config.js`、`host-recovery.js`、`cli.js`、`meter-collector.js`、`scripts/package-release.js`、`sidecars/live-loader/ui-server.js`）：
  - 移除 `generateChinesePreloadCode`、`getChineseLiveScript`、`/sidecar-chinese-toggle`、`context-meter:get-chinese-config-sync`、`chinese:enable` / `chinese:disable`、`--lang` / `--brand` 与 `sidecarChinese` / `modules.chinese`；
  - 保留对历史版本遗留 `modules.json` 中 `modules.chinese` 字段的无报错兼容忽略，以及 `cleanPreloadSource` / `install.js` / `restore.js` 对旧版 ASAR 遗留汉化块与 `dist/i18n` 的自动原位清洗；
- **精简设置页与 Sidecar UI**（`src/renderer/{context-settings-ui.js,template.html,main.js,i18n.js,styles.css}`、`sidecars/live-loader/app.js`）：
  - 移除「Antigravity 客户端界面语言」「左上角品牌文字显示」「启用客户端界面汉化」及推荐配置中的「客户端简体中文界面」勾选；
  - 将「插件面板语言（简/繁/英）」整合至原生设置页「外观、停靠位置与顶栏偏好」分组，未显式设置时自动跟随宿主原生 `html[lang]`；
- **同步清理相关文档与第三方声明**（`THIRD_PARTY_NOTICES.md`、`README.md`、`README.en.md`、`skills/context-viewer/SKILL.md`、`plugin.json`、`package.json`）；
- **输入栏状态条严格靠右与抗重排修复**（`src/renderer/main.js`、`src/renderer/styles.css`）：修复 `.agy-composer-footer` 在 React 重排或宽泛选择器匹配下导致 `#composer-status-bar` 漂移至左侧、挤占官方 `+ / 模型选择` 按钮的问题，新增兄弟顺序校验与 `margin: 0 4px 0 auto !important` 右对齐约束（`csb-inline-v7`）；
- **原生设置侧边栏 `Context Meter` 菜单项 1:1 视觉对齐**（`src/renderer/host-settings.js`）：按宿主版本自适应渲染与原生 Google Symbols 光学尺寸一致的 `16×16` 线性仪表盘图标，补齐原生 Tailwind 悬停/激活类与 `aria-current="page"`，并采样原生图标与文本双色；
- **左侧侧边栏原生入口、跨插件共享开关与黑白主题自适应图标**（`sidecars/live-loader/*`、`meter-collector.js`、`live-host.js`、`meter-main.js`、`src/renderer/{main.js,colors.js,context-settings-ui.js,template.html,i18n.js}`、`assets/logo.svg`）：声明 `SIDECAR_UI_ENTRYPOINT_SIDEBAR`（`/sidebar`），在三端设置页新增默认开启的「左侧侧边栏入口」开关并与原生「在边栏中显示」菜单协同防幽灵复活，同时将 `assets/logo.svg` 重绘为适配深浅主题的无底框单色线性图标并支持宿主应用内反色兜底。

---

## v0.9.16

全面适配 **Antigravity 2.39.0–2.43.0** 客户端更新（同时保留本仓 `v0.9.12–v0.9.15` 精简统一单壳 UI、原生中性/钴蓝主题与输入栏状态条架构）：

- **修复 Antigravity 2.41.1–2.43.0 ARM64 / x86-64 上下文解锁 (`Gate 3B`) 检测与写入**（`meter-context-unlock.js`）：
  - 适配 Antigravity 2.41.1+ 反转后的 Gate 3B 分支极性：ARM64 支持 `tbz`/`cbz` 识别并改写为等长无条件跳转 `b`（同步保留 `tbnz`/`cbnz` → `NOP`），x86-64 支持 `jz` (`0x74`/`0x0f 0x84`) 改写为等长 `jmp` (`0xeb`/`0xe9+0x90`)，并新增 `config.applyCheckpointExperimentOverride` (`FUNC_EXP_OVERRIDE_V2`) 符号回退；
  - 实测在 macOS Apple Silicon Antigravity `v2.43.0` `language_server` 上完整检出 `Gate 3A` 与 `Gate 3B (arm64-tbz)`。
- **新增 Gemini Helium 全四档模型识别与共享配额池映射**（`meter-core.js`、`src/renderer/main.js`）：
  - 完整收录 `m556`/`m557`/`m558`/`m559` 及 `gemini-helium-{high,medium,low,xhigh}` 显示名、`gemini-helium` 模型族与 `shared_gemini_main` 共享配额池归组，避免展示原始占位符 ID。
- **升级客户端汉化词典至 `Antigravity-Chinese-Localization v2.43.0` 与 `i18n-runtime v3.6.0`**（`i18n/{zh-CN.json,i18n-runtime.js}`、`src/i18n/*`）：
  - 合入上游 `v2.43.0` 全部词条（共 8,844 条，覆盖新版分组设置、Models/Usage 拆分、工作区信任/受限模式、会话派生、自定义主题、增强文件预览、隐藏姓名邮箱等），同时保留 ContextMeter 专属术语与 6ms 分帧让出；
  - 新增小写源码路径段保护表（防止 `apps`/`docs`/`src`/`plugins` 等文件树目录被误译）、5 小时滚动配额与工作区信任弹窗动态翻译规则、`Gemini Helium` 模型名保护，以及活跃输入区（`contenteditable`/`INPUT`/`TEXTAREA`）MutationObserver 防干扰守卫。
- **Antigravity 2.42–2.43.0 宿主设置与输入栏浮层兼容**（`src/renderer/{host-settings.js,main.js}`、`meter-accounts.js`、`meter-next-prompt.js`、`live-host.js`、`sidecars/live-loader/*`）：
  - `host-settings.js` 扩展识别 2.42/2.43 分组设置新导航项（`Usage` / `Permissions` / `Voice` / `Preferences` / `System` 及其双语标签）；
  - 输入栏内联宽度测算显式忽略 2.42/2.43 `[data-mention-menu]` 与 `model-selector-panel` 弹出层；
  - 动态客户端 User-Agent 与版本探测兜底同步升级至 `2.43.0`，并在 `plugin.json` 中补齐官方 `$schema`。

---

## v0.9.15

补齐上下文解锁设置全入口直达，并全面修复多账号切号无凭据静默无响应、弹窗遮挡与 Sidecar / `live-host` 切号及 OAuth 链路问题：

- **上下文解锁 (`Gate 3A/3B`) 全入口补齐与路由统一**（`src/renderer/{template.html,main.js,styles.css,i18n.js,context-settings-ui.js,host-settings.js}`、`sidecars/live-loader/app.js`）：
  - 在 **Sidecar 设置页** 新增「上下文窗口解锁 (Gate 3A/3B)」状态与 `配置预算与解锁 ›` 按钮（`#btn-sc-open-unlock`）；
  - 在 **宿主原生设置 (`Context Meter`)** 顶栏与增强分组新增 `上下文解锁` / `打开预算与解锁`（`#ag-hs-btn-open-unlock`、`#ag-ns-btn-open-unlock`）与实时解锁状态徽标；
  - 在 **浮层设置页** 补齐 `预算与解锁` 导航与卡片入口，修复 `showV1Tab('settings')` 误调用不存在的 `openQuickSettings()` 缺陷；
  - 在 **顶栏快捷菜单** 新增 `模型预算与解锁`（`#overflow-models-btn`），并将总览 `#btn-goto-model-settings` 统一接入 `showV1Tab('context', { subTab: 'budget' })` 与 Sidecar 外层标签同步。
- **多账号切换点击反馈、子导航与后端链路修复**（`src/renderer/{main.js,styles.css,template.html,i18n.js}`、`sidecars/live-loader/app.js`、`meter-accounts.js`）：
  - 账号卡片显式标出自动检测但未保存 `refresh_token` 的 `未导入凭据` 状态；补全 `.switch-pill-btn:disabled` 样式，并对无凭据/失效账号改用弱化态 `aria-disabled="true"`，点击「切号」立即给出可操作的补录/重授提示，彻底告别静默无响应；
  - 在 `额度` 视图新增 `额度池 | 账号切换` 2 段子导航（`#v1-quota-subbar-panel` / `#v1-quota-subbar-accounts`），修复从预算页跳入账号页残留上下文 3 段子栏与标签错位问题，并支持从 Sidecar 设置页一键直达账号切换（`#btn-sc-open-accounts`）；
  - 从宿主原生设置页点击 `账号与共享池` / `上下文解锁` / `模型额度` / `Token 用量` 时自动收起前置宿主设置弹窗，避免打开的面板被遮挡；
  - 修复 Sidecar `__AGContextMeterSidecarLiveFetch` 将 HTTP 200 业务级 `{ ok: false }` 误抛异常的问题，并保留 Sidecar 嵌入态下跳转自动切号规则页的视图；
  - 修复非 Electron 环境（`live-host` / Sidecar）调用 `startOAuthLogin()` 无法拉起系统浏览器的问题（自动回落 `open` / `cmd.exe` / `xdg-open`），并在 `importFromCurrentClient()` 兼容读取 `antigravity-cli` / `jetski` 本地凭据文件。

---

## v0.9.14

统一全链路缓存命中率防进位与高命中精度规则（消除存在未缓存输入时的“假 `100%`”），并纳入输入栏内联宽度测算防弹窗干扰修复：

- **全链路统一缓存命中率计算与防假 `100%` 封顶**（`meter-core.js`、`meter-collector.js`、`meter-cli-monitor.js`、`meter-cli-ui.js`、`src/renderer/{main.js,audit-widgets.js,cross-session-insights.js}`）：
  - 在 `meter-core.js` 新增并导出 `computeSafeCacheHitPct(cacheRead, totalInput, options)`：只要存在未缓存新增输入（`0 < cacheRead < totalInput`），命中率严格封顶 `99.9%`，绝不四舍五入进位成 `100%`；仅当真正 `uncachedInput === 0 && cacheRead > 0` 时显示 `100%`；
  - 回复尾部统计（Turn Footer）、输入栏状态条与 5 行卡片统一采用 `compact` 口径：`>= 99%` 保留 1 位小数（如 `99.7%` / `99.6%` / `99.9%`），与「实时请求」表格完全对齐，消除同一请求尾注写 `100%` 而表里写 `99.7%` 的割裂；
  - 实时请求表 `formatReqCacheHit` 直接基于原始 token 字段计算（兼容 `cacheCreationInputTokens` / `inputIncludesCache`），即使历史账本缓存残留 `cacheReadPct: 100` 也能正确防假 `100%`；同步覆盖溢出菜单、审计组件、跨会话洞察与 CLI 监控/看板。
- **输入栏内联宽度测算忽略脱离文档流弹窗**（`src/renderer/main.js`）：
  - 在测量 `.agy-composer-footer` 可用间隙时跳过 `position: fixed / absolute` 弹窗与悬浮层，避免打开下拉菜单或弹框时误判窄屏导致状态条跳动下沉。

---

## v0.9.13

全面统一全部桌面浮层、Aux 侧边栏、溢出菜单与内页视觉交互，消除全部标题栏与内页 Emoji、嵌套卡片边框和实时请求表右缘裁切：

- **全弹框与侧边栏 100% 统一 `44px` 线性 SVG 头栏与实时 5 视图导航**（`src/renderer/{template.html,colors.js,main.js,styles.css,i18n.js}`、`sidecars/live-loader/{index.html,app.js,styles.css}`）：
  - 彻底移除顶栏速度图标、溢出菜单（7 项）、三大浮层标题栏、主题按钮（`🌓/☀️/🌙`）、刷新/关闭/配置/保活标题中的所有 Emoji 与粗糙字符，全部替换为 `1.5px–1.65px` 线性 SVG；
  - 浮层三大面板（`#panel` / `#panel-tokens` / `#panel-quota`）统一为等高 `44px` 精简头栏（线性仪盘图标 + 中性标题 + 配色切换 / 主题切换 / 右侧辅助栏打开 / 关闭），隐藏原冗余头栏按钮；
  - 浮层 5 视图导航栏同步展示实时上下文占比与额度余量，并与 Aux 侧边栏保持一致的 5 项单行节奏与一键配色切换；
  - `速度对比` 视图顶部新增 `#v1-speed-subbar` 统一分段导航，可与 `Token 统计 / 按模型 / API 参考金额 / 实时请求` 无缝互切。
- **内页深度细线化与实时请求表右缘裁切修复**（`src/renderer/{styles.css,main.js}`）：
  - 将 `实时请求`、`账本范围`、`Token 统计卡片`、`额度三时间列`、`总览 KPI 指标带` 与全部筛选条统一为无嵌套细线分层与连体分段控件；
  - 实时请求宽窗浮层加宽至 `1100px`、增加 `scrollbar-gutter: stable` 与末列安全右边距，13 列（含最右侧 `状态 · 成功`）零裁切完整展示；
  - 修复总览模型预算长文本胶囊溢出问题，超宽时优雅省略。

---

## v0.9.12

全链路交互与视觉单壳重构，消除 Aux 侧边栏双层头栏与嵌套卡片噪音，并提供贴合宿主的原生中性默认配色 + 可选钴蓝主题：

- **Aux 侧边栏单壳化与零双层头栏**（`sidecars/live-loader/{index.html,styles.css,app.js,ui-server.js}`）：
  - 收敛为单一 `44px` 会话头栏（无边框会话下拉 + 热注入/刷新图标）、历史会话隔离返回条与 5 项单行主导航（`总览` / `上下文` / `额度` / `用量` / `设置`）；
  - Sidecar 嵌入态自动隐藏渲染器内层重复标题栏与旧页签，修复首帧外层主题同步与跨窗视图路由映射；
  - 将配色、深浅外观、多语言、25s 自动同步、顶栏/输入栏可视化编辑器、风控开关与环境诊断统一收口至「设置」页。
- **渲染层统一 5 视图导航、渐进披露与统一速览卡**（`src/renderer/{template.html,main.js,styles.css,i18n.js}`）：
  - 为浮层与独立页下的 `#panel` / `#panel-tokens` / `#panel-quota` 统一接入 5 视图导航条 (`showV1Tab`)，并在 `用量` 视图内补齐 `速度对比` 快捷入口；
  - 默认以 `1px` 细线分层替代 12 列 Bento 拖拽边框：`总览` 聚焦核心水位、双轨结构、耗时速度与脉冲趋势，`上下文` 通过 3 段子导航切换 `构成解剖 / 审计轨迹 / 预算与解锁`（保留「编排布局」按需开关）；
  - 统一顶栏与输入栏悬停速览卡视觉骨架；同步合入隐藏顶栏模式 `#badge-dock-wake` 原生等尺寸圆角 SVG 唤醒图标与点击/悬停交互闭环。
- **原生中性（默认）+ 钴蓝仪盘（可选）配色持久化**（`meter-collector.js`、`src/renderer/{colors.js,context-settings-ui.js}`）：
  - 默认纯中性炭黑 `#141415 / #181818` 与纯白 `#F6F6F7 / #FFFFFF` 背景，配高区分度四色构成条（天青 / 紫罗兰 / 琥珀 / 翠绿）、天青脉冲图与原生紫罗兰热力图；
  - 新增 `uiPalette` (`native` / `cobalt`) 全链路持久化并在 Sidecar、Shadow DOM 与宿主原生设置页实时联动。

---

## v0.9.11

全面封堵跨会话串数据隐患，并让底栏各入口默认聚焦当前会话（支持一键手动切回全局视图）：

- **封堵 3 处跨会话数据隔离隐患**（`src/renderer/main.js`）：
  - **WebSocket 被动消息严格校验会话 ID**：移除 `handlePassiveHostWsMessage` 的 `|| state.route` 兜底，无显式 `conversationId / cascadeId` 或来自其他会话的消息一律丢弃；
  - **分屏 / 多窗格 DOM 严格隔离**：新增 `resolveActiveSessionDomRoot()`，输入栏状态条挂载、轮数检测（`detectedDomTurns`）与停止按钮状态检测全部限定在当前聚焦会话窗格 `findNativePane(state.route)` 内，切换分屏焦点时状态条自动迁移；
  - **切会话完整重置与 `routeId` 守卫**：切会话补齐清理 `sessionStats` / `tokenUsage` / `allTurns` 及 DOM 缓存，所有 `state.liveSpeed` 与 `collectSessionCallsForSpeed` 读取均校验 `routeId / cascadeId === state.route`。
- **实时请求与速度对比默认展示「当前会话」，支持一键切换「全部会话」**（`src/renderer/{template.html,main.js,i18n.js}`）：
  - 「实时请求」（底栏运行状态、用量与缓存及菜单点开）与「速度对比」（底栏速度及菜单点开）工具栏均新增 **`当前会话 | 全部会话`** 切换胶囊；
  - 点开默认锁定 `当前会话`（严格过滤 `cascadeId === state.route`），想看全历史数据时随时手动切至 `全部会话`。

---

## v0.9.10

输入栏状态条排版与官方工具栏 1:1 视觉对齐，并新增 `0.5px` 精细字号自定义能力：

- **输入栏状态条默认样式与官方工具栏 1:1 对齐**（`src/renderer/main.js`、`src/renderer/styles.css`）：
  - 默认字号从 `10px` 提升至 **`12px`**（行高 `16px`、胶囊高 `26px`、圆角 `6px`、SVG 图标 `14×14px`），与 Antigravity 原生输入栏按钮（模型选择 / 权限模式）大小完全一致。
- **支持 `0.5px` 精度字号调节与等比缩放**（`meter-collector.js`、`src/renderer/{main.js,template.html,context-settings-ui.js,styles.css,i18n.js}`、`sidecars/live-loader/{ui-server.js,app.js,styles.css}`）：
  - 在浮层设置、原生设置页与 Sidecar 诊断设置中均新增「输入栏字体大小」`− [ 12 ] px +` 步进输入框，支持 `9px – 16px` 区间内按 **`0.5px`** 精度微调或直接输入；
  - 通过 `--ag-csb-font-size` / `--ag-csb-line-height` / `--ag-csb-pill-h` / `--ag-csb-icon-size` / `--ag-csb-dot-size` / `--ag-csb-badge-font-size` 联动等比缩放文字、图标与圆环，零闪烁即时生效并跨重启写锁持久化（`CSB_HOST_STYLE_REV = 'csb-inline-v6'`）。

---

## v0.9.9

聚焦细节打磨、信息准确性与视觉对齐的里程碑版本：

- **底栏悬停缩略卡自适应宽度与最大宽度上限**（`src/renderer/styles.css`、`src/renderer/main.js`）：
  - 将全部底栏悬停浮卡（`.ag-mini-float-card` 与 `.token-five-line-card`）由固定 `228px` 升级为 `width: max-content; min-width: 220px; max-width: min(380px, calc(100vw - 16px))`，左侧标签 `white-space: nowrap` 永不断词换行，并基于真实 `offsetWidth` 居中定位与辅助栏右边界夹紧；
  - 额度浮卡「其余模型池」优先读取人类可读 `p.title`（如 `Claude and GPT models`），不再暴露 `shared_3p_pool` 内部键。
- **底栏速度浮卡「首字延迟 / 本轮耗时 / 输出速度」取数修复**（`src/renderer/main.js`）：
  - 抽离统一的 `resolveComposerDisplaySpeed()`，消除浮卡端到端均速与底栏流式流速不一致的问题；
  - 对齐 `lastSpeedEval.ttftFormatted` / `latest.speed.ttft` / `scan.turnTiming.wallDurationSec` / `sessionCalls` 字段映射，彻底修复「首字延迟」与「本轮耗时」长期显示 `—` 的问题。
- **顶栏、输入栏与预览条间距全面统一**（`src/renderer/styles.css`、`src/renderer/main.js`、`src/renderer/context-settings-ui.js`）：
  - 顶栏全部 5 个区块统一对称 `padding: 0 6px; gap: 4px;`（紧凑态 `0 4px / 3px`），移除 `.badge-pct-val` / `.quota-badge-val` 多余左内边距、`.speed-icon` 固定宽度与 `#badge-tokens` / `#badge-speed` 冗余 `min-width`，相邻区块间距严格一致（`16px`）；
  - 输入栏状态条移除 `.csb-svg-icon` / `.csb-ring-morph-wrap` 叠加 `margin-right`，5 个区块图文间距统一为 `4px`、区块间距统一为 `12px`，同步升级 `CSB_HOST_STYLE_REV = 'csb-inline-v5'` 支持免重启热更新；
  - 清除设置预览条 `.ag-be-q-pair` 尾部多余 `margin-right`。

---

## v0.9.3-7

保持本仓简洁统一的 `v0.9.3-6` 界面（拒绝上游 `v0.9.4+` 碎片化多入口侵入），精准合入 **Antigravity `2.38.0` 适配与 4 项高价值底层升级**：

- **内置客户端汉化词典升级至 `Antigravity-Chinese-Localization v2.38.0`**（`i18n/zh-CN.json`、`src/i18n/zh-CN.json`、`i18n/i18n-runtime.js`、`THIRD_PARTY_NOTICES.md`）：
  - Antigravity 界面汉化基于 Antigravity-Chinese-Localization，感谢 aabbWei 与 antigravity-cn-community 贡献者；
  - 合入 `v2.38.0` 新增词条（共 7,523 条精准词典 + 487 条动态正则规则，支持 `flags` 忽略大小写匹配），完整保留本仓专用译法、`6ms` `rAF` 分片与 Issue #58/#118 物理隔离。
- **动态 Antigravity 客户端版本 User-Agent**（`meter-accounts.js`、`meter-next-prompt.js`、`live-host.js`）：
  - 新增 `resolveAntigravityClientVersion()` 与 `buildAntigravityCloudCodeUserAgent()`，按环境变量 → Electron `app.getVersion()` → macOS `Info.plist` / `product.json` / `package.json` / `app.asar` → `language_server --override_ide_version` 顺序动态读取本机版本（兜底升级为 `2.38.0`），移除硬编码 `antigravity/2.36.0`。
- **防风控配额策略与低频可选轮询**（`meter-accounts.js`、`meter-collector.js`、`src/renderer/{main.js,context-settings-ui.js,template.html,i18n.js}`、`sidecars/live-loader/{ui-server.js,app.js}`）：
  - **默认关闭插件直连 Google 接口**（`directBackupAccountQuotaQueryEnabled: false`），日常配额仅复用本机宿主快照，拦截未授权的 OAuth / CloudCode 直接外发请求；
  - **默认关闭后台 60s 定时轮询**（`autoQuotaRefreshEnabled: false`），在三端设置页提供低频可选轮询开关与 `15 / 30 / 60 分钟` 间隔选择（默认 `30 分钟`），手动点击刷新与面板按需打开仍即时可用。
- **短耗时异常高 `tok/s` 尖峰过滤**（`meter-core.js`、`src/renderer/main.js`）：
  - 引入 Issue #166 统一速度保护：`streamingSec < 0.45s` 时自动降级为端到端速度，任何 `> 1500 tok/s` 异常尖峰在顶栏、输入栏状态条、请求列表与历史速度样本统计中自动过滤。
- **顶栏与输入栏状态条区块可视化自定义与弹层层级修复**（`src/renderer/{context-settings-ui.js,main.js,template.html,styles.css,i18n.js}`、`meter-collector.js`、`sidecars/live-loader/*`）：
  - 为**顶栏指标条**（模型额度 / 上下文占比 / 生成速度 / 累计用量 / CLI 入口）与**输入栏状态条**（运行状态 / 轮步与速度 / 用量与缓存 / 上下文占比 / 模型额度）的全部区块新增**独立显隐开关与自由拖拽/箭头排序**；
  - 在原生设置页（`Context Meter`）、浮层设置（`⚙`）与 Sidecar 侧边栏设置中提供**示例可视化实时预览条**（所见即所得，点击预览胶囊或开关即时切换、按住拖拽手柄或点按 `↑/↓` 排序、一键恢复默认），并支持跨重启写锁持久化与 `showCliButton` 双向同步；
  - 将 `#ag-context-meter` 层级从 `z-index: 20` 提升至 `45`，解决插件弹层被 Antigravity 原生「概览」浮层（`z-30`）遮挡的问题。

---

## v0.9.3-6

输入栏状态条默认开启，并支持在设置中自由切换「工具栏内」与「输入框下方」位置：

- **输入栏状态条默认开启且默认内嵌至工具栏空白处**（`src/renderer/main.js`、`meter-collector.js`、`sidecars/live-loader/{ui-server.js,app.js}`）：
  - 将 `showComposerQuotaSummary` 默认值调整为开启（`!== false`），保留用户显式关闭的持久化状态；
  - 新增 `composerBarPosition` 配置（`inline` / `below`，默认 `inline`），适配 Antigravity 2.36–2.38 `.agy-composer-footer` 左右控件组（及扁平工具栏），自动将状态条嵌入模型选择器与右侧权限/语音/发送按钮组之间的空白处，垂直居中对齐且不占额外底部行高；
  - 新增真实可用中缝宽度测量与防抖回滞：窄窗或分屏可用空白 `< 350px` 时自动回落至输入框下方，窗口拉宽至 `≥ 375px` 时自动恢复回工具栏内（不覆盖用户偏好）；
  - 为 `#ag-csb-host-styles` 补齐样式修订版本刷新（`data-csb-style-rev`），确保免重启热注入即时生效。
- **三端设置页位置切换与跨重启持久化**（`src/renderer/{template.html,context-settings-ui.js,i18n.js,styles.css}`、`sidecars/live-loader/{ui-server.js,app.js}`、`meter-collector.js`）：
  - 在 Antigravity 原生设置页（`Context Meter → 交互与显示偏好`）、插件浮层设置（`页面常驻显示`）及 Sidecar 侧边栏设置中统一增加「输入栏状态条位置」（`工具栏内` / `输入框下方`）切换项与三语词条，输入栏自身保持简洁无多余按钮；
  - 完整接入 `localStorage`、`custom_plan_v1.json` 写锁持久化、`/api/settings` 与冷启动恢复，补齐对应单元测试与回归覆盖。

---

## v0.9.3-5

大幅优化 CDP 冷启动热注入速度，修复并发重复注入、重启竞态与旧 `live-host` 进程残留问题：

- **CDP 冷启动热注入提速 17×–33×**（`install.js`、`local-api.js`）：
  - 当 `live-host` 就绪时跳过注入前的同步 `collectTokenHistoryAsync({ force: true })` 扫描（省去 ~790ms 磁盘扫描与数 MB `window.__AGContextMeterHistory` JSON 预载，改由渲染器挂载后异步请求 `/token-history`）；
  - 将多段启动全局变量合并为单次 CDP `Runtime.evaluate` 注入，并优先在 `bundle` 之后立即注入中文/品牌脚本；
  - 新增 `fastInject` 冷启动模式（供 Sidecar 自动挂载与 `cli.js launch` 使用），跳过阻塞最长 6.5s 的 `verifyHotReloadAndRefreshQuota()` 外网配额刷新，避免在 `language_server` 冷启动 `State refresh` 期间卡滞超时；
  - 优化 `local-api.js` RFC 6455 WebSocket `sendFrame` 为 32-bit 按字 XOR 掩码与 `socket.cork()/uncork()` 零整包二次拷贝发送。
- **消除双进程并发重注、加固冷启动轮询与重启进程检测**（`sidecar-live.js`、`cli.js`）：
  - `sidecar-live.js` 启动期轮询由固定 `1500ms` 改为渐进式 `250ms → 600ms → 1000ms`，改用 `queryLiveWindow({ lightProbe: true })`，将已查到的 `live` 快照直接透传给 `ensureLiveBridgeIfNeeded()` 避免重复探活并校验 `ready !== false`；
  - 新增跨进程 `.hot-inject.lock` 互斥锁（自动回收死 PID/超时锁），消除 `--once` 启动注入器与内置 Sidecar 并发重复注入 2 遍的问题；
  - 修复 `cli.js` `isAntigravityProcessRunning()` 受 `ANTIGRAVITY_LS_ADDRESS` 环境变量误导及 macOS `pgrep` 忽略祖先进程的问题（改为 `pgrep -a -x Antigravity` + `ignoreEnvHint: true`），扩大退出等待与 LaunchServices 缓冲（`12s / 600ms`）以覆盖 Antigravity 2.36 退出 5 秒 `SIGKILL` 窗口，缩短 `live-host` staging 探活间隔至 `60ms`。
- **旧 `live-host` 进程自动回收**（`sidecar-live.js`、`live-host.js`）：
  - `sidecar-live.js` 在新桥接与热注入成功后自动调用 `shutdownLiveHostGracefully(previousLiveInfo)` 优雅关闭旧 `live-host`；
  - `live-host.js` 定时心跳新增 `isSupersededByNewerLiveSession()` 自检，一旦 `.live-session.json` 已被存活的新 PID 接管即自动优雅退出，彻底杜绝快速重启后残留多份 `live-host` 进程。

---

## v0.9.3-4

全链路排查并修复设置持久化遗漏、跨进程并发写锁与多入口状态漂移问题：

- **修复 P0 设置持久化遗漏与路径错位**（`install.js`、`meter-collector.js`、`live-host.js`、`src/renderer/{colors.js,dropdown.js,main.js}`、`sidecars/live-loader/app.js`）：
  - 修复 `install.js` `tryHotInject()` 误将 `stateDir` 作为 `agDir` 传给 `getPluginSettings()`，导致每次 CDP 热注入向 `window.__AGContextMeterSettings` 灌入空白默认值的 Bug，并在 CLI 启动器与监视器中统一规范路径解析；
  - 补齐 14 个自定义颜色槽（`customColors`）与热力图色阶预设（`heatPreset`）的宿主持久化与跨端口冷启动恢复（拖拽防抖 + 松手 flush），修复 `restoreAppearancePreferences()` 中 `heatPreset` 恢复被误嵌套在 `if (prefs.customColors)` 内的问题；
  - 修复面板主题切换按钮 `cycleTheme()` 未落盘的问题，并修复 Sidecar `syncTheme()` 在启动及宿主主题切换时强行覆写用户显式固定 `light`/`dark` `themeMode` 的问题（`auto` 模式改走 `syncHostTheme()`）；
  - 修复清空账号地区、订阅国家或活动来源名称时前端 `delete` 字段导致后端浅合并保留旧值、刷新反弹的问题（改为发送显式 `null`）；
  - 修复左上角品牌标题 `brandTitle` 在原生设置始终回显 `english`、Live/Sidecar 模式未从 `/modules-status` 恢复、免 ASAR 保存报错及 `sidecarChinese=false` 时 CDP 不注入品牌配置的问题（新增 `brandTitleOnly` 专用更新路径与品牌单注模式）；
  - 修复 Sidecar 顶栏语言切换 `#btn-lang` 传入 `{ persist: false }` 且不落盘的问题，并补齐自动刷新开关 `#btn-auto` 的持久化。
- **修复 P1/P2 状态漂移、假成功提示、竞态覆盖与跨进程并发写锁**（`modules-config.js`、`meter-accounts.js`、`meter-main.js`、`meter-enhance.js`、`meter-rehydrate.js`、`sidecars/live-loader/{ui-server.js,app.js}`、`meter-cli-ui.js`）：
  - 为 `custom_plan_v1.json`、`modules.json`（新增 `mutateModulesConfig`）、`accounts_v1.json` 补齐基于 `withFileLockSync` + `safeWriteJsonSync` 的跨进程原子读-改-写互斥锁；
  - 统一 `custom_plan_v1.json` 的 `sidecarChinese` 与 `modules.json` 的 `modules.chinese.enabled` 双向同步，修复 Live 汉化切换与原生设置 `applyProxy` 失败仍假报成功的问题，并补齐 Sidecar 诊断页复选框失败回滚与成功后同步内嵌仪表盘；
  - 修复原生设置径向开关 DOM ID 错配（`chk-radial-*-enabled` → `chk-radial-*`）、`localStorage` 不更新及 `quickMenuStyle` 残留脏值；修复 `btn-dock-page-back`（「返回聊天」）误将 `topbarMode` 重置为 `full`；修复 `dropdown.js` `persistSettingsToHost` 覆盖 `window.__AGContextMeterSettings` 与免费档 `isZeroExtraCost` 被覆写 / 泄漏 `resetCustomPaid`；
  - 修复 `restoreSettingsFromHost()` 中 `ag_theme_mode` 死代码并补齐全部设置回灌 `localStorage` 与 `userActionSeq` 防竞态递增；补齐 `tokenSource`（修复此前只写不读）、`activeContextTab`、`preRestartSnapshot`、`quotaCalibrationByAccount` 的宿主持久化以及 CLI 独立网页看板主题持久化；新增 `meter-settings-persistence.test.js` 全覆盖回归测试。

---

## v0.9.3-3

全面适配 **Google Antigravity `2.36.0`** 桌面端、Language Server 与 Sidecar 运行时变更，并同步高价值 2.36.0 优化：

- **Antigravity 2.36.0 模型目录、配额池与 Checkpointer 元数据适配**（`meter-core.js`、`meter-collector.js`、`meter-cli-monitor.js`、`src/renderer/main.js`）：
  - 修正裸 `gemini-pro-orchestrator` 在 `2.34+` / `2.36.0` 中被误归类为 `gemini-4-argon` 的问题，统一映射至 `gemini-4-carbon`（`MODEL_PLACEHOLDER_M667` = `Orchestrator (Carbon)`），并保留 `-argon` / `-g1-pro`（`M668` / `M681`）与 `-neon`（`M537`）的精确区分；同时修正 `resolveModelQuota()` 精确命中模型后沿用命中项的真实 `poolKey`；
  - 补全 `2.36.0` 新增与精确模型标识回退表（`MODEL_OPENAI_GPT_OSS_120B_MEDIUM` / `gpt-oss-120b-medium`、`MODEL_PLACEHOLDER_M21` / `gemini-3.1-flash-image`、`MODEL_PLACEHOLDER_M28` / `tab_jump_flash_lite_preview`、`MODEL_GOOGLE_GEMINI_2_5_FLASH*`、`claude-*-5-5-*`、`gemini-4-*` 等），加固 `RetrieveUserQuotaSummary` 统一 Gemini 配额组（`gemini-weekly` / `gemini-5h`）识别并透传 `userTier.availableCredits`（`GOOGLE_ONE_AI`）与 `clientExperienceTag`；
  - 解析 `2.36.0` `GetAvailableModels` 的数值型 `thinkingLevel`（`1`=`LOW`、`2`=`MEDIUM`、`3`=`HIGH`、`100`=`XHIGH`）、`supportsAdaptiveThinking`、`contextWindowOptions` 及 `modelExperiments.experiments` 中的 `CASCADE_USE_EXPERIMENT_CHECKPOINTER` 默认与变体上限（如 `claude-1m_840k=840000`、Gemini 4 `512000`）。
- **Antigravity 2.36.0 DOM 选择器、原生设置页与 `data-context-window` 适配**（`src/renderer/host-settings.js`、`src/renderer/main.js`）：
  - `host-settings.js` 适配 `2.36.0` 条件隐藏 `settings-nav-item-Browser`（按 `Customizations -> Credentials -> Models -> ...` 顺延锚点）、全屏设置抽屉模式（`modalFullScreen` 下的 `surface-opaque` 滑出抽屉与 `Open settings menu` 按钮）、独立设置窗口及 `2.36.0` 新分栏名称（`Projects` / `Agents` / `Environments` / `App` / `Credentials` / `Developer` / `Running`）；
  - 替换/补充已移除的 `aux-pane-sash` 选择器为 `2.36.0` 原生 `sash-drag-handle` / `sash-drag-shield`，支持 `mobile-toggle-aux-sidebar` 与动态 `conversation-row-*`；
  - `extractHostSelectedModel()` 原生读取 `2.36.0` `model-selector-trigger` 的 `data-model-label` 与 `data-context-window` 属性，正确剥离尾部 ` · 1M` / ` · 512K` 等窗口标签防止档位误判，并加速渲染层在 `POST /auth` 鉴权引导未就绪时的首轮 CSRF 重试。
- **CDP 端口发现、macOS `agy` CLI 探测与 Aux Pane 主题同步**（`local-api.js`、`live-host.js`、`cli.js`、`meter-cli-launcher.js`、`meter-enhance.js`、`sidecars/live-loader/{app.js,ui-server.js}`）：
  - 优先读取 `2.36.0` 导出的 `AGY_BROWSER_ACTIVE_PORT_FILE` 环境变量定位 `DevToolsActivePort`，新增 `checkDevToolsActivePortViaLs()` 支持 `CheckDevToolsActivePort` LS RPC，并在 Sidecar `LS_RPC_ALLOWLIST` 中放行 `RetrieveUserQuotaSummary` 与 `CheckDevToolsActivePort`；
  - macOS CLI / 解锁探测新增 `/Applications/Gemini.app/Contents/Helpers/agy` 与 `~/Applications/Gemini.app/Contents/Helpers/agy` 支持；
  - `sidecars/live-loader/app.js` 监听宿主 `theme-change` `postMessage` 并同步 `:root[data-theme]` 与内嵌渲染引擎主题，同时修复在免 TUN 代理会话内运行代理单测时的环境变量隔离问题。

---

## v0.9.3-2

- **修复原生设置融合逻辑误注入普通提示弹框（Toast / Dialog）的问题**（`src/renderer/host-settings.js`、`meter-renderer.js`）：
  - 收紧 `findHostSettingsTargets()` 对 `[role="dialog"]` 兜底候选的校验，移除无条件回退到 `navBtns[0]` 的行为，并在 `getNavButtons()` 中过滤 `×` / `Close` / `Dismiss` / `关闭` 等关闭按钮，避免 Antigravity 归档会话后的 `Conversation Archived` 提示弹框、登录确认框等普通 `role="dialog"` 被误判为原生设置弹窗并塞入 `width: 100%` 的 `Context Meter` 导航按钮（此前会将标题挤压为逐字母竖排）；
  - 仅在命中显式设置特征（`settings-nav-item-*`、`.settings-modal-container`、`[data-settings-content-pane]`、`aria-label="Settings"` 等）且存在有效设置导航项，或普通 `role="dialog"` 中同容器包含至少 2 个不同标准设置分栏标签时才执行挂载，并补充多场景回归测试（`meter-host-settings-update.test.js`）。

---

## v0.9.3-1

基于上游 [`elviscjn-cjn/antigravity-context-viewer`](https://github.com/elviscjn-cjn/antigravity-context-viewer) **`v0.9.3`** 完成全量合并，并完整保留与兼容本仓近期防卡滞错误自愈修复、Antigravity `2.35+` 内存优化及全部 Aux Pane Sidecar 改版特性：

- **上游 `v0.9.3` 核心更新全量同步**：
  - **Antigravity `2.35.1` 原生设置侧栏集成与交互统一**（`src/renderer/host-settings.js`、`src/renderer/context-settings-ui.js`、`src/renderer/dropdown.js`）：插件设置以同级独立页接入原生设置侧栏，支持单击直达、页签往返恢复与键盘导航；统一原生设置页与面板下拉菜单和候选账号滑动开关视觉，修复深色主题原生下拉白底白字与卡片裁切；语言切换重启确认升级为顶层原生 `<dialog>` 弹窗；修复 Windows 标题栏空白区拖拽及顶栏圆环左右键分工。
  - **多账号自动切号收敛与提示去重**（`meter-accounts.js`、`meter-main.js`、`live-host.js`）：自动切号监控项收敛为 Gemini 与 Claude / GPT 的 5 小时与周额度四项并按池分组；持久化切号成功提示消费记录，修复跨冷启动重复弹窗；新增单会话混合计价折算与远程/SSH 附件跳过。
  - **模型选择收敛与可选下一句预测建议**（`meter-next-prompt.js`、`src/renderer/next-prompt.js`、`live-host.js`）：移出自绘模型选择器改复用 Antigravity 原生模型菜单；新增默认关闭的下一句预测建议（支持 8 项防干扰门禁、`Tab` 仅填不发与 `live-host` `/predict-next-prompt` 路由）。
  - **免改盘更新与安装恢复加固**（`cli.js`、`install.js`、`modular-installer.js`、`restore.js`）：新增 `node cli.js update` 免改盘检查/下载、`createWindow` `await win.loadURL` 兼容与 4 阶段 `diagnoseCleanStructure` 结构诊断，限定 `cli-window-helper.exe` 仅在 Windows 平台部署并在卸载时清理。
- **完整保留与兼容本仓近期修复与 Sidecar 特性**：
  - **Aux Pane Sidecar 引擎与原生设置页细节适配 `v0.9.3`**：在 `IS_SIDECAR_EMBED` 模式下点击设置直接展开内嵌设置工作区（跳过宿主弹窗探测并隐藏降级提示条，不启动多余宿主设置 `MutationObserver` 与输入框下一句监听）；优化原生设置侧栏 `Context Meter` 导航项为与原生条目一致的纯文本无图标样式、去除点击蓝框，并动态采样同级原生激活/未激活配色修复切页后残留高亮与选中态文本同步高亮，同时将右侧设置内容（`.ag-ns-page`）改为 `margin: 0 auto` 水平居中；Sidecar 诊断页同步对齐 `showTurnFooterStats` 默认开启与 `nextPromptEnabled` 开关；`live-host.js` `ALLOWED_ROUTES` 补齐 `/predict-next-prompt` 并修正 `next-prompt.js` 经由 `postLiveHttpEndpoint` 携带鉴权头请求；
  - **完整保留防卡滞错误自愈修复并修复设置落盘缺陷**：修复上游 `meter-collector.js` `savePluginSettings()` 漏定义 `validTopbarModes` / `validPanelDockModes` 导致「精简圆环 / 隐藏顶栏 / 停靠位置」无法写入磁盘并在更新后回退的缺陷，阻止旧 `dockPosition` 覆盖显式正交字段，补齐 `themeMode` 持久化与恢复，并在 `sidecar-live.js` `getBundleStamp()` 纳入 `meter-collector.js` / `live-host.js`；保留 `meter-core.js` / `meter-collector.js` / `src/renderer/main.js` 针对 `retryInfos` 成功重试恢复、非错工具步骤清错、活跃生成/压缩/重试优先于陈旧错误、以及慢扫描防覆盖新轮询与 `capturedAt`/`latestMetaMaxStep` 保护；
  - **完整保留 `2.35+` 内存优化与全部外观/直连增强**：保留独立子进程二进制扫描与磁盘缓存（Sidecar 常驻 ~64 MB）、`ANTIGRAVITY_LS_ADDRESS` 回环直连快路径、`i18n-runtime` 6ms `rAF` 分片遍历、Google AI Ultra `5x`/`20x` 自动识别、底栏最后 1 步纯吐字速度、`K/M · %` 紧凑胶囊与双圆环单色默认配色（`#b8b8c0` / `#52525b`）、CLI 按钮默认隐藏开关与免改盘中文热注入自愈。

---

## v0.9.2-1

基于上游 [`elviscjn-cjn/antigravity-context-viewer`](https://github.com/elviscjn-cjn/antigravity-context-viewer) **`v0.9.2`**（含 `v0.9.1`）完成全量合并，并完整保留与兼容本仓近期 Bug 修复、性能优化及全部改版特性：

- **上游 `v0.9.1` ~ `v0.9.2` 核心更新全量同步**：
  - **会话看板（Skyline 自由布局）与速度对比增强**：支持卡片缩放/拖动四边对齐参考线与双卡并排吸附、自定义多套个人布局管理、分屏窗格悬停定位与右键聚焦/批量关闭；「速度与成本」新增单次请求估算费用与缓存节省明细，并支持按今日 / 3 日 / 5 日 / 一周 / 近 30 天 / 全量 / 自定义范围对比模型速度折线。
  - **性能、更新安全与首装收敛**：隐藏历史子页按需延迟绘制、空闲会话降频轮询（`60s`）与按账号核对历史修订；`i18n-runtime` 预编译正则 + `WeakMap` + 悬停子树预算保护并移除周期全树 `setInterval`；应用内更新改用后台子进程解压，磁盘更新后提示重启；首装时可选增强模块默认保持关闭（提示词精简默认 `0` 档，中文标题默认 `false`），同时完整保留既有配置与实装识别；实时请求列表恢复 Antigravity 原版图标。
  - **Antigravity `2.34.0` 与代理启动链路加固**：显式代理配置优先合并登录 Shell 环境、代理凭据脱敏与自启动管理（`autostart.js`、`autostart-status` / `autostart:enable` / `autostart:disable`）。
- **完整保留与兼容本仓近期修复与增强特性**：
  - **Aux Pane Sidecar 全功能引擎与 `v0.9.2` 新版 UI 对齐（免 CDP / 免改盘）**：完整保留内嵌版 `meter-renderer`（`data-dock="sidecar"`、`plugin:` WebView 上下文支持）、进程内 `/api/live`、白名单 `/api/ls-rpc`、`/api/open-external`，以及内嵌稳态下的 `{ lightweight: true }` `25s` 轻量同步与 `15s` `queryLiveWindow()` TTL 缓存；针对 `v0.9.1`/`v0.9.2` 新增 Skyline 2D 看板重排（`relayoutForSidecar()` + `resize` 自适应）、宽表/费用子视图全宽自适应、径向悬浮球与桌面顶栏模式锁定隔离、内部跳页标签双向联动、简/繁/英三语同步，以及诊断页 `autostart` 状态与底栏/尾注开关同步；
  - **Antigravity `2.35.0` 内存瘦身与环境直连快路径**：
    - 将 [meter-context-unlock.js](meter-context-unlock.js)（`analyzeBinaryAsync`）与 [meter-enhance.js](meter-enhance.js)（`inspectSingleBinaryAsync`）对约 197 MB `language_server` 二进制的扫描改由独立临时 Node 子进程（`child_process.fork` + `ELECTRON_RUN_AS_NODE=1`）执行并在完成后立即退出回收物理内存，同时新增按 `size + mtimeMs + ctimeMs + ino` 键控的主线程记忆与磁盘签名缓存（`.unlock-inspect-cache-v1.json` / `.enhance-inspect-cache-v1.json`，兼容 Windows PE `BigInt` 偏移序列化），Sidecar 常驻 RSS 由 ~585–710 MB 降至 ~64 MB 级，缓存命中仅 ~8 ms；
    - 为 [meter-collector.js](meter-collector.js) 的 `_turnStateGmCountCache`、`transcriptFileCache`（512 条）及 `ledgerCacheByPath`（32 条）统一加上界 LRU 淘汰；
    - 在 [local-api.js](local-api.js) 与 [ui-server.js](sidecars/live-loader/ui-server.js) 接入 Antigravity `2.35.0+` 自动注入的 `ANTIGRAVITY_LS_ADDRESS` / `ANTIGRAVITY_CSRF_TOKEN` 严格同源回环快路径（带测试隔离守卫），免 CDP 场景无需轮询调试端口即可直接建立 RPC 连接；已完成 `2.35.0` 全部 27 个线上模型归桶/配额/计价与二进制探测实测。
  - **CDP 切换会话防卡顿专项优化**：将本仓 `i18n-runtime` 的 **6ms `rAF` 分片遍历（`translateElementBudgeted`）**、`MutationObserver` 受保护容器整批短路与队列上限早退融入上游 `v0.9.2` `WeakMap` / 预编译正则引擎；保留切会话后 `checkHostDomCompactionSignals()` 约 `1.5s` 延迟扫描 + 多层孙节点跳过、2000ms/路由变化避让节流、`hostDomObserver` $O(1)$ 早退、`renderComposerStatusBar()` 1200ms DOM 轮次缓存、`renderTurnFooterStats()` 脏检查，以及 `[hidden]` CSS 动画暂停与瞬时 CDP 超时隔离（`cdp_busy`）；
  - **Google AI Ultra `5x`/`20x` 自动识别与底栏最后 1 步纯吐字速度**：将 `g1-ultra-lite-tier`（`5x`，`$99.99/月`）/ `g1-ultra-tier`（`20x`，`$199.99/月`）自动识别与缓存 `子档未知` 自动升级对接上游 `v0.9.2` 零括号 `SUBSCRIPTION_TIER_SPECS` 二维定价矩阵；底栏 `#csb-speed-text` 保持显示当前会话最后 1 步纯吐字速度（不含 TTFT），顶栏保持当前会话平均纯吐字速度；
  - **全部自定义顶栏外观与多路发现特性**：保留 `K/M · %` 紧凑胶囊、双圆环单色风格、CLI 按钮默认隐藏开关、Sidecar 中文热注入开关、`authBootstrap` + `daemon/hub_*.json` + `main.log` 本地直连，以及 macOS `arm64` Mach-O 上下文解锁与 `ElectronAsarIntegrity` 预检。

---

## v0.9.0-2

基于 `v0.9.0-1`（上游 [`elviscjn-cjn/antigravity-context-viewer`](https://github.com/elviscjn-cjn/antigravity-context-viewer) **`v0.9.0`** 同步基线）推出 Aux Pane 全功能对齐与 CDP 运行时流畅度专项优化版本：

- **Aux Pane Sidecar 全功能引擎对齐（免 CDP / 免改盘 100% 功能一致）**：
  - 将完整渲染引擎（`meter-core.js` + `meter-renderer.js`，`data-dock="sidecar"`）直接嵌入右侧 Aux Pane（`sidecar://antigravity-context-viewer/live-loader/`），放行受信任的 Sidecar `plugin:` WebView 上下文（`__AGContextMeterSidecarEmbed`）；
  - `sidecars/live-loader/ui-server.js` 新增进程内 `POST /api/live`（复用 `live-host.js` 路由并拦截 `/shutdown`）、白名单 `POST /api/ls-rpc` 与 `POST /api/open-external`，无需开启 CDP 即可在侧边栏完整使用 4 行 Bento 会话工作台、模型/上下文解锁（Gate 3A/3B）、ELV-91 速度分析、系统增强中心、共享配额池与多账号切换、5 视图 Token 热力图、请求时间线、订阅费用估算与运行环境诊断。
- **CDP 切换会话卡顿与后台双轮询优化**：
  - **`i18n-runtime.js`**：为异步 `flushPendingNodes()` 引入真正按元素粒度的 **6ms `requestAnimationFrame` 分片让出机制**（`translateElementBudgeted`），切换长会话挂载大 DOM 树时不再单帧阻塞主线程；提取 $O(1)$ 后代隔离检查（`shouldIgnoreDescendant`）并复用文本父节点校验，免除递归过程中对每个节点的重复祖先链遍历；在 `MutationObserver` 中缓存 `target` 隔离结果、对 `markdown-body` / 代码块 / 思考内容等受保护容器整批短路，并在队列达到上限时提前中止遍历；
  - **`src/renderer/main.js`**：切换会话后将 `checkHostDomCompactionSignals()` 首次 1200 节点 DOM 扫描延后约 `1.5s` 避开 React 挂载峰值；`hostDomObserver` 节流定时器已激活且宿主已挂载时 $O(1)$ 早退；输入栏 `renderComposerStatusBar()` 对 DOM 轮次查询增加 `1.2s` 路由级缓存；合并 `scheduleImmediateRouteTick()` 重复的 `enforceMarketplaceAvoidance()` 调用；
  - **Sidecar `ui-server.js` / `app.js`**：内嵌引擎就绪且非「诊断」页签时启用 `{ lightweight: true }` 轻量同步与 `25s` 轮询间隔，并为 `queryLiveWindow()` 增加 `15s` TTL 缓存（手动强制刷新与热注入自动失效），消除 Sidecar 与顶栏渲染层并行的重复 CDP/全量采集开销。
- **速度统计与账号订阅档位修复**：
  - **输入栏底部状态条与顶栏分工明确**：底部 `#csb-speed-text` 改为展示当前会话**最后 1 步纯吐字速度**（不含 TTFT），顶栏 `#speed-amount` 保持当前会话平均纯吐字速度；
  - **恢复 Google AI Ultra `5x` / `20x` 自动子档识别**：恢复 `g1-ultra-lite-tier`（`5x`，`$99.99/mo`）与 `g1-ultra-tier`（`20x`，`$199.99/mo`）识别及缓存中 `子档未知` 记录自动升级逻辑。

---

## v0.9.0-1

基于上游 [`elviscjn-cjn/antigravity-context-viewer`](https://github.com/elviscjn-cjn/antigravity-context-viewer) **`v0.9.0`**（含 `2.34.0` 窗口锚点与鉴权兼容性升级）完成全量合并，并保留全部 `antigravity-plugins` 原生插件特性：

- **上游 `v0.9.0` 核心更新全量同步**：
  - **Antigravity `2.34.0` 适配与安全恢复（`install.js`、`host-recovery.js`、`local-api.js`、`cli.js`）**：新增 `loadHubWindowUrl` 加载锚点、`authBootstrap` 同源鉴权、宿主更新覆盖后的版本隔离 ASAR 备份恢复（`host-recovery.js`），以及 macOS `ElectronAsarIntegrity` 写前预检与 `node cli.js check` 检测。
  - **当前会话 4 行 Bento 工作台与深度诊断（`meter-core.js`、`src/renderer/*`）**：新增 9 维上下文构成拆分与残差核算、总量/Δ 与按步/按轮趋势图及键盘步进（`←`/`→`/`Esc`）、TTFT/流式/工具耗时环形图及并发墙钟 vs 累计时长对照、上下文事件/文件/命令/子 Agent 汇总，以及 `[hidden]` 蓝条与 Customizations / `/c/...` 归档路由避让修复。
  - **配额池、模型与汉化升级**：新增 Gemini 4 Neon 模型识别与统一 `shared_gemini_main` 配额池支持（PR #52）、`v2.34.0` 客户端汉化词典与 `THIRD_PARTY_NOTICES.md`、更新检查 beta 通道开关，以及移除预编译 `cli-window-helper.exe`（Windows 改为临时目录按需编译 `cli-window-helper.cs`）。
- **本仓改版与 Antigravity `2.34+` macOS 适配增强**：
  - **原生 Aux Pane Sidecar UI 与无 CDP 多路发现**：完整保留 `sidecars/live-loader`（`sidecar://antigravity-context-viewer/live-loader/`）及 `authBootstrap` + `daemon/hub_*.json` + `main.log` 多路本地探测，在 `2.34.0` 启用 `ElectronAsarIntegrity` 且默认关闭 CDP 时免改盘实时展示会话上下文、配额池与历史 Token；
  - **修复 `meter-collector.js` `collect()` 上游笔误**：将残余 `cachedHostUserStatus?.availableModelDetails` 修正为 `latestCachedStatus?.availableModelDetails`；
  - **合并语义版本与修订后缀解析（`meter-core.js`）**：`parseSemver` / `compareVersions` / `filterReleases` 同时兼容上游预发布标签（`0.9.0-beta.1 < 0.9.0`）与本仓插件修订后缀（`0.9.0 < 0.9.0-1`）；
  - **CDP 实时运行与 GPU 性能优化**：修复 `i18n-runtime.js` `applyBrandTitleToText()` 对非品牌文本触发同步重排（`getBoundingClientRect()` / `.closest()`）、过滤已隔离聊天/Markdown/编辑器及 `#composer-status-bar` 的 `MutationObserver`/`rAF` 投递、将悬停与保底巡检节流降至 `350ms` / `60s`；为 `checkHostDomCompactionSignals()` 增加 `1s`/`2.5s` 节流并跳过多层级容器；将 `hostDomObserver` 放宽至 `350ms` 并移除 `characterData` 监听、`renderTurnFooterStats()` 增设幂等脏检查、`[hidden]` 子树暂停 CSS 无限动画；Sidecar `ACTIVE_POLL_MS` 稳态退避至 `20s`，并隔离瞬时 CDP 评估超时（`cdp_eval_timeout` → `cdp_busy`）以消除假性 `cdp_disabled` 断连与 `bridge_refreshed` 循环重注；
  - **保留全部界面与增强防误触特性**：顶栏双圆环克制造型、紧致 `K/M + %` 上下文胶囊、CLI 按钮默认隐藏开关、Sidecar 热注入中文开关，以及严格默认关闭提示词/标题改写（`promptTier: null`、`chineseTitle: null`、`#chk-rec-prompt` / `#chk-rec-title` 默认不勾选）。

---

## v0.8.8-1

基于上游 [`elviscjn-cjn/antigravity-context-viewer`](https://github.com/elviscjn-cjn/antigravity-context-viewer) **`v0.8.8`**（发布展示标识 `0.8.8 α`）完成同步适配与升级，并继续加强 **Google Antigravity `2.33+` 免 CDP 原生兼容性**：

- **上游 `v0.8.8` 核心更新全量同步**：
  - **多账号用量隔离与共享池对照**（`meter-accounts.js`、`meter-collector.js`）：支持多账号账本隔离分区记录，历史未归属请求保留在未归属账本；新增按模型共享池与阈值的可控自动切号（默认关闭，含冷却/生成中等待/多窗口锁与失败回滚保护）。
  - **按模型每日堆叠统计与历史清洗**：支持 `7 天 / 30 天`、按模型 / 思考档位及桌面端 / CLI 来源筛选；新增 `Orchestrator`（Carbon / Argon）及后台 `worker` 映射与配色、对话 `.db` 缺失模型名回填、旧版归档按总量守恒重新归类清洗，以及 Windows 下 WSL 发行版用量采集。
  - **累计总量改版、混合对数刻度与 ELV-91 速度评分**：统一混合对数-幂律图表刻度（年度气泡 >1B 封顶 58px 并带发光外环），全新「累计总量」摘要卡片与比例时间带、缓存读取占比统计、按轮次可折叠请求时间线与 `elv91-v1` 速度体验评分（S/A/B/C/D）。
  - **多语言货币汇率、自研日期选择器与守护模式**：全面完善 `zh-CN` / `zh-TW` / `en` 三语言键完整性与日期选择器，CLI 新增 `node cli.js watch` / `stop-watch` 免改盘守护模式与 `runtime-check.js`，完善 Apple Silicon (`arm64`) Mach-O `fixed` / `dynamic` / `default` 上下文解锁与增强适配。
- **Antigravity `2.33+` Daemon 直连与 Aux Pane Sidecar 增强**：
  - `local-api.js` 与 `cli.js` 在无 `DevToolsActivePort` 时新增对 Antigravity `2.33+` **`~/.gemini/antigravity/daemon/hub_*.json`**（优先探测活跃 PID 与 `httpsPort`，回退 `httpPort` 与 `main.log`）的自动发现与本地直连；
  - `sidecars/live-loader/ui-server.js` 同步适配 `v0.8.8` 上下文解锁字段（`configuredMode` / `configuredLimitTokens`），在右侧 Aux Pane Sidecar（`sidecar://antigravity-context-viewer/live-loader/`）准确展示当前解锁模式与实时 `elv91-v1` 评分、配额及历史 Token；
  - 严格保持所有提示词/标题改写选项（`promptTier: null`、`chineseTitle: null`、`#chk-rec-prompt` / `#chk-rec-title`）**默认关闭**，并完整保留双圆环克制顶栏、紧致上下文胶囊、CLI 默认隐藏开关及中文热注入开关。

---

## v0.8.7-2

适配 **Google Antigravity `2.33+`** 默认关闭 `DevToolsActivePort` 导致的失效问题，并修复 `0.8.7-1` 回归缺陷：

- **新增原生 Aux Pane Sidecar 看板（免 CDP / 免改盘）**：
  - `sidecars/live-loader/sidecar.json` 开启 `has_web_ui: true`（`SIDECAR_UI_ENTRYPOINT_AUX_PANE`），由 `sidecar-live.js` 在检测到 `ANTIGRAVITY_SIDECAR_WEB_PORT` 时自动启动 `sidecars/live-loader/ui-server.js`（基于 `sidecar_sdk`）；
  - 直接在右侧 Aux Pane（`sidecar://antigravity-context-viewer/live-loader/`）提供 **会话上下文、配额监控、历史 Token 统计、环境诊断与设置** 四个页签，并附带 `2.33+` 顶栏恢复指引与一键复制命令。
- **免 CDP 直连宿主 Language Server 与 2.33 选择器兼容**：
  - `local-api.js` 在无 `DevToolsActivePort` 时自动从 `Antigravity/logs/main.log` 尾部探测仍在监听的本地 LS 端口与 CSRF Token；
  - `cli.js` 区分「未开启 CDP 的运行中客户端 (`cdp_disabled`)」与「未运行 (`client_not_running`)」，新增 `node cli.js launch [--port N] [--restart]` 优雅重启开启调试端口恢复顶栏热注入；
  - `sidecar-live.js` 修复相对路径 `../../sidecar-live.js` 校验误报，并在 `cdp_disabled` 时安静待命与清理过期桥接；
  - `src/renderer/main.js` 新增 2.33 Aux Pane 展开态选择器（`[data-aux-pane-open="true"]` / `[data-side-panel-open="true"]` / `[data-testid="toggle-aux-sidebar"][aria-expanded="true"]`），`meter-main.js` 跳过 `utils.isAuxWindow(win)` 辅窗；
  - `meter-context-unlock.js` 修复 macOS/Unix 下调用 GNU `ps -o etimes=` 报错及未回填进程路径，解决重启后状态持续误报 `patched_runtime_unconfirmed`（状态未确认）的问题；
  - 修复 `meter-collector.js` `collect()` 中残留 `cachedHostUserStatus` 导致的 `ReferenceError`。

---

## v0.8.7-1

基于上游 [`elviscjn-cjn/antigravity-context-viewer`](https://github.com/elviscjn-cjn/antigravity-context-viewer) `v0.8.7`（含 `v0.8.6`）完成合并升级：

- **上游 `v0.8.6` ~ `v0.8.7` 核心更新同步**：
  - **热加载全链路升级（`v0.8.7`）**：新增 `tryHotInjectDetailed`、`callBackendWithPriority`、`/runtime-info`、`/shutdown` 与应用内无痛热更新，支持保留未保存设置草稿、面板/抽屉展开态和滚动位置；多窗口原点隔离、跨屏混合 DPI 像素网格防发虚对齐（`snapToDevicePixel`）、回环请求绕过代理、`Worker` 空闲 `unref` 及下载限时重试诊断。
  - **套餐与权限校准（`v0.8.6`）**：原生集成 `teamsTier` 透传与 `buildAllowedTierMatchSet` 套餐匹配、装饰标签（`New`/`Beta` 等）剥离、账户切换隔离与待重启/缺桥接提示横幅。
  - **构建防截断守卫**：`scripts/build-renderer.js` 新增 `truncated for diff preview` 源码防误写检测与动态 `PROJECT_VERSION` 读取。
- **提示词改写相关配置严格默认关闭**：
  - 「一键推荐配置」中「系统提示词 4 档（极简防幻觉）」(`#chk-rec-prompt`) 与「自动中文会话标题」(`#chk-rec-title`) 均设为**默认不勾选**，`DEFAULT_CONFIG.modules.enhance` 与初始化状态保持 `promptTier: null` / `0`、`chineseTitle: null` / `false`，除非用户手动启用。
- **保留全部本仓改版特性**：
  - Google AI Ultra `5x` (`g1-ultra-lite-tier`, `$99.99/月`) / `20x` (`g1-ultra-tier`, `$199.99/月`) 自动子档识别、缓存自动升级及动态人民币折算；
  - 顶栏双圆环克制设计语言统一（`○ 22% · 5h` 与 `○ 261K · 33%`）及多插件顶栏共存自适应探测；
  - 原生 Sidecar CDP 自动挂载（`sidecars/live-loader`）、CLI 按钮默认隐藏开关、免改盘中文热注入（`/sidecar-chinese-toggle`）及 macOS `arm64` Mach-O (`tbnz_nop` + `codesign`) 上下文解锁。

### 上游 `v0.8.7` / `v0.8.6` 更新摘要
- `v0.8.7`：优化插件热加载与旧后台清理、热加载状态与滚动位置保留、减少不必要重启提示并补充重启入口、更新下载有限重试诊断、改善不同缩放比例下的文字清晰度。
- `v0.8.6`：修复部分 Ultra 账号有可用额度却显示无权限、保留模型实际访问限制、修复 `New` 标签覆盖真实不可用原因、完善账号切换缓存隔离。

---

## v0.8.5-3

- **支持自动识别 Google AI Ultra `5x` / `20x` 子档与对应参考定价**：
  - `parseUserPlanStatus` 通过 `userTier.id` 与描述字段精准识别 **`Google AI Ultra (5x)`**（`g1-ultra-lite-tier`，美区公开参考价 `$99.99/月`）与 **`Google AI Ultra (20x)`**（`g1-ultra-tier`，美区公开参考价 `$199.99/月`），同时保留无 `id` 时回退 `（子档未知）`。
  - `resolveEffectivePlanStatus` 与 `computeEffectiveQuotaView` 自动将本地旧缓存中的 `Google AI Ultra（子档未知）` 升级为对应 `5x` / `20x` 子档名与费率。
  - 修复 `renderPlanDetail` 中非 Pro 套餐公开参考价旁硬编码 `(≈ ¥134.3 CNY)` 的问题，改为按 `officialPriceMonthly * exchangeRateToCNY` 动态计算人民币折算。
- **统一顶栏双圆环视觉语言并增强多插件顶栏共存兼容**：
  - 纯 CSS 层将 `#badge-quota` 收敛为本仓克制原生风格（`○ 22% · 5h` 与 `○ 261K · 33%` 同款 `12px/500`、正常态银灰圆环与 `· ` 分隔副文、仅低额度/耗尽/无权限时亮起语义状态色），同时完全保留 `#quota-badge-tag` DOM 与 `textContent === '5h'` 以兼容上游后续同步。
  - 优化 `compact` 紧凑态与 `measureAvailableWidth` / `flushHostDomMutationCheck` 对右上角多插件按钮宽度的实时探测，确保与其他 Antigravity 插件共存不重叠。

---

## v0.8.5-2

基于上游 `v0.8.5`（对应本仓 `v0.8.5-1`）修复 Google AI Ultra / Plus 订阅用户模型额度误判问题：

- **修复 Google AI Ultra 订阅用户全模型误判「无权限 / 权限不足」**：
  - `parseUserPlanStatus` 补齐 `planInfo.teamsTier` 字段透传；
  - 重构 `classifyModelQuotaAvailability` 中的 `allowedTiers` 校验，支持套餐等级向下兼容（`Ultra > Pro > Plus > Free`、`Enterprise > Teams > Pro > Plus > Free`）、`TEAMS_TIER_*` / 对象条目解析并安全跳过未知枚举数字；当模型未被服务端明确禁用且已返回真实 `remainingFraction` 时，不再误触发 `tierBlocked`。
- **修复 `New` / `Beta` / `Preview` 装饰角标被误渲染为无权限原因或 Notice 文案**：
  - 在 `classifyModelQuotaAvailability`、`sanitizeCascadeModelConfig` 与渲染层产品聚合中过滤纯装饰标签，避免 `tagTitle: "New"` 出现在额度异常提示框中。
- **增强 Sidecar 热加载与旧主进程兼容**：
  - 渲染层 `computeEffectiveQuotaView` 在持有 `cascadeModelConfigs` 时自动纠偏旧主进程/桥接缓存返回的误判 `noPermission` 快照；
  - `sidecar-live.js` 检测到磁盘 bundle 更新后自动关闭并重载托管本地桥接（清除模块缓存），确保运行中窗口热更新后立即恢复真实额度百分比展示。

---

## v0.8.5-1

基于上游 [`elviscjn-cjn/antigravity-context-viewer`](https://github.com/elviscjn-cjn/antigravity-context-viewer) `v0.8.5` 完成合并升级（采用 `<上游版本>-<修订号>` 规则：`v0.8.5-1`）：

- **上游 `v0.8.3` ~ `v0.8.5` 全量功能与修复同步**：
  - 顶栏新增**模型剩余配额圆环**（5h / 周额度双窗口、共享额度池、低额度提醒与约剩余 Token 估算）。
  - 新增**分模型上下文预算设置**（官方默认 / 固定 `256K`·`512K`·`900K`·`983K`·`1M`·自定义整数 / 动态跟随模型），支持状态区分与 `agy` CLI 联动。
  - 新增**系统增强中心**（0~4 档系统提示词精简、防幻觉约束、自动中文标题、三态品牌显示、面板简/繁/英三语言切换）。
  - 同步 Gemini 4 Hydrogen 四档模型费率、后台 Worker 账本并发锁定、`v0.8.5` 配置损坏 fail-closed、SOCKS5/HTTP 代理更新与原位安全卸载。
- **保留并适配本仓改版增强特性**：
  - 原生插件化与 `sidecars/live-loader` 免改盘 CDP 自动挂载、`live-host.js` 托管桥接与 Sidecar 中文界面热注入自愈。
  - macOS `arm64` Mach-O (`tbnz_nop`) 上下文解锁与保留 entitlements 的 `codesign` 重签名支持。
  - 顶栏上下文胶囊紧致长度+比例显示、CLI 按钮默认隐藏开关、`parseSemver` 修订后缀 `-N` 兼容与跨平台单测修复（331 项 Node 单测与 9 项 Python 测试全部通过）。

---

# v0.8.5

本次主要修复配置保存. 更新下载. 卸载恢复和稳定性问题.

- 修复配置文件损坏后可能意外重新开启代理或汉化的问题. 自动保留损坏配置备份.
- 修复代理绕过列表清空后保存不正确或重启恢复旧值的问题.
- 统一代理地址检查. 支持省略默认端口.
- 更新下载支持 HTTP 和 SOCKS5 代理. 完善下载完整性校验和失败提示.
- 完善备份缺失或客户端升级后的安全卸载. 保留客户端其他文件和修改.
- 修复切换语言后再切回时仍提示重启的问题.
- 修复隐藏品牌标题后无法立即恢复的问题.
- 完善后台任务异常处理. 避免任务卡住后无法继续.
- 修复多个进程同时记录用量时可能丢失记录的问题.
- 修复 Windows 中文或空格路径下的终端启动问题. 减少更新解压时的窗口闪烁.
---

# v0.9.2（上游同期参考）

[English](#english)

### 性能与应用内更新

- 更新包解压在后台子进程执行，校验仍使用官方 SHA-256。桌面应用内更新写入磁盘后提示重启，避免当前窗口同时换渲染器和后台服务。
- 隐藏的历史子页等打开后再绘制，后台降低历史轮询和空闲会话扫描频率。历史更新按账号核对，避免用当前缓存覆盖切换后的账号。
- 宿主更新移除插件后，更新检查按磁盘实际状态识别旧安装记录。

### 首次安装

- 核心看板可从顶栏打开。汉化、中文标题、上下文解锁、压缩恢复、免 TUN、三个径向入口、输入框底栏、回复尾部统计和自动检查更新默认关闭。提示词增强默认 0 档。可在配置页按需手动启用。
- 首装不会挂载宿主汉化运行时。已有统一配置中的手动选择会随升级保留。
- 实时请求列表恢复 Antigravity 原版彩色图标。

感谢 [@ltppp](https://github.com/ltppp)、[@tihonovaaybeniz-code](https://github.com/tihonovaaybeniz-code)、[@Nymph-Beta](https://github.com/Nymph-Beta)、[@lllhhhh](https://github.com/lllhhhh) 和 [@Staaaying](https://github.com/Staaaying)。贡献来源和采纳范围见 [Contributors](https://github.com/elviscjn-cjn/antigravity-context-viewer/blob/v0.9.2/CONTRIBUTORS.md)。

Antigravity 界面汉化基于 Antigravity-Chinese-Localization，感谢 aabbWei 与 antigravity-cn-community 贡献者。

## English

- Update extraction runs in a child process. The desktop updater writes the verified package to disk and asks for a restart before loading the new version.
- Hidden history views render on demand. Idle sessions poll less often. History revisions are checked against the account, and stale installation records are ignored when the patch is missing.
- Optional modules and display extensions start off on first install. Host translation requires manual opt-in. Prompt enhancement starts at level 0. Explicit existing settings are preserved.
- Restored the original Antigravity icon in Live Requests.
