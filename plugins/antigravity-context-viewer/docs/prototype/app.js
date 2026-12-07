(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));

  /* =========================================================================
     Bilingual Copy Dictionary (Zero em-dashes, sentence case in English)
     ========================================================================= */
  const I18N = {
    zh: {
      'sc.idle': '正常对话',
      'sc.streaming': '流式生成',
      'sc.highCtx': '上下文预警',
      'sc.lowQuota': '额度偏快',
      'dock.aux': '右侧辅助栏',
      'dock.popover': '顶栏浮层',
      'dock.full': '全宽视图',
      'theme.dark': '深色',
      'theme.light': '浅色',
      'pal.native': '原生',
      'pal.cobalt': '钴蓝',
      's.palette': '界面配色风格',
      's.paletteDesc': '默认贴合 Antigravity 原生中性灰，可按偏好切换钴蓝强调色',
      's.palNative': '原生中性',
      's.palCobalt': '钴蓝仪盘',
      'mob.workbench': '插件工作台',
      'mob.host': '宿主对话与常驻条',
      'chat.user': '你',
      'chat.streaming': '正在生成响应',
      'chat.placeholder': '输入指令、粘贴路径，或点击下方状态条直接检视上下文与配额',
      'wb.followFocus': '返回跟随焦点',
      'wb.outOfFocus': '正在查看历史会话，已严格隔离当前焦点数据',
      'tab.overview': '总览',
      'tab.context': '上下文',
      'tab.quota': '额度',
      'tab.usage': '用量',
      'tab.settings': '设置',
      'state.idle': '就绪',
      'state.streaming': '生成中',
      'state.warn': '高水位',
      'state.quotaWarn': '额度偏快',
      'ov.budgetLink': '预算设置',
      'ov.remaining': '剩余',
      'ov.subComp': '已用构成 100%',
      'ov.subCache': '缓存结构',
      'ov.subTrackLabelComp': '已用内部构成占比',
      'ov.subTrackLabelCache': '新增输入、写缓存与读缓存占比',
      'ov.segSystem': '系统规则',
      'ov.segTools': '工具与 MCP',
      'ov.segHistory': '对话历史',
      'ov.segFiles': '文件与附件',
      'ov.segFresh': '新增输入',
      'ov.segWrite': '写缓存',
      'ov.segRead': '读缓存',
      'ov.kpiSpeed': '输出速率',
      'ov.kpiCache': '缓存命中',
      'ov.kpiCost': '参考估值',
      'ov.kpiQuota': '主池额度',
      'ov.pulseTitle': '上下文脉冲与步骤速览',
      'ov.modeTotal': '总量',
      'ov.modeDelta': '增量 Δ',
      'ov.granStep': '按步',
      'ov.granTurn': '按轮',
      'ov.overlayLatency': '叠加耗时',
      'ov.cmpPrevStep': '比前一步',
      'ov.cmpPrevTurn': '比前一轮',
      'ov.stepModel': '模型与耗时',
      'ov.stepDelta': '上下文变化',
      'ov.stepTools': '工具与输出',
      'ov.expandTrace': '展开本步 5 泳道执行轨迹',
      'ov.collapseTrace': '收起 5 泳道执行轨迹',
      'ctx.tabAnatomy': '构成解剖',
      'ctx.tabAudit': '审计轨迹',
      'ctx.tabBudget': '预算与解锁',
      'ctx.searchPlaceholder': '搜索工具、文件或上下文分段...',
      'ctx.sortTokens': '按 Token 降序',
      'ctx.sortOrder': '按顺序切片',
      'ctx.copySnippet': '复制诊断片段',
      'ctx.auditAll': '全部',
      'ctx.auditTrace': '执行泳道',
      'ctx.auditEvents': '异动日志',
      'ctx.auditFiles': '文件变更',
      'ctx.auditCmds': '终端命令',
      'ctx.auditCollab': '多代理',
      'ctx.budgetModeUnified': '统一预算',
      'ctx.budgetModePerModel': '按模型分别设置',
      'ctx.budgetTitle': '上下文窗口预算上限',
      'ctx.budgetApply': '应用预算设置',
      'ctx.unlockTitle': '客户端底座解锁状态 (Gate 3A/3B)',
      'ctx.techDetails': '查看底层验证参数',
      'q.activePool': '当前主模型额度池',
      'q.refresh': '手动刷新',
      'q.updated': '更新于',
      'q.win5h': '5h 滑动窗口',
      'q.win7d': '7d 周窗口',
      'q.paceNormal': '节奏正常',
      'q.paceFast': '消耗偏快',
      'q.resetIn': '重置倒计时',
      'q.otherPools': '其余共享额度池',
      'q.accountsTitle': '多账号账本与自动切号',
      'q.activeTag': '当前使用',
      'q.switchBtn': '切换',
      'q.autoSwitch': '额度低于阈值自动切号',
      'q.autoSwitchDesc': '当当前主池 5h 窗口跌破设定阈值时自动切至余量最高账号',
      'q.keepaliveTitle': 'Prompt Cache 保活诊断',
      'u.scopeCurrent': '当前会话',
      'u.scopeGlobal': '全部会话',
      'u.srcAll': '全部来源',
      'u.subOverview': '总览与热力图',
      'u.subSpeed': '模型速度 PK',
      'u.subRequests': '实时请求',
      'u.subCost': '费用与订阅',
      'u.totalTokens': '累计用量',
      'u.todayTokens': '今日用量',
      'u.monthTokens': '本月用量',
      'u.cacheHit': '平均缓存命中',
      'u.heatmapTitle': '近 16 周活跃热力图',
      'u.heatmapHint': '点击任意日期联动筛选下方高频项',
      'u.clearDay': '清除日期筛选',
      'u.topToolsTitle': '高频工具与会话档案',
      'u.reqStep': '步骤',
      'u.reqModel': '模型',
      'u.reqInOut': '输入 / 输出',
      'u.reqSpeed': '速率',
      'u.reqTtft': '首字',
      'u.reqCost': '估值',
      'u.costTitle': 'API 等值参考金额 (非实付)',
      'u.costNote': '按公开 API 标价与缓存读取折扣估算，仅供效率参考，并非实际账单扣费。',
      'u.subPlanTitle': '订阅实付方案',
      'u.editPlan': '编辑订阅',
      'u.savePlan': '保存方案',
      'u.formulaTitle': '查看分类单价与计算明细',
      's.secBars': '常驻条与外观定制',
      's.secSafety': '风控与网络策略',
      's.secDesktop': '桌面增强与汉化',
      's.secDiag': '运行环境诊断',
      's.dockMode': '默认工作台形态',
      's.dockDesc': '控制点击顶栏或输入栏状态条时的默认展开方式',
      's.showTopbar': '显示顶栏状态条',
      's.showTopbarDesc': '关闭后保留边缘唤醒点，可通过快捷键或侧边栏随时查看',
      's.topbarBlocks': '顶栏区块显示与排序 (实时联动)',
      's.showComposer': '显示输入栏状态条',
      's.showComposerDesc': '在对话输入框就近呈现运行状态、速率、上下文与额度',
      's.composerPos': '输入栏状态条位置',
      's.posInline': '工具栏内',
      's.posBelow': '输入框下方',
      's.composerFont': '输入栏字体大小',
      's.composerBlocks': '输入栏区块显示、粒度与排序 (实时联动)',
      's.showTurnFooter': '在每条回复尾部显示统计微信息',
      's.autoQuota': '自动定时刷新配额',
      's.autoQuotaDesc': '默认关闭以防高频风控，仅在手动刷新或主动操作时查询',
      's.directApi': '允许直接请求 Google 接口',
      's.directApiDesc': '默认关闭，仅通过本地宿主 Language Server 通道读取',
      's.nextPrompt': '启用下一句预测建议',
      's.rehydrate': '启用压缩后上下文保真恢复 (Rehydrate)',
      's.noTun': '免 TUN 网络直连代理',
      's.chinese': 'CDP 热注入启用桌面端中文汉化 (v2.38.0)',
      's.hotInject': '立即触发顶栏热注入',
      's.copyCmd': '复制启动命令',
      's.reset': '恢复默认',
      's.modeFull': '完整',
      's.modeCompact': '精简',
      'peek.clickOverview': '点击展开总览与双轨构成',
      'peek.clickSpeed': '点击展开模型速度对比',
      'peek.clickRequests': '点击展开实时请求明细',
      'peek.clickQuota': '点击展开额度池与多账号',
      'peek.clickCli': '点击触发 CLI 终端会话',
      'toast.budgetApplied': '已更新上下文预算上限',
      'toast.refreshed': '遥测数据已刷新',
      'toast.copied': '已复制到剪贴板',
      'toast.acctSwitched': '已切换活跃账号',
      'toast.hotInjected': '已向桌面窗口发送热注入指令',
      'toast.planSaved': '已更新订阅方案参考配置',
      'toast.cliTriggered': '已在当前项目目录唤起 agy CLI 终端'
    },
    en: {
      'sc.idle': 'Steady chat',
      'sc.streaming': 'Streaming',
      'sc.highCtx': 'High context',
      'sc.lowQuota': 'Fast burn',
      'dock.aux': 'Aux pane',
      'dock.popover': 'Popover',
      'dock.full': 'Full view',
      'theme.dark': 'Dark',
      'theme.light': 'Light',
      'pal.native': 'Native',
      'pal.cobalt': 'Cobalt',
      's.palette': 'Color palette',
      's.paletteDesc': 'Matches Antigravity neutral monochrome by default, with Cobalt as an optional theme',
      's.palNative': 'Native neutral',
      's.palCobalt': 'Cobalt',
      'mob.workbench': 'Workbench',
      'mob.host': 'Host chat & bars',
      'chat.user': 'You',
      'chat.streaming': 'Generating response',
      'chat.placeholder': 'Type a prompt, paste a path, or click any telemetry item below',
      'wb.followFocus': 'Follow focus',
      'wb.outOfFocus': 'Viewing historical session, isolated from active focus',
      'tab.overview': 'Overview',
      'tab.context': 'Context',
      'tab.quota': 'Quota',
      'tab.usage': 'Usage',
      'tab.settings': 'Settings',
      'state.idle': 'Ready',
      'state.streaming': 'Streaming',
      'state.warn': 'High ctx',
      'state.quotaWarn': 'Fast burn',
      'ov.budgetLink': 'Budget',
      'ov.remaining': 'Left',
      'ov.subComp': 'Used 100%',
      'ov.subCache': 'Cache mix',
      'ov.subTrackLabelComp': 'Composition of used context',
      'ov.subTrackLabelCache': 'Fresh input, cache write and cache read share',
      'ov.segSystem': 'System rules',
      'ov.segTools': 'Tools & MCP',
      'ov.segHistory': 'History',
      'ov.segFiles': 'Files & media',
      'ov.segFresh': 'Fresh input',
      'ov.segWrite': 'Cache write',
      'ov.segRead': 'Cache read',
      'ov.kpiSpeed': 'Output speed',
      'ov.kpiCache': 'Cache hit',
      'ov.kpiCost': 'API ref value',
      'ov.kpiQuota': 'Primary pool',
      'ov.pulseTitle': 'Context pulse and step inspector',
      'ov.modeTotal': 'Total',
      'ov.modeDelta': 'Delta',
      'ov.granStep': 'By step',
      'ov.granTurn': 'By turn',
      'ov.overlayLatency': 'Latency',
      'ov.cmpPrevStep': 'vs prev step',
      'ov.cmpPrevTurn': 'vs prev turn',
      'ov.stepModel': 'Model and duration',
      'ov.stepDelta': 'Context delta',
      'ov.stepTools': 'Tools and output',
      'ov.expandTrace': 'Show 5-lane execution trace',
      'ov.collapseTrace': 'Hide 5-lane execution trace',
      'ctx.tabAnatomy': 'Anatomy',
      'ctx.tabAudit': 'Audit trace',
      'ctx.tabBudget': 'Budget & unlock',
      'ctx.searchPlaceholder': 'Filter tools, files or context slices...',
      'ctx.sortTokens': 'By tokens',
      'ctx.sortOrder': 'Chronological',
      'ctx.copySnippet': 'Copy diagnostic snippet',
      'ctx.auditAll': 'All',
      'ctx.auditTrace': 'Trace lanes',
      'ctx.auditEvents': 'Events',
      'ctx.auditFiles': 'Files',
      'ctx.auditCmds': 'Commands',
      'ctx.auditCollab': 'Subagents',
      'ctx.budgetModeUnified': 'Unified budget',
      'ctx.budgetModePerModel': 'Per model',
      'ctx.budgetTitle': 'Context window budget ceiling',
      'ctx.budgetApply': 'Apply budget',
      'ctx.unlockTitle': 'Client unlock status (Gate 3A/3B)',
      'ctx.techDetails': 'Inspect verification metadata',
      'q.activePool': 'Active model quota pool',
      'q.refresh': 'Refresh',
      'q.updated': 'Updated',
      'q.win5h': '5h rolling window',
      'q.win7d': '7d weekly window',
      'q.paceNormal': 'Steady pace',
      'q.paceFast': 'Burning fast',
      'q.resetIn': 'Resets in',
      'q.otherPools': 'Other shared quota pools',
      'q.accountsTitle': 'Accounts and auto-switch',
      'q.activeTag': 'Active',
      'q.switchBtn': 'Switch',
      'q.autoSwitch': 'Auto-switch below threshold',
      'q.autoSwitchDesc': 'Switch to the highest remaining account when 5h pool drops below limit',
      'q.keepaliveTitle': 'Prompt cache keepalive diagnostics',
      'u.scopeCurrent': 'Current session',
      'u.scopeGlobal': 'All sessions',
      'u.srcAll': 'All sources',
      'u.subOverview': 'Overview & heatmap',
      'u.subSpeed': 'Speed comparison',
      'u.subRequests': 'Live requests',
      'u.subCost': 'Cost & plan',
      'u.totalTokens': 'Total tokens',
      'u.todayTokens': 'Today',
      'u.monthTokens': 'This month',
      'u.cacheHit': 'Avg cache hit',
      'u.heatmapTitle': '16-week activity heatmap',
      'u.heatmapHint': 'Click any day to filter top tools and archives',
      'u.clearDay': 'Clear day filter',
      'u.topToolsTitle': 'Frequent tools and session archive',
      'u.reqStep': 'Step',
      'u.reqModel': 'Model',
      'u.reqInOut': 'In / Out',
      'u.reqSpeed': 'Speed',
      'u.reqTtft': 'TTFT',
      'u.reqCost': 'Ref cost',
      'u.costTitle': 'API reference value (not billed)',
      'u.costNote': 'Estimated from public API rates and cache read discounts for efficiency comparison only.',
      'u.subPlanTitle': 'Subscription plan',
      'u.editPlan': 'Edit plan',
      'u.savePlan': 'Save plan',
      'u.formulaTitle': 'View rate table and formula breakdown',
      's.secBars': 'Ambient bars and appearance',
      's.secSafety': 'Quota safety and network',
      's.secDesktop': 'Desktop enhancements',
      's.secDiag': 'Runtime diagnostics',
      's.dockMode': 'Default workbench surface',
      's.dockDesc': 'Where the unified workbench opens when clicking an ambient metric',
      's.showTopbar': 'Show topbar strip',
      's.showTopbarDesc': 'Keeps a minimal wake icon when hidden',
      's.topbarBlocks': 'Topbar items and order (live sync)',
      's.showComposer': 'Show composer status bar',
      's.showComposerDesc': 'Compact runtime, speed, context and quota telemetry near input',
      's.composerPos': 'Composer bar position',
      's.posInline': 'Inside toolbar',
      's.posBelow': 'Below composer',
      's.composerFont': 'Composer bar font size',
      's.composerBlocks': 'Composer items, density and order (live sync)',
      's.showTurnFooter': 'Show micro-stats footer on assistant replies',
      's.autoQuota': 'Auto-refresh quota on timer',
      's.autoQuotaDesc': 'Off by default to prevent high-frequency rate limits',
      's.directApi': 'Allow direct Google API queries',
      's.directApiDesc': 'Off by default; reads exclusively via host Language Server',
      's.nextPrompt': 'Enable next-prompt suggestions',
      's.rehydrate': 'Enable post-compact rehydration hook',
      's.noTun': 'Direct No-TUN local proxy',
      's.chinese': 'Enable zh-CN desktop localization on CDP inject (v2.38.0)',
      's.hotInject': 'Hot-inject topbar now',
      's.copyCmd': 'Copy launch cmd',
      's.reset': 'Reset',
      's.modeFull': 'Full',
      's.modeCompact': 'Compact',
      'peek.clickOverview': 'Open overview and composition',
      'peek.clickSpeed': 'Open model speed comparison',
      'peek.clickRequests': 'Open live request table',
      'peek.clickQuota': 'Open quota pools and accounts',
      'peek.clickCli': 'Launch agy CLI terminal',
      'toast.budgetApplied': 'Context budget ceiling updated',
      'toast.refreshed': 'Telemetry refreshed',
      'toast.copied': 'Copied to clipboard',
      'toast.acctSwitched': 'Switched active account',
      'toast.hotInjected': 'Hot-injection triggered on desktop window',
      'toast.planSaved': 'Subscription plan updated',
      'toast.cliTriggered': 'Launched agy CLI in workspace directory'
    }
  };

  function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || I18N.zh[key] || key;
  }

  /* =========================================================================
     Realistic Multi-Session Dataset (Strict Cross-Session Isolation)
     ========================================================================= */
  const SESSIONS = [
    {
      id: 'e4fe0262-983a-411f-b703-5f0f4bc1481b',
      title: '重构 Context 插件交互架构',
      titleEn: 'Redesign Context plugin interaction',
      model: 'Claude Sonnet 4.5',
      poolName: 'Claude 4.5 / Opus 共享池',
      turns: 6,
      steps: 77,
      usedTokens: 133400,
      limitTokens: 256000,
      sessionTotalTokens: 857200,
      cacheHitPct: 84.2,
      cacheReadTokens: 721600,
      cacheWriteTokens: 48200,
      freshInputTokens: 69400,
      outputTokens: 18000,
      speedTokS: 173,
      avgSpeedTokS: 164,
      ttftSec: 1.42,
      durationSec: 10.4,
      roundCost: 0.042,
      sessionCost: 0.68,
      comp: { system: 18400, tools: 29600, history: 51800, files: 33600 },
      pulseSteps: [
        { step: 68, turn: 4, total: 82400, delta: 9200, ms: 6400, out: 980, tools: 2, model: 'Claude Sonnet 4.5' },
        { step: 69, turn: 4, total: 91800, delta: 9400, ms: 5800, out: 840, tools: 3, model: 'Claude Sonnet 4.5' },
        { step: 70, turn: 5, total: 108500, delta: 16700, ms: 11200, out: 1640, tools: 4, model: 'Claude Sonnet 4.5' },
        { step: 71, turn: 5, total: 115200, delta: 6700, ms: 4900, out: 720, tools: 1, model: 'Claude Sonnet 4.5' },
        { step: 72, turn: 5, total: 98400, delta: -16800, ms: 3200, out: 410, tools: 0, model: 'Claude Sonnet 4.5', event: 'prune' },
        { step: 73, turn: 6, total: 109100, delta: 10700, ms: 7900, out: 1210, tools: 2, model: 'Claude Sonnet 4.5' },
        { step: 74, turn: 6, total: 118600, delta: 9500, ms: 8400, out: 1420, tools: 3, model: 'Claude Sonnet 4.5' },
        { step: 75, turn: 6, total: 124900, delta: 6300, ms: 6100, out: 920, tools: 2, model: 'Claude Sonnet 4.5' },
        { step: 76, turn: 6, total: 129200, delta: 4300, ms: 5300, out: 780, tools: 1, model: 'Claude Sonnet 4.5' },
        { step: 77, turn: 6, total: 133400, delta: 4200, ms: 10400, out: 1800, tools: 3, model: 'Claude Sonnet 4.5' }
      ],
      anatomy: [
        { id: 'a1', name: 'template.html (read_file slice)', source: 'files', tokens: 19400, color: 'var(--seg-files)', snippet: '<!-- 顶部基本单元 0: 模型额度圆环入口 -->\n<button id="badge-quota" class="ag-unit ag-unit-quota">...' },
        { id: 'a2', name: 'Tool & MCP JSON schemas (28 tools)', source: 'tools', tokens: 29600, color: 'var(--seg-tools)', snippet: 'declarations: read_file, edit_file, write_file, run_command, invoke_subagent, call_mcp_tool...' },
        { id: 'a3', name: 'System prompt + user rules + skills', source: 'system', tokens: 18400, color: 'var(--seg-system)', snippet: 'Skills loaded: gemini-frontend-design/SKILL.md (245 lines), context-viewer/SKILL.md (15 lines)...' },
        { id: 'a4', name: 'Assistant reasoning & replies (6 turns)', source: 'history', tokens: 51800, color: 'var(--seg-history)', snippet: 'Turn 1..6 consolidated tool call arguments, diffs and architectural verification notes...' },
        { id: 'a5', name: 'sidecars/live-loader/app.js + ui-server.js', source: 'files', tokens: 14200, color: 'var(--seg-files)', snippet: 'function createUiHandlers(options = {}) { ... app.api("/api/overview", ...) }' }
      ],
      audits: [
        { type: 'events', title: '工具返回体自动裁剪', desc: '步骤 72 裁剪旧版只读输出，释放 16.8K 上下文空间', meta: '-16.8K · 13:31', color: 'var(--ok)' },
        { type: 'files', title: 'docs/v1.0-interaction-redesign.md', desc: '新建完整三层交互架构设计与功能映射文档', meta: '+194 行', color: 'var(--accent)' },
        { type: 'files', title: 'docs/prototype/styles.css', desc: '建立浅/深宿主 Token 与零嵌套细线排版系统', meta: '+780 行', color: 'var(--accent)' },
        { type: 'cmds', title: 'git log -n 15 --oneline plugins/antigravity-context-viewer', desc: '退出码 0 · 审阅 v0.9.3 至 v0.9.11 交互演进记录', meta: '142 ms', color: 'var(--seg-tools)' },
        { type: 'collab', title: 'browser (视觉验收子代理)', desc: '待命 · 用于校验桌面与 390x844 窄屏截图布局', meta: 'idle', color: 'var(--seg-history)' }
      ],
      requests: [
        { step: 77, model: 'Claude Sonnet 4.5', inTok: 133400, cacheRead: 114200, outTok: 1800, speed: 173, ttft: 1.42, dur: 10.4, cost: 0.042 },
        { step: 76, model: 'Claude Sonnet 4.5', inTok: 129200, cacheRead: 111000, outTok: 780, speed: 168, ttft: 1.31, dur: 5.3, cost: 0.028 },
        { step: 75, model: 'Claude Sonnet 4.5', inTok: 124900, cacheRead: 106800, outTok: 920, speed: 162, ttft: 1.48, dur: 6.1, cost: 0.031 },
        { step: 74, model: 'Claude Sonnet 4.5', inTok: 118600, cacheRead: 99400, outTok: 1420, speed: 171, ttft: 1.36, dur: 8.4, cost: 0.038 }
      ]
    },
    {
      id: '91ab74c0-20de-4c88-a411-8892c031f210',
      title: '排查 CDP 端口热注入延迟',
      titleEn: 'Debug CDP port hot-inject latency',
      model: 'Gemini 3.0 Pro',
      poolName: 'Gemini 3 Pro 共享池',
      turns: 3,
      steps: 24,
      usedTokens: 64200,
      limitTokens: 1000000,
      sessionTotalTokens: 214800,
      cacheHitPct: 79.1,
      cacheReadTokens: 169900,
      cacheWriteTokens: 16400,
      freshInputTokens: 22100,
      outputTokens: 6400,
      speedTokS: 218,
      avgSpeedTokS: 205,
      ttftSec: 0.88,
      durationSec: 4.9,
      roundCost: 0.018,
      sessionCost: 0.21,
      comp: { system: 14200, tools: 18800, history: 19600, files: 11600 },
      pulseSteps: [
        { step: 19, turn: 2, total: 38200, delta: 6100, ms: 3400, out: 620, tools: 1, model: 'Gemini 3.0 Pro' },
        { step: 20, turn: 2, total: 44800, delta: 6600, ms: 4100, out: 790, tools: 2, model: 'Gemini 3.0 Pro' },
        { step: 21, turn: 2, total: 49900, delta: 5100, ms: 3600, out: 680, tools: 1, model: 'Gemini 3.0 Pro' },
        { step: 22, turn: 3, total: 56400, delta: 6500, ms: 4200, out: 910, tools: 2, model: 'Gemini 3.0 Pro' },
        { step: 23, turn: 3, total: 60100, delta: 3700, ms: 3900, out: 810, tools: 1, model: 'Gemini 3.0 Pro' },
        { step: 24, turn: 3, total: 64200, delta: 4100, ms: 4900, out: 1040, tools: 2, model: 'Gemini 3.0 Pro' }
      ],
      anatomy: [
        { id: 'b1', name: 'sidecar-live.js (CDP hot-injection)', source: 'files', tokens: 11600, color: 'var(--seg-files)', snippet: 'async function tickSidecarLive(opts) { ... discoverDevToolsPort() ... }' },
        { id: 'b2', name: 'Tool schemas (18 tools)', source: 'tools', tokens: 18800, color: 'var(--seg-tools)', snippet: 'declarations: run_command, read_file, edit_file...' },
        { id: 'b3', name: 'Conversation history (3 turns)', source: 'history', tokens: 19600, color: 'var(--seg-history)', snippet: 'Turn 1..3 CDP WebSocket handshake latency traces...' },
        { id: 'b4', name: 'System instructions', source: 'system', tokens: 14200, color: 'var(--seg-system)', snippet: 'Workspace rules and runtime constraints...' }
      ],
      audits: [
        { type: 'cmds', title: 'node cli.js sidecar:status', desc: '退出码 0 · CDP 端口自动探测耗时从 1.8s 降至 180ms', meta: '184 ms', color: 'var(--ok)' },
        { type: 'files', title: 'sidecar-live.js', desc: '优化冷启动连接超时与陈旧 live-host 自动回收', meta: '+42 / -19', color: 'var(--accent)' }
      ],
      requests: [
        { step: 24, model: 'Gemini 3.0 Pro', inTok: 64200, cacheRead: 51400, outTok: 1040, speed: 218, ttft: 0.88, dur: 4.9, cost: 0.018 },
        { step: 23, model: 'Gemini 3.0 Pro', inTok: 60100, cacheRead: 48200, outTok: 810, speed: 209, ttft: 0.92, dur: 3.9, cost: 0.015 }
      ]
    },
    {
      id: '33d08f11-6b10-49f1-92ae-1102a89c7704',
      title: '多代理并行测试回归',
      titleEn: 'Multi-agent regression sweep',
      model: 'Claude Opus 4.6',
      poolName: 'Claude 4.5 / Opus 共享池',
      turns: 9,
      steps: 112,
      usedTokens: 188600,
      limitTokens: 256000,
      sessionTotalTokens: 1420000,
      cacheHitPct: 91.4,
      cacheReadTokens: 1297800,
      cacheWriteTokens: 54000,
      freshInputTokens: 43200,
      outputTokens: 25000,
      speedTokS: 96,
      avgSpeedTokS: 92,
      ttftSec: 2.15,
      durationSec: 18.2,
      roundCost: 0.114,
      sessionCost: 1.84,
      comp: { system: 21000, tools: 34200, history: 92400, files: 41000 },
      pulseSteps: [
        { step: 107, turn: 8, total: 152000, delta: 12400, ms: 14100, out: 1320, tools: 4, model: 'Claude Opus 4.6' },
        { step: 108, turn: 8, total: 164800, delta: 12800, ms: 15800, out: 1510, tools: 5, model: 'Claude Opus 4.6' },
        { step: 109, turn: 9, total: 173200, delta: 8400, ms: 11900, out: 1120, tools: 3, model: 'Claude Opus 4.6' },
        { step: 110, turn: 9, total: 179400, delta: 6200, ms: 13200, out: 1260, tools: 2, model: 'Claude Opus 4.6' },
        { step: 111, turn: 9, total: 184100, delta: 4700, ms: 16400, out: 1580, tools: 4, model: 'Claude Opus 4.6' },
        { step: 112, turn: 9, total: 188600, delta: 4500, ms: 18200, out: 1740, tools: 3, model: 'Claude Opus 4.6' }
      ],
      anatomy: [
        { id: 'c1', name: 'Conversation & subagent transcripts (9 turns)', source: 'history', tokens: 92400, color: 'var(--seg-history)', snippet: 'Subagent worker reports from 45 test suites...' },
        { id: 'c2', name: 'Test suite files & fixtures', source: 'files', tokens: 41000, color: 'var(--seg-files)', snippet: 'meter-settings-persistence.test.js, sidecar-live.test.js...' },
        { id: 'c3', name: 'MCP & builtin schemas', source: 'tools', tokens: 34200, color: 'var(--seg-tools)', snippet: '32 registered tools across workspace...' },
        { id: 'c4', name: 'System & skills', source: 'system', tokens: 21000, color: 'var(--seg-system)', snippet: 'System policies & custom rules...' }
      ],
      audits: [
        { type: 'collab', title: 'test-runner-1 / test-runner-2', desc: '并行执行 45 组回归测试套件，全部通过', meta: 'completed', color: 'var(--ok)' },
        { type: 'events', title: '上下文逼近 75% 预警线', desc: '建议完成当前里程碑后开启新会话或执行 /compact', meta: '73.7%', color: 'var(--warn)' }
      ],
      requests: [
        { step: 112, model: 'Claude Opus 4.6', inTok: 188600, cacheRead: 172400, outTok: 1740, speed: 96, ttft: 2.15, dur: 18.2, cost: 0.114 },
        { step: 111, model: 'Claude Opus 4.6', inTok: 184100, cacheRead: 169100, outTok: 1580, speed: 93, ttft: 2.08, dur: 16.4, cost: 0.106 }
      ]
    }
  ];

  const ACCOUNTS = [
    { id: 'acc-1', email: 'xing***@gmail.com', tier: 'Google AI Ultra', pool5h: 84, pool7d: 87, reset5h: '3h 18m', reset7d: '4d 11h' },
    { id: 'acc-2', email: 'work***@company.dev', tier: 'Google AI Pro', pool5h: 96, pool7d: 72, reset5h: '4h 42m', reset7d: '2d 05h' },
    { id: 'acc-3', email: 'lab***@gmail.com', tier: 'Standard', pool5h: 41, pool7d: 64, reset5h: '1h 09m', reset7d: '5d 18h' }
  ];

  const OTHER_POOLS = [
    { id: 'pool-gemini', name: 'Gemini 3 Pro / Flash 共享池', pct5h: 92, pct7d: 94, reset5h: '4h 10m', reset7d: '6d 02h', models: ['Gemini 3.0 Pro', 'Gemini 3.0 Flash', 'Gemini 2.5 Pro'] },
    { id: 'pool-gpt', name: 'GPT-OSS / 外部兼容池', pct5h: 100, pct7d: 89, reset5h: '5h 00m', reset7d: '3d 14h', models: ['GPT-OSS 120B'] }
  ];

  const HEATMAP_DATA = (() => {
    const out = [];
    const baseDate = new Date('2026-12-07T00:00:00Z');
    for (let i = 111; i >= 0; i--) {
      const d = new Date(baseDate.getTime() - i * 86400000);
      const iso = d.toISOString().slice(0, 10);
      const seed = (i * 37 + 13) % 19;
      const lvl = seed === 0 ? 0 : (seed < 5 ? 1 : (seed < 11 ? 2 : (seed < 16 ? 3 : 4)));
      const tokens = lvl === 0 ? 0 : lvl * 145000 + ((i * 9137) % 95000);
      out.push({ date: iso, lvl, tokens });
    }
    return out;
  })();

  /* =========================================================================
     Reactive Application State
     ========================================================================= */
  const state = {
    lang: 'zh',
    theme: 'dark',
    palette: 'native', // native (default) | cobalt (optional)
    dockMode: 'aux', // aux | popover | full
    popoverOpen: true,
    mobileStage: 'workbench', // workbench | host
    scenario: 'idle', // idle | streaming | high_ctx | low_quota
    focusedSessionId: SESSIONS[0].id,
    selectedSessionId: SESSIONS[0].id,
    activeAccountId: 'acc-1',
    wbTab: 'overview', // overview | context | quota | usage | settings

    // Sub-view states
    subtrackMode: 'comp', // comp | cache
    pulseMode: 'total', // total | delta
    pulseGran: 'step', // step | turn
    pulseOverlayLatency: false,
    pulseSelectedIdx: null,
    cmpBaseline: 'prev_step', // prev_step | prev_turn
    traceExpanded: false,

    ctxSubTab: 'anatomy', // anatomy | audit | budget
    anatomyQuery: '',
    anatomySort: 'tokens',
    anatomySelectedId: 'a1',
    auditFilter: 'all',
    budgetMode: 'unified',
    budgetModel: 'Claude Sonnet 4.5',
    budgetDraftTokens: 256000,
    budgetTechOpen: false,

    expandedPools: {},
    autoSwitchEnabled: true,
    autoSwitchThreshold: 15,
    keepaliveOpen: false,

    usageScope: 'current', // current | global
    usageSource: 'all', // all | desktop | cli
    usageSubTab: 'overview', // overview | speed | requests | cost
    selectedHeatmapDay: null,
    selectedReqStep: null,
    editingPlan: false,
    planMonthlyUsd: 20,
    planCurrency: 'USD',
    costFormulaOpen: false,

    // Settings (Single Source of Truth -> live-bound to Topbar & Composer Bar)
    settings: {
      showTopbar: true,
      topbarQuotaWindow: 'auto', // auto | 5h | weekly | both
      topbarOrder: ['quota', 'context', 'speed', 'tokens', 'cli'],
      topbarHidden: ['cli'],
      showComposer: true,
      composerPos: 'inline', // inline | below
      composerFontSize: 13,
      composerOrder: ['status', 'speed', 'tokens', 'context', 'quota'],
      composerHidden: [],
      composerCompact: { speed: false, quota: false },
      showTurnFooter: true,
      autoQuotaRefresh: false,
      autoQuotaInterval: 30,
      directGoogleApi: false,
      nextPrompt: false,
      rehydrate: true,
      noTun: false,
      cdpChinese: true
    },

    // Peek card state
    peekVisible: false,
    peekKey: null,
    peekAnchorEl: null,
    peekTimer: null,
    peekHideTimer: null,
    overflowOpen: false
  };

  /* =========================================================================
     Helpers & Derived Live Telemetry
     ========================================================================= */
  function fmtK(n) {
    const v = Number(n);
    if (!Number.isFinite(v)) return '--';
    const abs = Math.abs(v);
    const sign = v < 0 ? '-' : '';
    if (abs >= 1e9) return `${sign}${(abs / 1e9).toFixed(2)}B`;
    if (abs >= 1e6) return `${sign}${(abs / 1e6).toFixed(2)}M`;
    if (abs >= 1e3) return `${sign}${(abs / 1e3).toFixed(1)}K`;
    return `${sign}${Math.round(abs)}`;
  }

  function getSession(id = state.selectedSessionId) {
    return SESSIONS.find((s) => s.id === id) || SESSIONS[0];
  }

  function getActiveAccount() {
    return ACCOUNTS.find((a) => a.id === state.activeAccountId) || ACCOUNTS[0];
  }

  function getLiveMetrics(session = getSession()) {
    const isFocused = session.id === state.focusedSessionId;
    const acct = getActiveAccount();
    let used = session.usedTokens;
    const limit = session.limitTokens;
    let speed = session.speedTokS;
    let ttft = session.ttftSec;
    let runtime = 'idle';
    let q5h = acct.pool5h;
    let q7d = acct.pool7d;
    let paceFast = false;

    if (isFocused) {
      if (state.scenario === 'streaming') {
        runtime = 'streaming';
        speed = 186;
        ttft = 1.18;
        used = Math.min(limit, session.usedTokens + 4800);
      } else if (state.scenario === 'high_ctx') {
        runtime = 'warn';
        used = Math.round(limit * 0.861);
      } else if (state.scenario === 'low_quota') {
        runtime = 'quotaWarn';
        q5h = 18;
        q7d = 46;
        paceFast = true;
      }
    }

    const pct = Math.min(100, (used / Math.max(1, limit)) * 100);
    const rem = Math.max(0, limit - used);
    const ctxSeverity = pct >= 90 ? 'danger' : (pct >= 75 ? 'warn' : 'ok');
    const minQ = Math.min(q5h, q7d);
    const quotaSeverity = minQ <= 20 ? 'danger' : (minQ <= 40 || paceFast ? 'warn' : 'ok');

    return {
      session,
      acct,
      used,
      limit,
      rem,
      pct,
      speed,
      ttft,
      runtime,
      q5h,
      q7d,
      paceFast,
      ctxSeverity,
      quotaSeverity
    };
  }

  function toast(msg) {
    const stack = $('toast-stack');
    if (!stack) return;
    const el = document.createElement('div');
    el.className = 'toast-item';
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => el.remove(), 2200);
  }

  function ringSvg(pct, size = 16, r = 5.8, stroke = 1.9) {
    const c = 2 * Math.PI * r;
    const clamped = Math.max(0, Math.min(100, pct));
    const offset = c * (1 - clamped / 100);
    const half = size / 2;
    return `
      <svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" aria-hidden="true">
        <circle class="ag-tb-ring-track" cx="${half}" cy="${half}" r="${r}" fill="none" stroke-width="${stroke}"></circle>
        <circle class="ag-tb-ring-fill" cx="${half}" cy="${half}" r="${r}" fill="none" stroke-width="${stroke}"
          stroke-linecap="round" transform="rotate(-90 ${half} ${half})"
          stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}"></circle>
      </svg>
    `;
  }

  /* =========================================================================
     Tier 1A: Topbar Micro-Units Renderer
     ========================================================================= */
  function formatQuotaTopbar(m) {
    const mode = state.settings.topbarQuotaWindow;
    if (mode === 'both') return `5h ${m.q5h}% · 7d ${m.q7d}%`;
    if (mode === 'weekly') return `7d ${m.q7d}%`;
    if (mode === '5h') return `5h ${m.q5h}%`;
    return m.q5h <= m.q7d ? `5h ${m.q5h}%` : `7d ${m.q7d}%`;
  }

  function renderTopbar() {
    const host = $('ag-topbar-strip');
    if (!host) return;
    const m = getLiveMetrics(getSession(state.focusedSessionId));
    const s = state.settings;

    if (!s.showTopbar) {
      host.innerHTML = `
        <button type="button" class="ag-tb-unit" data-unit-key="context" data-peek-source="topbar" aria-label="Wake Context Viewer">
          <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M10 11.5l3.2-3.2"/><path d="M3.4 15.8a8 8 0 1 1 13.2 0"/>
          </svg>
        </button>
      `;
      return;
    }

    const visible = s.topbarOrder.filter((k) => !s.topbarHidden.includes(k));
    const units = visible.map((k) => {
      if (k === 'quota') {
        const sev = m.quotaSeverity !== 'ok' ? ` is-${m.quotaSeverity}` : '';
        const isAct = state.wbTab === 'quota' ? ' is-active' : '';
        return `
          <button type="button" class="ag-tb-unit${sev}${isAct}" data-unit-key="quota" data-peek-source="topbar">
            ${ringSvg(Math.min(m.q5h, m.q7d), 16, 5.6, 1.85)}
            <span>${esc(formatQuotaTopbar(m))}</span>
          </button>
        `;
      }
      if (k === 'context') {
        const sev = m.ctxSeverity !== 'ok' ? ` is-${m.ctxSeverity}` : '';
        const isAct = (state.wbTab === 'overview' || state.wbTab === 'context') ? ' is-active' : '';
        return `
          <button type="button" class="ag-tb-unit${sev}${isAct}" data-unit-key="context" data-peek-source="topbar">
            ${ringSvg(m.pct, 16, 5.6, 1.85)}
            <span>${esc(fmtK(m.used))}</span>
            <span class="ag-tb-sub">${m.pct.toFixed(0)}%</span>
          </button>
        `;
      }
      if (k === 'speed') {
        const isAct = (state.wbTab === 'usage' && state.usageSubTab === 'speed') ? ' is-active' : '';
        const icon = m.runtime === 'streaming'
          ? `<svg class="ag-hourglass-pulse" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 2.5h8M4 13.5h8M4.8 2.5c0 2.8 3.2 4.6 3.2 5.5s-3.2 2.7-3.2 5.5M11.2 2.5c0 2.8-3.2 4.6-3.2 5.5s3.2 2.7 3.2 5.5"/></svg>`
          : `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.2 1.8 3.8 9h4.2l-1.2 5.2L12.2 7H8l1.2-5.2Z"/></svg>`;
        return `
          <button type="button" class="ag-tb-unit${isAct}" data-unit-key="speed" data-peek-source="topbar">
            ${icon}
            <span>${m.speed} tok/s</span>
          </button>
        `;
      }
      if (k === 'tokens') {
        const isAct = (state.wbTab === 'usage' && state.usageSubTab !== 'speed') ? ' is-active' : '';
        return `
          <button type="button" class="ag-tb-unit${isAct}" data-unit-key="tokens" data-peek-source="topbar">
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 13V9M8 13V4.5M12.5 13V7"/></svg>
            <span>${esc(fmtK(m.session.sessionTotalTokens))}</span>
          </button>
        `;
      }
      if (k === 'cli') {
        return `
          <button type="button" class="ag-tb-unit" data-unit-key="cli" data-peek-source="topbar">
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 5 6.8 8l-3.3 3M8.5 11.5h4"/></svg>
            <span>CLI</span>
          </button>
        `;
      }
      return '';
    });

    units.push(`
      <button type="button" class="ag-tb-unit" id="btn-topbar-overflow" aria-label="More views" aria-expanded="${state.overflowOpen ? 'true' : 'false'}">
        <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true">
          <circle cx="3.5" cy="8" r="1.2"></circle>
          <circle cx="8" cy="8" r="1.2"></circle>
          <circle cx="12.5" cy="8" r="1.2"></circle>
        </svg>
      </button>
    `);

    host.innerHTML = units.join('');
  }

  /* =========================================================================
     Tier 1B & 1C: Composer Status Bar + Turn Footer Micro-Stats
     ========================================================================= */
  function renderComposerBar() {
    const inlineSlot = $('composer-bar-slot-inline');
    const belowSlot = $('composer-bar-slot-below');
    if (!inlineSlot || !belowSlot) return;

    document.documentElement.style.setProperty('--csb-font-size', `${state.settings.composerFontSize}px`);

    if (!state.settings.showComposer) {
      inlineSlot.innerHTML = '';
      belowSlot.innerHTML = '';
      belowSlot.hidden = true;
      return;
    }

    const m = getLiveMetrics(getSession(state.focusedSessionId));
    const s = state.settings;
    const visible = s.composerOrder.filter((k) => !s.composerHidden.includes(k));

    const parts = visible.map((k) => {
      if (k === 'status') {
        const dotCls = m.runtime === 'streaming'
          ? 'is-streaming'
          : (m.runtime === 'warn' || m.runtime === 'quotaWarn' ? 'is-warn' : '');
        const label = t(`state.${m.runtime}`);
        return `
          <button type="button" class="ag-csb-unit" data-unit-key="status" data-peek-source="composer">
            <span class="csb-dot ${dotCls}" aria-hidden="true"></span>
            <span>${esc(label)}</span>
          </button>
        `;
      }
      if (k === 'speed') {
        const compact = Boolean(s.composerCompact.speed);
        const txt = compact
          ? `${m.speed} tok/s`
          : (state.lang === 'en'
            ? `${m.session.turns}t ${m.session.steps}s · ${m.speed} tok/s`
            : `${m.session.turns}轮${m.session.steps}步 · ${m.speed} tok/s`);
        return `
          <button type="button" class="ag-csb-unit" data-unit-key="speed" data-peek-source="composer">
            <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="8.5" r="5.3"/><path d="M8 6v2.7l1.8 1"/><path d="M6.5 1.8h3"/></svg>
            <span>${esc(txt)}</span>
          </button>
        `;
      }
      if (k === 'tokens') {
        const txt = state.lang === 'en'
          ? `${fmtK(m.session.sessionTotalTokens)} · ${m.session.cacheHitPct.toFixed(0)}% cache`
          : `${fmtK(m.session.sessionTotalTokens)} · 缓存 ${m.session.cacheHitPct.toFixed(0)}%`;
        return `
          <button type="button" class="ag-csb-unit" data-unit-key="tokens" data-peek-source="composer">
            <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="8" cy="4" rx="5.2" ry="2"/><path d="M2.8 4v8c0 1.1 2.3 2 5.2 2s5.2-.9 5.2-2V4"/><path d="M2.8 8c0 1.1 2.3 2 5.2 2s5.2-.9 5.2-2"/></svg>
            <span>${esc(txt)}</span>
          </button>
        `;
      }
      if (k === 'context') {
        const sev = m.ctxSeverity !== 'ok' ? ` is-${m.ctxSeverity}` : '';
        return `
          <button type="button" class="ag-csb-unit${sev}" data-unit-key="context" data-peek-source="composer">
            ${ringSvg(m.pct, 14, 4.9, 1.8)}
            <span>${m.pct.toFixed(0)}%</span>
          </button>
        `;
      }
      if (k === 'quota') {
        const sev = m.quotaSeverity !== 'ok' ? ` is-${m.quotaSeverity}` : '';
        const compact = Boolean(s.composerCompact.quota);
        const paceTxt = m.paceFast ? ` · ${t('q.paceFast')}` : '';
        const txt = compact ? `5h ${m.q5h}% · 7d ${m.q7d}%` : `5h ${m.q5h}% · 7d ${m.q7d}%${paceTxt}`;
        return `
          <button type="button" class="ag-csb-unit${sev}" data-unit-key="quota" data-peek-source="composer">
            ${ringSvg(Math.min(m.q5h, m.q7d), 14, 4.9, 1.8)}
            <span>${esc(txt)}</span>
          </button>
        `;
      }
      return '';
    });

    const barHtml = `<div class="ag-composer-bar" role="toolbar" aria-label="Composer telemetry">${parts.join('')}</div>`;
    if (s.composerPos === 'below') {
      inlineSlot.innerHTML = '';
      belowSlot.innerHTML = barHtml;
      belowSlot.hidden = false;
    } else {
      belowSlot.innerHTML = '';
      belowSlot.hidden = true;
      inlineSlot.innerHTML = barHtml;
    }
  }

  function renderHostChatChrome() {
    const focused = getSession(state.focusedSessionId);
    const m = getLiveMetrics(focused);
    const convTitle = state.lang === 'en' ? focused.titleEn : focused.title;
    if ($('ide-titlebar-conv')) $('ide-titlebar-conv').textContent = convTitle;
    if ($('composer-model-label')) $('composer-model-label').textContent = focused.model;
    if ($('chat-model-1')) $('chat-model-1').textContent = focused.model;
    if ($('chat-model-2')) $('chat-model-2').textContent = focused.model;
    if ($('chat-stream-indicator')) $('chat-stream-indicator').hidden = m.runtime !== 'streaming';

    const showTf = state.settings.showTurnFooter;
    const tf1 = $('turn-footer-1');
    const tf2 = $('turn-footer-2');
    if (tf1) {
      tf1.hidden = !showTf;
      tf1.textContent = state.lang === 'en'
        ? `171 tok/s · TTFT 1.36s · 1.4K out · 83% cache`
        : `171 tok/s · 首字 1.36s · 1.4K 输出 · 缓存 83%`;
    }
    if (tf2) {
      tf2.hidden = !showTf;
      tf2.textContent = state.lang === 'en'
        ? `${m.speed} tok/s · TTFT ${m.ttft.toFixed(2)}s · 1.8K out · ${focused.cacheHitPct.toFixed(0)}% cache`
        : `${m.speed} tok/s · 首字 ${m.ttft.toFixed(2)}s · 1.8K 输出 · 缓存 ${focused.cacheHitPct.toFixed(0)}%`;
    }
  }

  /* =========================================================================
     Tier 2: Single Shared Quick Peek Card
     ========================================================================= */
  function buildPeekHtml(unitKey) {
    const m = getLiveMetrics(getSession(state.focusedSessionId));
    const s = m.session;

    if (unitKey === 'context' || unitKey === 'status') {
      const sevCls = m.ctxSeverity !== 'ok' ? `is-${m.ctxSeverity}` : '';
      const totalC = s.comp.system + s.comp.tools + s.comp.history + s.comp.files;
      const pSys = ((s.comp.system / totalC) * 100).toFixed(1);
      const pTool = ((s.comp.tools / totalC) * 100).toFixed(1);
      const pHist = ((s.comp.history / totalC) * 100).toFixed(1);
      const pFile = ((s.comp.files / totalC) * 100).toFixed(1);
      return `
        <div class="peek-head">
          <span class="peek-title">${esc(state.lang === 'en' ? 'Context window' : '当前上下文水位')}</span>
          <span class="peek-primary ${sevCls}">${m.pct.toFixed(1)}%</span>
        </div>
        <div class="peek-track">
          <span class="peek-track-seg" style="width:${pSys}%;background:var(--seg-system)"></span>
          <span class="peek-track-seg" style="width:${pTool}%;background:var(--seg-tools)"></span>
          <span class="peek-track-seg" style="width:${pHist}%;background:var(--seg-history)"></span>
          <span class="peek-track-seg" style="width:${pFile}%;background:var(--seg-files)"></span>
        </div>
        <div class="peek-rows">
          <div class="peek-row"><span class="peek-k">${esc(state.lang === 'en' ? 'Used / Ceiling' : '已用 / 预算上限')}</span><span class="peek-v">${fmtK(m.used)} / ${fmtK(m.limit)}</span></div>
          <div class="peek-row"><span class="peek-k">${esc(state.lang === 'en' ? 'Remaining' : '剩余可用空间')}</span><span class="peek-v">${fmtK(m.rem)}</span></div>
          <div class="peek-row"><span class="peek-k">${esc(state.lang === 'en' ? 'Status' : '运行状态')}</span><span class="peek-v">${esc(t(`state.${m.runtime}`))} · ${esc(s.model)}</span></div>
        </div>
        <div class="peek-foot"><span>${esc(t('peek.clickOverview'))}</span><span>→</span></div>
      `;
    }

    if (unitKey === 'speed') {
      return `
        <div class="peek-head">
          <span class="peek-title">${esc(state.lang === 'en' ? 'Streaming throughput' : '输出速度与耗时')}</span>
          <span class="peek-primary">${m.speed} tok/s</span>
        </div>
        <div class="peek-rows">
          <div class="peek-row"><span class="peek-k">${esc(state.lang === 'en' ? 'Time to first token' : '首字延迟 TTFT')}</span><span class="peek-v">${m.ttft.toFixed(2)}s</span></div>
          <div class="peek-row"><span class="peek-k">${esc(state.lang === 'en' ? 'Session average' : '会话平均速率')}</span><span class="peek-v">${s.avgSpeedTokS} tok/s</span></div>
          <div class="peek-row"><span class="peek-k">${esc(state.lang === 'en' ? 'Last turn duration' : '本轮总耗时')}</span><span class="peek-v">${s.durationSec.toFixed(1)}s · ${s.turns}t ${s.steps}s</span></div>
        </div>
        <div class="peek-foot"><span>${esc(t('peek.clickSpeed'))}</span><span>→</span></div>
      `;
    }

    if (unitKey === 'tokens') {
      const tot = s.freshInputTokens + s.cacheWriteTokens + s.cacheReadTokens;
      const pFresh = ((s.freshInputTokens / tot) * 100).toFixed(1);
      const pWrite = ((s.cacheWriteTokens / tot) * 100).toFixed(1);
      const pRead = ((s.cacheReadTokens / tot) * 100).toFixed(1);
      return `
        <div class="peek-head">
          <span class="peek-title">${esc(state.lang === 'en' ? 'Session tokens & cache' : '会话用量与缓存命中')}</span>
          <span class="peek-primary">${fmtK(s.sessionTotalTokens)}</span>
        </div>
        <div class="peek-track">
          <span class="peek-track-seg" style="width:${pRead}%;background:var(--seg-read)"></span>
          <span class="peek-track-seg" style="width:${pWrite}%;background:var(--seg-write)"></span>
          <span class="peek-track-seg" style="width:${pFresh}%;background:var(--seg-fresh)"></span>
        </div>
        <div class="peek-rows">
          <div class="peek-row"><span class="peek-k">${esc(state.lang === 'en' ? 'Cache hit ratio' : '缓存命中率')}</span><span class="peek-v">${s.cacheHitPct.toFixed(1)}% (${fmtK(s.cacheReadTokens)})</span></div>
          <div class="peek-row"><span class="peek-k">${esc(state.lang === 'en' ? 'Fresh / Write' : '新增输入 / 写缓存')}</span><span class="peek-v">${fmtK(s.freshInputTokens)} / ${fmtK(s.cacheWriteTokens)}</span></div>
          <div class="peek-row"><span class="peek-k">${esc(state.lang === 'en' ? 'API reference est.' : '参考估值 (非实付)')}</span><span class="peek-v">$${s.sessionCost.toFixed(2)}</span></div>
        </div>
        <div class="peek-foot"><span>${esc(t('peek.clickRequests'))}</span><span>→</span></div>
      `;
    }

    if (unitKey === 'quota') {
      const sevCls = m.quotaSeverity !== 'ok' ? `is-${m.quotaSeverity}` : 'is-ok';
      return `
        <div class="peek-head">
          <span class="peek-title">${esc(s.poolName)}</span>
          <span class="peek-primary ${sevCls}">${m.q5h}%</span>
        </div>
        <div class="peek-track">
          <span class="peek-track-seg" style="width:${m.q5h}%;background:${m.q5h <= 25 ? 'var(--danger)' : 'var(--ok)'}"></span>
        </div>
        <div class="peek-rows">
          <div class="peek-row"><span class="peek-k">${esc(t('q.win5h'))}</span><span class="peek-v">${m.q5h}% · ${esc(m.acct.reset5h)}</span></div>
          <div class="peek-row"><span class="peek-k">${esc(t('q.win7d'))}</span><span class="peek-v">${m.q7d}% · ${esc(m.acct.reset7d)}</span></div>
          <div class="peek-row"><span class="peek-k">${esc(state.lang === 'en' ? 'Active account' : '当前活跃账号')}</span><span class="peek-v">${esc(m.acct.email)}</span></div>
        </div>
        <div class="peek-foot"><span>${esc(t('peek.clickQuota'))}</span><span>→</span></div>
      `;
    }

    return `
      <div class="peek-head">
        <span class="peek-title">Antigravity CLI</span>
        <span class="peek-primary">agy</span>
      </div>
      <div class="peek-rows">
        <div class="peek-row"><span class="peek-k">Workspace</span><span class="peek-v">antigravity-plugins</span></div>
      </div>
      <div class="peek-foot"><span>${esc(t('peek.clickCli'))}</span><span>→</span></div>
    `;
  }

  function positionPeekCard(anchorEl, source) {
    const card = $('shared-peek-card');
    if (!card || !anchorEl) return;
    const rect = anchorEl.getBoundingClientRect();
    const cardW = Math.min(348, Math.max(244, card.offsetWidth || 276));
    const cardH = card.offsetHeight || 168;
    const pad = 12;

    let left = rect.left + rect.width / 2 - cardW / 2;
    left = Math.max(pad, Math.min(window.innerWidth - cardW - pad, left));

    let top;
    if (source === 'composer') {
      top = rect.top - cardH - 10;
      if (top < pad) top = rect.bottom + 10;
    } else {
      top = rect.bottom + 8;
      if (top + cardH > window.innerHeight - pad) top = rect.top - cardH - 8;
    }

    card.style.left = `${Math.round(left)}px`;
    card.style.top = `${Math.round(top)}px`;
  }

  function showPeek(anchorEl, unitKey, source) {
    if (state.peekHideTimer) {
      clearTimeout(state.peekHideTimer);
      state.peekHideTimer = null;
    }
    const card = $('shared-peek-card');
    if (!card || !anchorEl) return;
    const run = () => {
      state.peekVisible = true;
      state.peekKey = unitKey;
      state.peekAnchorEl = anchorEl;
      card.innerHTML = buildPeekHtml(unitKey);
      card.setAttribute('data-visible', 'true');
      card.setAttribute('aria-hidden', 'false');
      positionPeekCard(anchorEl, source);
    };

    if (state.peekVisible) {
      run();
    } else {
      if (state.peekTimer) clearTimeout(state.peekTimer);
      state.peekTimer = setTimeout(run, 160);
    }
  }

  function hidePeek(immediate = false) {
    if (state.peekTimer) {
      clearTimeout(state.peekTimer);
      state.peekTimer = null;
    }
    const doHide = () => {
      const card = $('shared-peek-card');
      state.peekVisible = false;
      state.peekKey = null;
      state.peekAnchorEl = null;
      if (card) {
        card.setAttribute('data-visible', 'false');
        card.setAttribute('aria-hidden', 'true');
      }
    };
    if (immediate) {
      doHide();
    } else {
      if (state.peekHideTimer) clearTimeout(state.peekHideTimer);
      state.peekHideTimer = setTimeout(doHide, 90);
    }
  }

  /* =========================================================================
     Unified Routing (From Topbar / Composer / Turn Footer / KPI cells)
     ========================================================================= */
  function routeToView(tab, opts = {}) {
    hidePeek(true);
    closeOverflow();
    state.wbTab = tab;
    if (opts.ctxSubTab) state.ctxSubTab = opts.ctxSubTab;
    if (opts.usageSubTab) state.usageSubTab = opts.usageSubTab;
    if (opts.reqStep) state.selectedReqStep = opts.reqStep;
    if (state.dockMode === 'popover') state.popoverOpen = true;
    if (window.innerWidth <= 820) state.mobileStage = 'workbench';
    renderAll();
  }

  function handleUnitClick(unitKey) {
    if (unitKey === 'cli') {
      hidePeek(true);
      toast(t('toast.cliTriggered'));
      return;
    }
    if (unitKey === 'quota') return routeToView('quota');
    if (unitKey === 'speed') return routeToView('usage', { usageSubTab: 'speed' });
    if (unitKey === 'tokens') return routeToView('usage', { usageSubTab: 'requests' });
    return routeToView('overview');
  }

  /* =========================================================================
     Tier 3: Workbench Shell Header & 5 Unified Views
     ========================================================================= */
  function renderWorkbenchChrome() {
    const sel = $('wb-session-select');
    if (sel) {
      sel.innerHTML = SESSIONS.map((s) => {
        const lbl = state.lang === 'en' ? s.titleEn : s.title;
        const suffix = s.id === state.focusedSessionId ? (state.lang === 'en' ? ' (Focus)' : ' (当前焦点)') : '';
        return `<option value="${esc(s.id)}"${s.id === state.selectedSessionId ? ' selected' : ''}>${esc(lbl + suffix)}</option>`;
      }).join('');
    }

    const notice = $('wb-scope-notice');
    if (notice) {
      notice.hidden = state.selectedSessionId === state.focusedSessionId;
      const txt = $('wb-scope-notice-text');
      if (txt) txt.textContent = t('wb.outOfFocus');
    }

    const m = getLiveMetrics();
    if ($('tab-metric-overview')) $('tab-metric-overview').textContent = `${m.pct.toFixed(0)}%`;
    if ($('tab-metric-quota')) $('tab-metric-quota').textContent = `${m.q5h}%`;

    document.querySelectorAll('.wb-tab').forEach((btn) => {
      const active = btn.getAttribute('data-wb-tab') === state.wbTab;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    ['overview', 'context', 'quota', 'usage', 'settings'].forEach((name) => {
      const pane = $(`view-${name}`);
      if (!pane) return;
      const active = name === state.wbTab;
      pane.hidden = !active;
      pane.classList.toggle('is-active', active);
    });

    const shell = $('workbench-shell');
    if (shell) {
      shell.setAttribute('data-popover-open', state.popoverOpen ? 'true' : 'false');
    }
    const root = $('proto-root');
    if (root) root.setAttribute('data-dock', state.dockMode);
    const win = $('ide-window');
    if (win) win.setAttribute('data-mobile-stage', state.mobileStage);
  }

  /* ---------- VIEW 1: OVERVIEW ---------- */
  function renderOverviewView() {
    const el = $('view-overview');
    if (!el || state.wbTab !== 'overview') return;
    const m = getLiveMetrics();
    const s = m.session;
    const sevCls = m.ctxSeverity !== 'ok' ? `is-${m.ctxSeverity}` : '';

    // Subtrack proportions
    let subSegs = [];
    if (state.subtrackMode === 'comp') {
      const cTot = s.comp.system + s.comp.tools + s.comp.history + s.comp.files;
      subSegs = [
        { lbl: t('ov.segSystem'), val: fmtK(s.comp.system), pct: (s.comp.system / cTot) * 100, color: 'var(--seg-system)' },
        { lbl: t('ov.segTools'), val: fmtK(s.comp.tools), pct: (s.comp.tools / cTot) * 100, color: 'var(--seg-tools)' },
        { lbl: t('ov.segHistory'), val: fmtK(s.comp.history), pct: (s.comp.history / cTot) * 100, color: 'var(--seg-history)' },
        { lbl: t('ov.segFiles'), val: fmtK(s.comp.files), pct: (s.comp.files / cTot) * 100, color: 'var(--seg-files)' }
      ];
    } else {
      const cTot = s.freshInputTokens + s.cacheWriteTokens + s.cacheReadTokens;
      subSegs = [
        { lbl: t('ov.segRead'), val: fmtK(s.cacheReadTokens), pct: (s.cacheReadTokens / cTot) * 100, color: 'var(--seg-read)' },
        { lbl: t('ov.segWrite'), val: fmtK(s.cacheWriteTokens), pct: (s.cacheWriteTokens / cTot) * 100, color: 'var(--seg-write)' },
        { lbl: t('ov.segFresh'), val: fmtK(s.freshInputTokens), pct: (s.freshInputTokens / cTot) * 100, color: 'var(--seg-fresh)' }
      ];
    }

    // Pulse series (step vs turn aggregation)
    const rawPts = s.pulseSteps;
    const pts = state.pulseGran === 'turn'
      ? Object.values(rawPts.reduce((acc, p) => {
          acc[p.turn] = p;
          return acc;
        }, {}))
      : rawPts;
    const selIdx = (state.pulseSelectedIdx !== null && state.pulseSelectedIdx < pts.length)
      ? state.pulseSelectedIdx
      : pts.length - 1;
    const activePt = pts[selIdx] || pts[pts.length - 1];
    const prevPt = pts[Math.max(0, selIdx - 1)] || activePt;
    const cmpDelta = state.cmpBaseline === 'prev_turn'
      ? (activePt.total - (pts[0]?.total || activePt.total))
      : activePt.delta;

    // Build SVG bars
    const svgW = 380;
    const svgH = 104;
    const padL = 6;
    const padR = 6;
    const padT = 10;
    const padB = 22;
    const plotW = svgW - padL - padR;
    const plotH = svgH - padT - padB;
    const maxVal = state.pulseMode === 'delta'
      ? Math.max(...pts.map((p) => Math.abs(p.delta)), 1000)
      : Math.max(...pts.map((p) => p.total), m.limit * 0.65);
    const maxMs = Math.max(...pts.map((p) => p.ms), 1000);
    const stepW = plotW / Math.max(1, pts.length);
    const barW = Math.max(10, Math.min(28, stepW * 0.56));

    const barsSvg = pts.map((p, i) => {
      const val = state.pulseMode === 'delta' ? Math.abs(p.delta) : p.total;
      const h = Math.max(4, (val / maxVal) * plotH);
      const x = padL + i * stepW + (stepW - barW) / 2;
      const y = padT + (plotH - h);
      const isSel = i === selIdx;
      const isNeg = state.pulseMode === 'delta' && p.delta < 0;
      const lbl = state.pulseGran === 'turn' ? `T${p.turn}` : `#${p.step}`;
      return `
        <rect class="pulse-bar${isSel ? ' is-selected' : ''}${isNeg ? ' is-delta-neg' : ''}"
          x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="3"
          data-pulse-idx="${i}"></rect>
        <text class="pulse-axis-lbl" x="${(x + barW / 2).toFixed(1)}" y="${svgH - 4}" text-anchor="middle">${lbl}</text>
      `;
    }).join('');

    let latencyLine = '';
    if (state.pulseOverlayLatency && pts.length > 1) {
      const dStr = pts.map((p, i) => {
        const x = padL + i * stepW + stepW / 2;
        const y = padT + (1 - p.ms / maxMs) * plotH;
        return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
      }).join(' ');
      latencyLine = `<path class="pulse-line" d="${dStr}"></path>`;
    }

    const traceBlock = state.traceExpanded ? `
      <div class="gantt-wrap">
        <div class="gantt-lane"><span class="gantt-lane-name">${esc(state.lang === 'en' ? 'Prompt' : '用户输入')}</span><div class="gantt-track"><span class="gantt-span" style="left:0%;width:6%;background:var(--ok)"></span></div><span class="gantt-ms">0.2s</span></div>
        <div class="gantt-lane"><span class="gantt-lane-name">${esc(state.lang === 'en' ? 'Thinking' : '推理思考')}</span><div class="gantt-track"><span class="gantt-span" style="left:6%;width:18%;background:var(--seg-tools)"></span></div><span class="gantt-ms">1.4s</span></div>
        <div class="gantt-lane"><span class="gantt-lane-name">${esc(state.lang === 'en' ? 'Tools' : '工具调用')}</span><div class="gantt-track"><span class="gantt-span" style="left:24%;width:31%;background:var(--warn)"></span></div><span class="gantt-ms">3.2s</span></div>
        <div class="gantt-lane"><span class="gantt-lane-name">${esc(state.lang === 'en' ? 'Stream' : '正文流式')}</span><div class="gantt-track"><span class="gantt-span" style="left:55%;width:45%;background:var(--accent)"></span></div><span class="gantt-ms">5.6s</span></div>
        <div class="gantt-lane"><span class="gantt-lane-name">${esc(state.lang === 'en' ? 'Subagent' : '子代理')}</span><div class="gantt-track"><span class="gantt-span" style="left:30%;width:16%;background:var(--seg-history)"></span></div><span class="gantt-ms">1.1s</span></div>
      </div>
    ` : '';

    const heroAndKpi = `
      <div>
        <div class="band">
          <div class="ov-meta-line">
            <div class="ov-meta-left">
              <span class="ov-model-name">${esc(s.model)}</span>
              <span>·</span>
              <span class="tabular">${state.lang === 'en' ? `${s.turns} turns · ${s.steps} steps` : `${s.turns} 轮 · ${s.steps} 步`}</span>
            </div>
            <button type="button" class="wb-link-btn" data-jump-tab="context" data-jump-sub="budget">
              ${esc(fmtK(m.limit))} ${esc(t('ov.budgetLink'))} ›
            </button>
          </div>

          <div class="ov-hero-row">
            <div class="ov-hero-num">
              <span class="ov-hero-used">${esc(fmtK(m.used))}</span>
              <span class="ov-hero-limit">/ ${esc(fmtK(m.limit))}</span>
            </div>
            <div class="ov-hero-right">
              <span class="ov-hero-pct ${sevCls}">${m.pct.toFixed(1)}%</span>
              <span class="ov-hero-rem">${esc(t('ov.remaining'))} ${esc(fmtK(m.rem))}</span>
            </div>
          </div>

          <div class="dual-track-block">
            <div class="main-track" aria-label="Context usage track">
              <div class="main-track-fill ${sevCls}" style="width:${m.pct.toFixed(1)}%"></div>
              <span class="track-tick" style="left:75%" title="75%"></span>
              <span class="track-tick" style="left:90%" title="90%"></span>
            </div>

            <div class="sub-track-head">
              <span class="sub-track-label">${esc(state.subtrackMode === 'comp' ? t('ov.subTrackLabelComp') : t('ov.subTrackLabelCache'))}</span>
              <div class="seg-control" role="group">
                <button type="button" class="seg-btn${state.subtrackMode === 'comp' ? ' is-active' : ''}" data-subtrack="comp">${esc(t('ov.subComp'))}</button>
                <button type="button" class="seg-btn${state.subtrackMode === 'cache' ? ' is-active' : ''}" data-subtrack="cache">${esc(t('ov.subCache'))}</button>
              </div>
            </div>

            <div class="sub-track">
              ${subSegs.map((sg) => `<span class="sub-track-seg" style="width:${sg.pct.toFixed(1)}%;background:${sg.color}"></span>`).join('')}
            </div>

            <div class="legend-row">
              ${subSegs.map((sg) => `
                <span class="legend-item">
                  <i class="legend-swatch" style="background:${sg.color}"></i>
                  <span>${esc(sg.lbl)}</span>
                  <span style="color:var(--fg-muted)">${esc(sg.val)}</span>
                </span>
              `).join('')}
            </div>
          </div>
        </div>

        <div class="kpi-strip">
          <button type="button" class="kpi-cell" data-jump-tab="usage" data-jump-sub="speed">
            <span class="kpi-label"><span>${esc(t('ov.kpiSpeed'))}</span><span class="kpi-arrow">→</span></span>
            <span class="kpi-value">${m.speed} tok/s</span>
            <span class="kpi-sub">TTFT ${m.ttft.toFixed(2)}s</span>
          </button>
          <button type="button" class="kpi-cell" data-jump-tab="usage" data-jump-sub="requests">
            <span class="kpi-label"><span>${esc(t('ov.kpiCache'))}</span><span class="kpi-arrow">→</span></span>
            <span class="kpi-value">${s.cacheHitPct.toFixed(1)}%</span>
            <span class="kpi-sub">${fmtK(s.cacheReadTokens)} read</span>
          </button>
          <button type="button" class="kpi-cell" data-jump-tab="usage" data-jump-sub="cost">
            <span class="kpi-label"><span>${esc(t('ov.kpiCost'))}</span><span class="kpi-arrow">→</span></span>
            <span class="kpi-value">$${s.sessionCost.toFixed(2)}</span>
            <span class="kpi-sub">$${s.roundCost.toFixed(3)} ${state.lang === 'en' ? 'turn' : '本轮'}</span>
          </button>
          <button type="button" class="kpi-cell" data-jump-tab="quota">
            <span class="kpi-label"><span>${esc(t('ov.kpiQuota'))}</span><span class="kpi-arrow">→</span></span>
            <span class="kpi-value" style="color:${m.quotaSeverity === 'danger' ? 'var(--danger)' : (m.quotaSeverity === 'warn' ? 'var(--warn)' : 'var(--fg)')}">5h ${m.q5h}%</span>
            <span class="kpi-sub">7d ${m.q7d}% · ${esc(m.acct.reset5h)}</span>
          </button>
        </div>
      </div>
    `;

    const pulseSection = `
      <div class="band">
        <div class="band-head">
          <h2 class="band-title">${esc(t('ov.pulseTitle'))}</h2>
          <span class="band-meta">${esc(state.lang === 'en' ? 'Click bar to inspect' : '点击柱条锁定核对')}</span>
        </div>

        <div class="pulse-controls">
          <div class="pulse-controls-group">
            <div class="seg-control" role="group">
              <button type="button" class="seg-btn${state.pulseMode === 'total' ? ' is-active' : ''}" data-pulse-mode="total">${esc(t('ov.modeTotal'))}</button>
              <button type="button" class="seg-btn${state.pulseMode === 'delta' ? ' is-active' : ''}" data-pulse-mode="delta">${esc(t('ov.modeDelta'))}</button>
            </div>
            <div class="seg-control" role="group">
              <button type="button" class="seg-btn${state.pulseGran === 'step' ? ' is-active' : ''}" data-pulse-gran="step">${esc(t('ov.granStep'))}</button>
              <button type="button" class="seg-btn${state.pulseGran === 'turn' ? ' is-active' : ''}" data-pulse-gran="turn">${esc(t('ov.granTurn'))}</button>
            </div>
          </div>
          <label class="legend-item" style="cursor:pointer;color:var(--fg-muted)">
            <input type="checkbox" id="chk-pulse-latency"${state.pulseOverlayLatency ? ' checked' : ''}>
            <span>${esc(t('ov.overlayLatency'))}</span>
          </label>
        </div>

        <div class="pulse-svg-wrap">
          <svg class="pulse-svg" viewBox="0 0 ${svgW} ${svgH}" preserveAspectRatio="none">
            <line class="pulse-grid-line" x1="${padL}" y1="${padT}" x2="${svgW - padR}" y2="${padT}"></line>
            <line class="pulse-grid-line" x1="${padL}" y1="${padT + plotH / 2}" x2="${svgW - padR}" y2="${padT + plotH / 2}"></line>
            <line class="pulse-grid-line" x1="${padL}" y1="${padT + plotH}" x2="${svgW - padR}" y2="${padT + plotH}"></line>
            ${barsSvg}
            ${latencyLine}
          </svg>
        </div>

        <div class="step-detail-block">
          <div class="step-detail-head">
            <span class="step-detail-title">${state.lang === 'en' ? `Step #${activePt.step} (Turn ${activePt.turn})` : `步骤 #${activePt.step} (第 ${activePt.turn} 轮)`}</span>
            <div class="seg-control" role="group">
              <button type="button" class="seg-btn${state.cmpBaseline === 'prev_step' ? ' is-active' : ''}" data-cmp-base="prev_step">${esc(t('ov.cmpPrevStep'))}</button>
              <button type="button" class="seg-btn${state.cmpBaseline === 'prev_turn' ? ' is-active' : ''}" data-cmp-base="prev_turn">${esc(t('ov.cmpPrevTurn'))}</button>
            </div>
          </div>

          <div class="step-summary-lines">
            <div class="step-kv">
              <span class="step-kv-k">${esc(t('ov.stepModel'))}</span>
              <span class="step-kv-v">${(activePt.ms / 1000).toFixed(1)}s · ${esc(activePt.model.split(' ').slice(0, 2).join(' '))}</span>
            </div>
            <div class="step-kv">
              <span class="step-kv-k">${esc(t('ov.stepDelta'))}</span>
              <span class="step-kv-v ${cmpDelta < 0 ? 'is-down' : 'is-up'}">${cmpDelta >= 0 ? '+' : ''}${fmtK(cmpDelta)} (${fmtK(activePt.total)})</span>
            </div>
            <div class="step-kv">
              <span class="step-kv-k">${esc(t('ov.stepTools'))}</span>
              <span class="step-kv-v">${activePt.tools} tools · ${fmtK(activePt.out)} out</span>
            </div>
          </div>

          <button type="button" class="disclosure-btn" id="btn-toggle-trace" aria-expanded="${state.traceExpanded ? 'true' : 'false'}">
            <svg class="disclosure-chevron" viewBox="0 0 14 14" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 3.5 9 7l-4 3.5"/></svg>
            <span>${esc(state.traceExpanded ? t('ov.collapseTrace') : t('ov.expandTrace'))}</span>
          </button>
          ${traceBlock}
        </div>
      </div>
    `;

    el.innerHTML = `<div class="wb-full-grid">${heroAndKpi}${pulseSection}</div>`;
  }

  /* ---------- VIEW 2: CONTEXT (Anatomy / Audit / Budget) ---------- */
  function renderContextView() {
    const el = $('view-context');
    if (!el || state.wbTab !== 'context') return;
    const m = getLiveMetrics();
    const s = m.session;

    const topBar = `
      <div class="sub-toolbar">
        <div class="seg-control" role="group">
          <button type="button" class="seg-btn${state.ctxSubTab === 'anatomy' ? ' is-active' : ''}" data-ctx-sub="anatomy">${esc(t('ctx.tabAnatomy'))}</button>
          <button type="button" class="seg-btn${state.ctxSubTab === 'audit' ? ' is-active' : ''}" data-ctx-sub="audit">${esc(t('ctx.tabAudit'))}</button>
          <button type="button" class="seg-btn${state.ctxSubTab === 'budget' ? ' is-active' : ''}" data-ctx-sub="budget">${esc(t('ctx.tabBudget'))}</button>
        </div>
        <span class="band-meta">${fmtK(m.used)} / ${fmtK(m.limit)}</span>
      </div>
    `;

    let body = '';
    if (state.ctxSubTab === 'anatomy') {
      const q = state.anatomyQuery.trim().toLowerCase();
      let rows = s.anatomy.filter((a) => !q || a.name.toLowerCase().includes(q) || a.source.toLowerCase().includes(q));
      if (state.anatomySort === 'tokens') rows = [...rows].sort((a, b) => b.tokens - a.tokens);
      const maxTok = Math.max(...rows.map((r) => r.tokens), 1);
      const selected = rows.find((r) => r.id === state.anatomySelectedId) || rows[0] || null;

      body = `
        <div class="band">
          <div class="search-row">
            <input type="search" id="inp-anatomy-search" class="field-input" value="${esc(state.anatomyQuery)}" placeholder="${esc(t('ctx.searchPlaceholder'))}">
            <select id="sel-anatomy-sort" class="field-select">
              <option value="tokens"${state.anatomySort === 'tokens' ? ' selected' : ''}>${esc(t('ctx.sortTokens'))}</option>
              <option value="order"${state.anatomySort === 'order' ? ' selected' : ''}>${esc(t('ctx.sortOrder'))}</option>
            </select>
          </div>
          <div class="anatomy-list">
            ${rows.map((r) => `
              <button type="button" class="anatomy-row${selected && r.id === selected.id ? ' is-selected' : ''}" data-anatomy-id="${esc(r.id)}">
                <div class="anatomy-name-col">
                  <span class="anatomy-name">${esc(r.name)}</span>
                  <span class="anatomy-source">${esc(r.source)}</span>
                </div>
                <div class="anatomy-bar-track">
                  <div class="anatomy-bar-fill" style="width:${((r.tokens / maxTok) * 100).toFixed(0)}%;background:${r.color}"></div>
                </div>
                <span class="anatomy-tokens">${esc(fmtK(r.tokens))}</span>
              </button>
            `).join('')}
          </div>
          ${selected ? `
            <div class="preview-drawer">
              <div class="preview-drawer-head">
                <span class="step-detail-title">${esc(selected.name)}</span>
                <button type="button" class="btn-subtle" id="btn-copy-anatomy" data-copy-text="${esc(selected.snippet)}">${esc(t('ctx.copySnippet'))}</button>
              </div>
              <pre class="preview-code">${esc(selected.snippet)}</pre>
            </div>
          ` : ''}
        </div>
      `;
    } else if (state.ctxSubTab === 'audit') {
      const f = state.auditFilter;
      const items = f === 'all' ? s.audits : s.audits.filter((it) => it.type === f);
      const ganttSection = (f === 'all' || f === 'trace') ? `
        <div class="band">
          <div class="band-head">
            <h2 class="band-title">${esc(state.lang === 'en' ? '5-lane execution timeline' : '5 泳道执行时间线')}</h2>
            <span class="band-meta">10.4s total</span>
          </div>
          <div class="gantt-wrap">
            <div class="gantt-lane"><span class="gantt-lane-name">${esc(state.lang === 'en' ? 'Prompt' : '用户输入')}</span><div class="gantt-track"><span class="gantt-span" style="left:0%;width:6%;background:var(--ok)"></span></div><span class="gantt-ms">0.2s</span></div>
            <div class="gantt-lane"><span class="gantt-lane-name">${esc(state.lang === 'en' ? 'Thinking' : '推理思考')}</span><div class="gantt-track"><span class="gantt-span" style="left:6%;width:18%;background:var(--seg-tools)"></span></div><span class="gantt-ms">1.4s</span></div>
            <div class="gantt-lane"><span class="gantt-lane-name">${esc(state.lang === 'en' ? 'Tools' : '工具调用')}</span><div class="gantt-track"><span class="gantt-span" style="left:24%;width:31%;background:var(--warn)"></span></div><span class="gantt-ms">3.2s</span></div>
            <div class="gantt-lane"><span class="gantt-lane-name">${esc(state.lang === 'en' ? 'Stream' : '正文流式')}</span><div class="gantt-track"><span class="gantt-span" style="left:55%;width:45%;background:var(--accent)"></span></div><span class="gantt-ms">5.6s</span></div>
            <div class="gantt-lane"><span class="gantt-lane-name">${esc(state.lang === 'en' ? 'Subagent' : '子代理')}</span><div class="gantt-track"><span class="gantt-span" style="left:30%;width:16%;background:var(--seg-history)"></span></div><span class="gantt-ms">1.1s</span></div>
          </div>
        </div>
      ` : '';

      body = `
        <div class="band" style="padding-bottom:12px">
          <div class="seg-control" style="flex-wrap:wrap" role="group">
            ${['all', 'trace', 'events', 'files', 'cmds', 'collab'].map((k) => `
              <button type="button" class="seg-btn${f === k ? ' is-active' : ''}" data-audit-filter="${k}">${esc(t('ctx.audit' + k[0].toUpperCase() + k.slice(1)))}</button>
            `).join('')}
          </div>
        </div>
        ${ganttSection}
        <div class="band">
          <div class="audit-list">
            ${items.map((it) => `
              <div class="audit-row">
                <div class="audit-main">
                  <div class="audit-title"><span class="audit-dot" style="background:${it.color}"></span><span>${esc(it.title)}</span></div>
                  <div class="audit-desc">${esc(it.desc)}</div>
                </div>
                <span class="audit-right">${esc(it.meta)}</span>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    } else {
      const presets = [128000, 200000, 256000, 512000, 1000000];
      body = `
        <div class="band">
          <div class="band-head">
            <h2 class="band-title">${esc(t('ctx.budgetTitle'))}</h2>
            <span class="band-meta">${esc(fmtK(state.budgetDraftTokens))}</span>
          </div>
          <div class="seg-control" role="group" style="margin-bottom:12px">
            <button type="button" class="seg-btn${state.budgetMode === 'unified' ? ' is-active' : ''}" data-budget-mode="unified">${esc(t('ctx.budgetModeUnified'))}</button>
            <button type="button" class="seg-btn${state.budgetMode === 'per_model' ? ' is-active' : ''}" data-budget-mode="per_model">${esc(t('ctx.budgetModePerModel'))}</button>
          </div>

          ${state.budgetMode === 'per_model' ? `
            <div style="margin-bottom:12px">
              <select id="sel-budget-model" class="field-select" style="width:100%">
                <option value="Claude Sonnet 4.5"${state.budgetModel === 'Claude Sonnet 4.5' ? ' selected' : ''}>Claude Sonnet 4.5</option>
                <option value="Claude Opus 4.6"${state.budgetModel === 'Claude Opus 4.6' ? ' selected' : ''}>Claude Opus 4.6</option>
                <option value="Gemini 3.0 Pro"${state.budgetModel === 'Gemini 3.0 Pro' ? ' selected' : ''}>Gemini 3.0 Pro</option>
              </select>
            </div>
          ` : ''}

          <div class="budget-slider-wrap">
            <input type="range" id="rng-budget" class="budget-range" min="128000" max="1000000" step="8000" value="${state.budgetDraftTokens}">
            <div class="budget-presets">
              ${presets.map((p) => `
                <button type="button" class="preset-tick${state.budgetDraftTokens === p ? ' is-active' : ''}" data-budget-preset="${p}">${esc(fmtK(p))}</button>
              `).join('')}
            </div>
            <div style="display:flex;justify-content:flex-end;padding-top:4px">
              <button type="button" class="btn-primary" id="btn-apply-budget">${esc(t('ctx.budgetApply'))}</button>
            </div>
          </div>
        </div>

        <div class="band">
          <div class="band-head">
            <h2 class="band-title">${esc(t('ctx.unlockTitle'))}</h2>
            <span class="band-meta" style="color:var(--ok)">Active · arm64</span>
          </div>
          <div class="kv-list">
            <div class="kv-row"><span class="kv-k">Gate 3A (Language Server)</span><span class="kv-v">unlocked · 1.00M max</span></div>
            <div class="kv-row"><span class="kv-k">Gate 3B (agy CLI)</span><span class="kv-v">patched · verified</span></div>
            <div class="kv-row"><span class="kv-k">${esc(state.lang === 'en' ? 'Active ceiling' : '当前生效上限')}</span><span class="kv-v">${esc(fmtK(s.limitTokens))}</span></div>
          </div>
          <div style="margin-top:10px">
            <button type="button" class="disclosure-btn" id="btn-toggle-budget-tech" aria-expanded="${state.budgetTechOpen ? 'true' : 'false'}">
              <svg class="disclosure-chevron" viewBox="0 0 14 14" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 3.5 9 7l-4 3.5"/></svg>
              <span>${esc(t('ctx.techDetails'))}</span>
            </button>
            ${state.budgetTechOpen ? `
              <pre class="log-pre">configSource: host_override (${state.budgetMode})\nrequestParam: maxContextTokens=${s.limitTokens}\nobservedWindow: ${s.limitTokens} (matched)</pre>
            ` : ''}
          </div>
        </div>
      `;
    }

    el.innerHTML = topBar + body;
  }

  /* ---------- VIEW 3: QUOTA & ACCOUNTS ---------- */
  function renderQuotaView() {
    const el = $('view-quota');
    if (!el || state.wbTab !== 'quota') return;
    const m = getLiveMetrics();
    const s = m.session;
    const q5Sev = m.q5h <= 20 ? 'danger' : (m.q5h <= 40 || m.paceFast ? 'warn' : 'ok');
    const q7Sev = m.q7d <= 20 ? 'danger' : (m.q7d <= 40 ? 'warn' : 'ok');

    const poolsHtml = OTHER_POOLS.map((p) => {
      const open = Boolean(state.expandedPools[p.id]);
      return `
        <div class="pool-row">
          <button type="button" class="pool-trigger" data-pool-toggle="${esc(p.id)}" aria-expanded="${open ? 'true' : 'false'}">
            <span class="pool-name">${esc(p.name)}</span>
            <span class="pool-right">
              <span>5h ${p.pct5h}% · 7d ${p.pct7d}%</span>
              <span style="color:var(--fg-muted)">${open ? '−' : '+'}</span>
            </span>
          </button>
          ${open ? `
            <div class="pool-detail">
              <div>${esc(state.lang === 'en' ? 'Member models:' : '包含模型:')} ${esc(p.models.join(', '))}</div>
              <div>${esc(t('q.win5h'))}: ${p.pct5h}% (${esc(p.reset5h)}) · ${esc(t('q.win7d'))}: ${p.pct7d}% (${esc(p.reset7d)})</div>
            </div>
          ` : ''}
        </div>
      `;
    }).join('');

    const acctsHtml = ACCOUNTS.map((a) => {
      const isCur = a.id === state.activeAccountId;
      return `
        <div class="acct-row">
          <div class="acct-info">
            <div class="acct-email">
              ${isCur ? '<span class="acct-active-dot" aria-hidden="true"></span>' : ''}
              <span>${esc(a.email)}</span>
            </div>
            <div class="acct-meta">${esc(a.tier)} · 5h ${a.pool5h}% · 7d ${a.pool7d}%</div>
          </div>
          ${isCur
            ? `<span class="band-meta" style="color:var(--ok)">${esc(t('q.activeTag'))}</span>`
            : `<button type="button" class="btn-subtle" data-switch-acct="${esc(a.id)}">${esc(t('q.switchBtn'))}</button>`}
        </div>
      `;
    }).join('');

    el.innerHTML = `
      <div class="wb-full-grid">
        <div>
          <div class="band">
            <div class="band-head">
              <h2 class="band-title">${esc(t('q.activePool'))}</h2>
              <button type="button" class="btn-subtle" id="btn-quota-manual-refresh">${esc(t('q.refresh'))}</button>
            </div>
            <div class="ov-meta-line">
              <span class="ov-model-name">${esc(s.poolName)}</span>
              <span>${esc(t('q.updated'))} 13:34</span>
            </div>

            <div class="quota-bucket">
              <div class="quota-bucket-head">
                <span class="quota-bucket-name">${esc(t('q.win5h'))}</span>
                <span class="quota-bucket-val is-${q5Sev}">${m.q5h}%</span>
              </div>
              <div class="quota-track"><div class="quota-fill is-${q5Sev}" style="width:${m.q5h}%"></div></div>
              <div class="quota-bucket-foot">
                <span style="color:${m.paceFast ? 'var(--warn)' : 'var(--fg-muted)'}">${esc(m.paceFast ? t('q.paceFast') : t('q.paceNormal'))}</span>
                <span>${esc(t('q.resetIn'))} ${esc(m.acct.reset5h)}</span>
              </div>
            </div>

            <div class="quota-bucket">
              <div class="quota-bucket-head">
                <span class="quota-bucket-name">${esc(t('q.win7d'))}</span>
                <span class="quota-bucket-val is-${q7Sev}">${m.q7d}%</span>
              </div>
              <div class="quota-track"><div class="quota-fill is-${q7Sev}" style="width:${m.q7d}%"></div></div>
              <div class="quota-bucket-foot">
                <span>${esc(t('q.paceNormal'))}</span>
                <span>${esc(t('q.resetIn'))} ${esc(m.acct.reset7d)}</span>
              </div>
            </div>
          </div>

          <div class="band">
            <div class="band-head">
              <h2 class="band-title">${esc(t('q.otherPools'))}</h2>
            </div>
            ${poolsHtml}
          </div>
        </div>

        <div>
          <div class="band">
            <div class="band-head">
              <h2 class="band-title">${esc(t('q.accountsTitle'))}</h2>
              <span class="band-meta">${ACCOUNTS.length} accounts</span>
            </div>
            ${acctsHtml}

            <div class="setting-row" style="margin-top:6px">
              <div class="setting-text">
                <span class="setting-label">${esc(t('q.autoSwitch'))}</span>
                <span class="setting-desc">${esc(t('q.autoSwitchDesc'))}</span>
              </div>
              <label class="switch">
                <input type="checkbox" id="chk-auto-switch"${state.autoSwitchEnabled ? ' checked' : ''}>
                <span class="switch-track"></span>
              </label>
            </div>
            <div class="setting-row">
              <span class="setting-label">${esc(state.lang === 'en' ? 'Switch threshold' : '触发切号阈值')}</span>
              <select id="sel-switch-threshold" class="field-select"${state.autoSwitchEnabled ? '' : ' disabled'}>
                ${[10, 15, 20].map((v) => `<option value="${v}"${state.autoSwitchThreshold === v ? ' selected' : ''}>${v}%</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="band">
            <button type="button" class="disclosure-btn" id="btn-toggle-keepalive" aria-expanded="${state.keepaliveOpen ? 'true' : 'false'}">
              <svg class="disclosure-chevron" viewBox="0 0 14 14" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 3.5 9 7l-4 3.5"/></svg>
              <span>${esc(t('q.keepaliveTitle'))}</span>
            </button>
            ${state.keepaliveOpen ? `
              <div class="kv-list" style="margin-top:8px">
                <div class="kv-row"><span class="kv-k">Cache TTL</span><span class="kv-v">5m sliding · active</span></div>
                <div class="kv-row"><span class="kv-k">Prefix hash stability</span><span class="kv-v">98.4% hit</span></div>
              </div>
            ` : ''}
          </div>
        </div>
      </div>
    `;
  }

  /* ---------- VIEW 4: USAGE & COST (Heatmap / Speed PK / Requests / Cost) ---------- */
  function renderUsageView() {
    const el = $('view-usage');
    if (!el || state.wbTab !== 'usage') return;
    const s = getSession();
    const isGlobal = state.usageScope === 'global';

    const topFilters = `
      <div class="sub-toolbar">
        <div class="seg-control" role="group">
          <button type="button" class="seg-btn${!isGlobal ? ' is-active' : ''}" data-usage-scope="current">${esc(t('u.scopeCurrent'))}</button>
          <button type="button" class="seg-btn${isGlobal ? ' is-active' : ''}" data-usage-scope="global">${esc(t('u.scopeGlobal'))}</button>
        </div>
        <div class="seg-control" role="group">
          <button type="button" class="seg-btn${state.usageSource === 'all' ? ' is-active' : ''}" data-usage-src="all">${esc(t('u.srcAll'))}</button>
          <button type="button" class="seg-btn${state.usageSource === 'desktop' ? ' is-active' : ''}" data-usage-src="desktop">Desktop</button>
          <button type="button" class="seg-btn${state.usageSource === 'cli' ? ' is-active' : ''}" data-usage-src="cli">CLI</button>
        </div>
      </div>
      <div class="band" style="padding-top:12px;padding-bottom:12px">
        <div class="seg-control" style="flex-wrap:wrap" role="group">
          <button type="button" class="seg-btn${state.usageSubTab === 'overview' ? ' is-active' : ''}" data-usage-sub="overview">${esc(t('u.subOverview'))}</button>
          <button type="button" class="seg-btn${state.usageSubTab === 'speed' ? ' is-active' : ''}" data-usage-sub="speed">${esc(t('u.subSpeed'))}</button>
          <button type="button" class="seg-btn${state.usageSubTab === 'requests' ? ' is-active' : ''}" data-usage-sub="requests">${esc(t('u.subRequests'))}</button>
          <button type="button" class="seg-btn${state.usageSubTab === 'cost' ? ' is-active' : ''}" data-usage-sub="cost">${esc(t('u.subCost'))}</button>
        </div>
      </div>
    `;

    let body = '';
    const srcFactor = state.usageSource === 'cli' ? 0.24 : (state.usageSource === 'desktop' ? 0.76 : 1);

    if (state.usageSubTab === 'overview') {
      const grandTotal = isGlobal ? Math.round(3670000000 * srcFactor) : Math.round(s.sessionTotalTokens * srcFactor);
      const todayTotal = isGlobal ? Math.round(4820000 * srcFactor) : Math.round(s.sessionTotalTokens * srcFactor);
      const monthTotal = isGlobal ? Math.round(118000000 * srcFactor) : Math.round(s.sessionTotalTokens * srcFactor);

      // Build 16 columns x 7 rows heatmap
      let colsHtml = '';
      for (let c = 0; c < 16; c++) {
        let cells = '';
        for (let r = 0; r < 7; r++) {
          const item = HEATMAP_DATA[c * 7 + r];
          const isSel = state.selectedHeatmapDay === item.date;
          cells += `<button type="button" class="heat-cell${isSel ? ' is-selected' : ''}" data-lvl="${item.lvl}" data-heat-day="${item.date}" title="${item.date} · ${fmtK(item.tokens)}"></button>`;
        }
        colsHtml += `<div class="heat-col">${cells}</div>`;
      }

      const selDayObj = state.selectedHeatmapDay ? HEATMAP_DATA.find((d) => d.date === state.selectedHeatmapDay) : null;

      body = `
        <div class="band">
          <div class="stats-4col">
            <div class="stat-item"><span class="stat-k">${esc(t('u.totalTokens'))}</span><span class="stat-v">${fmtK(grandTotal)}</span></div>
            <div class="stat-item"><span class="stat-k">${esc(t('u.todayTokens'))}</span><span class="stat-v">${fmtK(todayTotal)}</span></div>
            <div class="stat-item"><span class="stat-k">${esc(t('u.monthTokens'))}</span><span class="stat-v">${fmtK(monthTotal)}</span></div>
            <div class="stat-item"><span class="stat-k">${esc(t('u.cacheHit'))}</span><span class="stat-v">${s.cacheHitPct.toFixed(1)}%</span></div>
          </div>

          <div class="sub-track" style="height:6px;margin-bottom:8px">
            <span class="sub-track-seg" style="width:81%;background:var(--seg-read)"></span>
            <span class="sub-track-seg" style="width:7%;background:var(--seg-write)"></span>
            <span class="sub-track-seg" style="width:12%;background:var(--seg-fresh)"></span>
          </div>
          <div class="legend-row">
            <span class="legend-item"><i class="legend-swatch" style="background:var(--seg-read)"></i><span>${esc(t('ov.segRead'))} 81%</span></span>
            <span class="legend-item"><i class="legend-swatch" style="background:var(--seg-write)"></i><span>${esc(t('ov.segWrite'))} 7%</span></span>
            <span class="legend-item"><i class="legend-swatch" style="background:var(--seg-fresh)"></i><span>${esc(t('ov.segFresh'))} 12%</span></span>
          </div>
        </div>

        <div class="band">
          <div class="band-head">
            <h2 class="band-title">${esc(t('u.heatmapTitle'))}</h2>
            ${selDayObj
              ? `<button type="button" class="wb-link-btn" id="btn-clear-heat-day">${esc(selDayObj.date)} · ${esc(t('u.clearDay'))}</button>`
              : `<span class="band-meta">${esc(t('u.heatmapHint'))}</span>`}
          </div>
          <div class="heatmap-grid">${colsHtml}</div>
        </div>

        <div class="band">
          <div class="band-head">
            <h2 class="band-title">${esc(t('u.topToolsTitle'))}</h2>
            <span class="band-meta">${selDayObj ? `${selDayObj.date} · ${fmtK(selDayObj.tokens)}` : (isGlobal ? 'All sessions' : 'Current session')}</span>
          </div>
          <div class="kv-list">
            <div class="kv-row"><span class="kv-k">read_file</span><span class="kv-v">${selDayObj ? '18 calls' : (isGlobal ? '642 calls' : '24 calls')}</span></div>
            <div class="kv-row"><span class="kv-k">run_command</span><span class="kv-v">${selDayObj ? '11 calls' : (isGlobal ? '389 calls' : '15 calls')}</span></div>
            <div class="kv-row"><span class="kv-k">edit_file / write_file</span><span class="kv-v">${selDayObj ? '9 calls' : (isGlobal ? '274 calls' : '8 calls')}</span></div>
          </div>
        </div>
      `;
    } else if (state.usageSubTab === 'speed') {
      const models = isGlobal
        ? [
            { name: 'Gemini 3.0 Flash', speed: 264, ttft: 0.62, samples: 142 },
            { name: 'Gemini 3.0 Pro', speed: 218, ttft: 0.88, samples: 86 },
            { name: 'Claude Sonnet 4.5', speed: 173, ttft: 1.42, samples: 214 },
            { name: 'Claude Opus 4.6', speed: 96, ttft: 2.15, samples: 48 }
          ]
        : [
            { name: s.model, speed: s.speedTokS, ttft: s.ttftSec, samples: s.steps }
          ];
      const maxSpd = Math.max(...models.map((x) => x.speed), 1);

      body = `
        <div class="band">
          <div class="band-head">
            <h2 class="band-title">${esc(t('u.subSpeed'))}</h2>
            <span class="band-meta">${isGlobal ? esc(t('u.scopeGlobal')) : esc(t('u.scopeCurrent'))}</span>
          </div>
          ${models.map((md) => `
            <div class="speed-pk-row">
              <div class="speed-pk-head">
                <span class="speed-pk-name">${esc(md.name)}</span>
                <span class="speed-pk-metrics">${md.speed} tok/s · TTFT ${md.ttft.toFixed(2)}s · n=${md.samples}</span>
              </div>
              <div class="speed-bar-track"><div class="speed-bar-fill" style="width:${((md.speed / maxSpd) * 100).toFixed(0)}%"></div></div>
            </div>
          `).join('')}
        </div>
      `;
    } else if (state.usageSubTab === 'requests') {
      const reqs = isGlobal
        ? SESSIONS.flatMap((x) => x.requests)
        : s.requests;
      const selReq = reqs.find((r) => r.step === state.selectedReqStep) || null;

      body = `
        <div class="band">
          <div class="data-table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>${esc(t('u.reqStep'))}</th>
                  <th>${esc(t('u.reqModel'))}</th>
                  <th class="num">${esc(t('u.reqInOut'))}</th>
                  <th class="num">${esc(t('u.reqSpeed'))}</th>
                  <th class="num">${esc(t('u.reqTtft'))}</th>
                  <th class="num">${esc(t('u.reqCost'))}</th>
                </tr>
              </thead>
              <tbody>
                ${reqs.map((r) => `
                  <tr data-req-step="${r.step}" class="${selReq && selReq.step === r.step ? 'is-selected' : ''}">
                    <td>#${r.step}</td>
                    <td>${esc(r.model.replace('Claude ', '').replace('Gemini ', 'G'))}</td>
                    <td class="num">${fmtK(r.inTok)} / ${fmtK(r.outTok)}</td>
                    <td class="num">${r.speed}</td>
                    <td class="num">${r.ttft.toFixed(2)}s</td>
                    <td class="num">$${r.cost.toFixed(3)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          ${selReq ? `
            <div class="preview-drawer">
              <div class="preview-drawer-head">
                <span class="step-detail-title">#${selReq.step} · ${esc(selReq.model)}</span>
                <span class="band-meta">${selReq.dur.toFixed(1)}s</span>
              </div>
              <div class="kv-list">
                <div class="kv-row"><span class="kv-k">Input / Cache Read / Output</span><span class="kv-v">${fmtK(selReq.inTok)} / ${fmtK(selReq.cacheRead)} / ${fmtK(selReq.outTok)}</span></div>
                <div class="kv-row"><span class="kv-k">TTFT / Stream Speed</span><span class="kv-v">${selReq.ttft.toFixed(2)}s / ${selReq.speed} tok/s</span></div>
              </div>
            </div>
          ` : ''}
        </div>
      `;
    } else {
      const refUsd = isGlobal ? 142.8 : s.sessionCost;
      const ratio = state.planMonthlyUsd > 0 ? (refUsd / state.planMonthlyUsd).toFixed(1) : '--';
      body = `
        <div class="band">
          <div class="band-head">
            <h2 class="band-title">${esc(t('u.costTitle'))}</h2>
            <span class="band-meta">${isGlobal ? '30d' : esc(t('u.scopeCurrent'))}</span>
          </div>
          <div class="ov-hero-row">
            <div class="ov-hero-num">
              <span class="ov-hero-used">$${refUsd.toFixed(2)}</span>
              <span class="ov-hero-limit">USD</span>
            </div>
            <div class="ov-hero-right">
              <span class="ov-hero-pct" style="color:var(--ok)">${ratio}x</span>
              <span class="ov-hero-rem">vs $${state.planMonthlyUsd}/mo</span>
            </div>
          </div>
          <p class="setting-desc" style="margin:0 0 14px">${esc(t('u.costNote'))}</p>

          <div class="setting-row">
            <div class="setting-text">
              <span class="setting-label">${esc(t('u.subPlanTitle'))}</span>
              <span class="setting-desc">Google AI Pro · $${state.planMonthlyUsd} ${esc(state.planCurrency)} / mo</span>
            </div>
            <button type="button" class="btn-subtle" id="btn-edit-plan">${esc(state.editingPlan ? t('u.savePlan') : t('u.editPlan'))}</button>
          </div>
          ${state.editingPlan ? `
            <div class="search-row" style="margin-top:10px">
              <input type="number" id="inp-plan-usd" class="field-input" min="0" step="1" value="${state.planMonthlyUsd}">
              <select id="sel-plan-currency" class="field-select">
                <option value="USD"${state.planCurrency === 'USD' ? ' selected' : ''}>USD</option>
                <option value="CNY"${state.planCurrency === 'CNY' ? ' selected' : ''}>CNY</option>
              </select>
            </div>
          ` : ''}

          <div style="margin-top:10px">
            <button type="button" class="disclosure-btn" id="btn-toggle-cost-formula" aria-expanded="${state.costFormulaOpen ? 'true' : 'false'}">
              <svg class="disclosure-chevron" viewBox="0 0 14 14" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 3.5 9 7l-4 3.5"/></svg>
              <span>${esc(t('u.formulaTitle'))}</span>
            </button>
            ${state.costFormulaOpen ? `
              <div class="kv-list" style="margin-top:8px">
                <div class="kv-row"><span class="kv-k">Input (uncached)</span><span class="kv-v">$3.00 / 1M tok</span></div>
                <div class="kv-row"><span class="kv-k">Cache read (90% off)</span><span class="kv-v">$0.30 / 1M tok</span></div>
                <div class="kv-row"><span class="kv-k">Output</span><span class="kv-v">$15.00 / 1M tok</span></div>
              </div>
            ` : ''}
          </div>
        </div>
      `;
    }

    el.innerHTML = topFilters + body;
  }

  /* ---------- VIEW 5: SETTINGS & DIAGNOSTICS (Single Source of Truth) ---------- */
  function renderBarEditorHtml(kind) {
    const s = state.settings;
    const isTop = kind === 'topbar';
    const order = isTop ? s.topbarOrder : s.composerOrder;
    const hidden = isTop ? s.topbarHidden : s.composerHidden;

    const specs = isTop
      ? {
          quota: { zh: '模型额度', en: 'Quota', sample: formatQuotaTopbar(getLiveMetrics()) },
          context: { zh: '上下文占比', en: 'Context', sample: '133.4K · 52%' },
          speed: { zh: '生成速度', en: 'Speed', sample: '173 tok/s' },
          tokens: { zh: '累计用量', en: 'Tokens', sample: '857.2K' },
          cli: { zh: 'CLI 入口', en: 'CLI', sample: 'CLI' }
        }
      : {
          status: { zh: '运行状态', en: 'Status', sample: state.lang === 'en' ? 'Ready' : '就绪' },
          speed: { zh: '轮步与速度', en: 'Speed', sample: s.composerCompact.speed ? '173 tok/s' : (state.lang === 'en' ? '6t 77s · 173 tok/s' : '6轮77步 · 173 tok/s') },
          tokens: { zh: '用量与缓存', en: 'Tokens', sample: state.lang === 'en' ? '857K · 84% cache' : '857K · 缓存 84%' },
          context: { zh: '上下文占比', en: 'Context', sample: '52%' },
          quota: { zh: '模型额度', en: 'Quota', sample: s.composerCompact.quota ? '5h 84% · 7d 87%' : '5h 84% · 7d 87% · 正常' }
        };

    const visible = order.filter((k) => !hidden.includes(k));
    const previewHtml = visible.length
      ? visible.map((k) => `<button type="button" class="bar-preview-item" data-be-kind="${kind}" data-be-act="toggle" data-be-key="${k}">${esc(specs[k].sample)}</button>`).join('')
      : `<span class="band-meta">${esc(state.lang === 'en' ? 'All hidden' : '已隐藏全部')}</span>`;

    const rowsHtml = order.map((k, idx) => {
      const isHid = hidden.includes(k);
      let extra = '';
      if (isTop && k === 'quota') {
        extra = `
          <select class="field-select" style="height:24px;padding:0 6px" data-be-quota-win="true">
            <option value="auto"${s.topbarQuotaWindow === 'auto' ? ' selected' : ''}>${state.lang === 'en' ? 'Auto' : '自动'}</option>
            <option value="5h"${s.topbarQuotaWindow === '5h' ? ' selected' : ''}>5h</option>
            <option value="weekly"${s.topbarQuotaWindow === 'weekly' ? ' selected' : ''}>7d</option>
            <option value="both"${s.topbarQuotaWindow === 'both' ? ' selected' : ''}>5h+7d</option>
          </select>
        `;
      } else if (!isTop && (k === 'speed' || k === 'quota')) {
        const isComp = Boolean(s.composerCompact[k]);
        extra = `
          <div class="seg-control" style="padding:1px">
            <button type="button" class="seg-btn${!isComp ? ' is-active' : ''}" style="padding:2px 6px" data-be-kind="${kind}" data-be-act="density" data-be-key="${k}" data-be-density="full">${esc(t('s.modeFull'))}</button>
            <button type="button" class="seg-btn${isComp ? ' is-active' : ''}" style="padding:2px 6px" data-be-kind="${kind}" data-be-act="density" data-be-key="${k}" data-be-density="compact">${esc(t('s.modeCompact'))}</button>
          </div>
        `;
      }
      return `
        <div class="bar-editor-row${isHid ? ' is-hidden' : ''}">
          <div class="bar-ed-left">
            <span class="bar-ed-label">${esc(specs[k][state.lang] || specs[k].zh)}</span>
            <span class="bar-ed-sample">${esc(specs[k].sample)}</span>
          </div>
          <div class="bar-ed-controls">
            ${extra}
            <button type="button" class="mini-move-btn" data-be-kind="${kind}" data-be-act="up" data-be-key="${k}"${idx === 0 ? ' disabled' : ''} aria-label="Move up">↑</button>
            <button type="button" class="mini-move-btn" data-be-kind="${kind}" data-be-act="down" data-be-key="${k}"${idx === order.length - 1 ? ' disabled' : ''} aria-label="Move down">↓</button>
            <label class="switch">
              <input type="checkbox" data-be-kind="${kind}" data-be-toggle="${k}"${isHid ? '' : ' checked'}>
              <span class="switch-track"></span>
            </label>
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="bar-editor">
        <div class="bar-editor-head">
          <span>${esc(isTop ? t('s.topbarBlocks') : t('s.composerBlocks'))}</span>
          <button type="button" class="wb-link-btn" data-be-kind="${kind}" data-be-act="reset">${esc(t('s.reset'))}</button>
        </div>
        <div class="bar-preview-strip">${previewHtml}</div>
        <div>${rowsHtml}</div>
      </div>
    `;
  }

  function renderSettingsView() {
    const el = $('view-settings');
    if (!el || state.wbTab !== 'settings') return;
    const s = state.settings;
    const fontStr = Number.isInteger(s.composerFontSize) ? String(s.composerFontSize) : s.composerFontSize.toFixed(1);
    const launchCmd = 'node plugins/antigravity-context-viewer/cli.js launch --restart';

    el.innerHTML = `
      <div class="wb-full-grid">
        <div>
          <div class="band">
            <div class="band-head"><h2 class="band-title">${esc(t('s.secBars'))}</h2></div>

            <div class="setting-row">
              <div class="setting-text">
                <span class="setting-label">${esc(t('s.palette'))}</span>
                <span class="setting-desc">${esc(t('s.paletteDesc'))}</span>
              </div>
              <div class="seg-control">
                <button type="button" class="seg-btn${state.palette === 'native' ? ' is-active' : ''}" data-set-palette="native">${esc(t('s.palNative'))}</button>
                <button type="button" class="seg-btn${state.palette === 'cobalt' ? ' is-active' : ''}" data-set-palette="cobalt">${esc(t('s.palCobalt'))}</button>
              </div>
            </div>

            <div class="setting-row">
              <div class="setting-text">
                <span class="setting-label">${esc(t('s.dockMode'))}</span>
                <span class="setting-desc">${esc(t('s.dockDesc'))}</span>
              </div>
              <div class="seg-control">
                <button type="button" class="seg-btn${state.dockMode === 'aux' ? ' is-active' : ''}" data-set-dock="aux">${esc(t('dock.aux'))}</button>
                <button type="button" class="seg-btn${state.dockMode === 'popover' ? ' is-active' : ''}" data-set-dock="popover">${esc(t('dock.popover'))}</button>
              </div>
            </div>

            <div class="setting-row">
              <div class="setting-text">
                <span class="setting-label">${esc(t('s.showTopbar'))}</span>
                <span class="setting-desc">${esc(t('s.showTopbarDesc'))}</span>
              </div>
              <label class="switch"><input type="checkbox" data-setting-bool="showTopbar"${s.showTopbar ? ' checked' : ''}><span class="switch-track"></span></label>
            </div>
            ${renderBarEditorHtml('topbar')}

            <div class="setting-row" style="margin-top:8px">
              <div class="setting-text">
                <span class="setting-label">${esc(t('s.showComposer'))}</span>
                <span class="setting-desc">${esc(t('s.showComposerDesc'))}</span>
              </div>
              <label class="switch"><input type="checkbox" data-setting-bool="showComposer"${s.showComposer ? ' checked' : ''}><span class="switch-track"></span></label>
            </div>

            <div class="setting-row">
              <span class="setting-label">${esc(t('s.composerPos'))}</span>
              <div class="seg-control">
                <button type="button" class="seg-btn${s.composerPos === 'inline' ? ' is-active' : ''}" data-set-cpos="inline">${esc(t('s.posInline'))}</button>
                <button type="button" class="seg-btn${s.composerPos === 'below' ? ' is-active' : ''}" data-set-cpos="below">${esc(t('s.posBelow'))}</button>
              </div>
            </div>

            <div class="setting-row">
              <span class="setting-label">${esc(t('s.composerFont'))}</span>
              <div class="stepper">
                <button type="button" class="stepper-btn" data-font-step="-0.5" aria-label="Decrease font size">−</button>
                <span class="stepper-val">${fontStr}px</span>
                <button type="button" class="stepper-btn" data-font-step="0.5" aria-label="Increase font size">+</button>
              </div>
            </div>
            ${renderBarEditorHtml('composer')}

            <div class="setting-row" style="margin-top:8px">
              <span class="setting-label">${esc(t('s.showTurnFooter'))}</span>
              <label class="switch"><input type="checkbox" data-setting-bool="showTurnFooter"${s.showTurnFooter ? ' checked' : ''}><span class="switch-track"></span></label>
            </div>
          </div>
        </div>

        <div>
          <div class="band">
            <div class="band-head"><h2 class="band-title">${esc(t('s.secSafety'))}</h2></div>
            <div class="setting-row">
              <div class="setting-text">
                <span class="setting-label">${esc(t('s.autoQuota'))}</span>
                <span class="setting-desc">${esc(t('s.autoQuotaDesc'))}</span>
              </div>
              <label class="switch"><input type="checkbox" data-setting-bool="autoQuotaRefresh"${s.autoQuotaRefresh ? ' checked' : ''}><span class="switch-track"></span></label>
            </div>
            <div class="setting-row">
              <div class="setting-text">
                <span class="setting-label">${esc(t('s.directApi'))}</span>
                <span class="setting-desc">${esc(t('s.directApiDesc'))}</span>
              </div>
              <label class="switch"><input type="checkbox" data-setting-bool="directGoogleApi"${s.directGoogleApi ? ' checked' : ''}><span class="switch-track"></span></label>
            </div>
            <div class="setting-row">
              <span class="setting-label">${esc(t('s.rehydrate'))}</span>
              <label class="switch"><input type="checkbox" data-setting-bool="rehydrate"${s.rehydrate ? ' checked' : ''}><span class="switch-track"></span></label>
            </div>
            <div class="setting-row">
              <span class="setting-label">${esc(t('s.noTun'))}</span>
              <label class="switch"><input type="checkbox" data-setting-bool="noTun"${s.noTun ? ' checked' : ''}><span class="switch-track"></span></label>
            </div>
            <div class="setting-row">
              <span class="setting-label">${esc(t('s.nextPrompt'))}</span>
              <label class="switch"><input type="checkbox" data-setting-bool="nextPrompt"${s.nextPrompt ? ' checked' : ''}><span class="switch-track"></span></label>
            </div>
          </div>

          <div class="band">
            <div class="band-head"><h2 class="band-title">${esc(t('s.secDesktop'))}</h2></div>
            <div class="setting-row">
              <span class="setting-label">${esc(t('s.chinese'))}</span>
              <label class="switch"><input type="checkbox" data-setting-bool="cdpChinese"${s.cdpChinese ? ' checked' : ''}><span class="switch-track"></span></label>
            </div>
          </div>

          <div class="band">
            <div class="band-head">
              <h2 class="band-title">${esc(t('s.secDiag'))}</h2>
              <button type="button" class="btn-subtle" id="btn-diag-hot-inject">${esc(t('s.hotInject'))}</button>
            </div>
            <div class="kv-list">
              <div class="kv-row"><span class="kv-k">Bridge mode</span><span class="kv-v">Aux Native + CDP 9222</span></div>
              <div class="kv-row"><span class="kv-k">Language Server</span><span class="kv-v">https://127.0.0.1:49318</span></div>
              <div class="kv-row"><span class="kv-k">Gate 3A/3B Unlock</span><span class="kv-v">active (1.00M · arm64)</span></div>
              <div class="kv-row"><span class="kv-k">Plugin version</span><span class="kv-v">v1.0.0-proto (from v0.9.11)</span></div>
            </div>
            <div class="cmd-copy-row">
              <code>${esc(launchCmd)}</code>
              <button type="button" class="btn-subtle" data-copy-text="${esc(launchCmd)}">${esc(t('s.copyCmd'))}</button>
            </div>
            <pre class="log-pre">[13:30:18] sidecar_sdk connected (aux_pane)\n[13:30:19] LS bridge ready -> https://127.0.0.1:49318\n[13:30:19] settings synced (cross-restart lock ok)</pre>
          </div>
        </div>
      </div>
    `;
  }

  /* =========================================================================
     Overflow Popover for Topbar
     ========================================================================= */
  function openOverflow(anchorEl) {
    const pop = $('topbar-overflow-popover');
    if (!pop || !anchorEl) return;
    hidePeek(true);
    const m = getLiveMetrics(getSession(state.focusedSessionId));
    state.overflowOpen = true;
    pop.innerHTML = `
      <button type="button" class="overflow-row" data-ov-route="overview"><span>${esc(t('tab.overview'))}</span><span class="tabular">${m.pct.toFixed(0)}%</span></button>
      <button type="button" class="overflow-row" data-ov-route="context"><span>${esc(t('tab.context'))}</span><span class="tabular">${fmtK(m.used)}</span></button>
      <button type="button" class="overflow-row" data-ov-route="quota"><span>${esc(t('tab.quota'))}</span><span class="tabular">5h ${m.q5h}%</span></button>
      <button type="button" class="overflow-row" data-ov-route="usage"><span>${esc(t('tab.usage'))}</span><span class="tabular">${fmtK(m.session.sessionTotalTokens)}</span></button>
      <button type="button" class="overflow-row" data-ov-route="settings"><span>${esc(t('tab.settings'))}</span><span>›</span></button>
    `;
    pop.hidden = false;
    const rect = anchorEl.getBoundingClientRect();
    const w = pop.offsetWidth || 210;
    pop.style.left = `${Math.max(12, Math.min(window.innerWidth - w - 12, rect.right - w))}px`;
    pop.style.top = `${Math.round(rect.bottom + 8)}px`;
  }

  function closeOverflow() {
    state.overflowOpen = false;
    const pop = $('topbar-overflow-popover');
    if (pop) pop.hidden = true;
  }

  /* =========================================================================
     Static Labels Sync & Master Render
     ========================================================================= */
  function applyStaticI18n() {
    document.documentElement.lang = state.lang === 'en' ? 'en' : 'zh-CN';
    document.documentElement.dataset.theme = state.theme;
    document.documentElement.dataset.palette = state.palette;
    document.querySelectorAll('[data-i18n]').forEach((node) => {
      const k = node.getAttribute('data-i18n');
      if (k) node.textContent = t(k);
    });

    // Sync top sandbox bar active pills
    document.querySelectorAll('[data-scenario]').forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-scenario') === state.scenario));
    document.querySelectorAll('[data-dock-mode]').forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-dock-mode') === state.dockMode));
    document.querySelectorAll('[data-palette-val]').forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-palette-val') === state.palette));
    document.querySelectorAll('[data-theme-val]').forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-theme-val') === state.theme));
    document.querySelectorAll('[data-lang-val]').forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-lang-val') === state.lang));
    document.querySelectorAll('[data-mobile-stage]').forEach((b) => {
      const act = b.getAttribute('data-mobile-stage') === state.mobileStage;
      b.classList.toggle('is-active', act);
      b.setAttribute('aria-selected', act ? 'true' : 'false');
    });
  }

  function renderAll() {
    applyStaticI18n();
    renderHostChatChrome();
    renderTopbar();
    renderComposerBar();
    renderWorkbenchChrome();
    renderOverviewView();
    renderContextView();
    renderQuotaView();
    renderUsageView();
    renderSettingsView();
  }

  /* =========================================================================
     Global Event Delegation (Single Clean Binding Layer)
     ========================================================================= */
  function bindEvents() {
    // Prototype sandbox bar controls
    $('ctrl-scenario')?.addEventListener('click', (ev) => {
      const btn = ev.target.closest('[data-scenario]');
      if (!btn) return;
      state.scenario = btn.getAttribute('data-scenario');
      state.selectedSessionId = state.focusedSessionId;
      renderAll();
    });

    $('ctrl-dock')?.addEventListener('click', (ev) => {
      const btn = ev.target.closest('[data-dock-mode]');
      if (!btn) return;
      state.dockMode = btn.getAttribute('data-dock-mode');
      state.popoverOpen = true;
      renderAll();
    });

    $('ctrl-palette')?.addEventListener('click', (ev) => {
      const btn = ev.target.closest('[data-palette-val]');
      if (!btn) return;
      state.palette = btn.getAttribute('data-palette-val');
      renderAll();
    });

    $('ctrl-theme')?.addEventListener('click', (ev) => {
      const btn = ev.target.closest('[data-theme-val]');
      if (!btn) return;
      state.theme = btn.getAttribute('data-theme-val');
      renderAll();
    });

    $('ctrl-lang')?.addEventListener('click', (ev) => {
      const btn = ev.target.closest('[data-lang-val]');
      if (!btn) return;
      state.lang = btn.getAttribute('data-lang-val');
      renderAll();
    });

    $('mobile-stage-switch')?.addEventListener('click', (ev) => {
      const btn = ev.target.closest('[data-mobile-stage]');
      if (!btn) return;
      state.mobileStage = btn.getAttribute('data-mobile-stage');
      renderAll();
    });

    // Host titlebar Aux toggle button
    $('btn-toggle-aux-host')?.addEventListener('click', () => {
      state.dockMode = state.dockMode === 'aux' ? 'popover' : 'aux';
      state.popoverOpen = true;
      renderAll();
    });

    // Simulate send button -> triggers brief streaming scenario
    $('btn-sim-send')?.addEventListener('click', () => {
      state.scenario = state.scenario === 'streaming' ? 'idle' : 'streaming';
      renderAll();
    });

    // Tier 1 Turn Footer clicks -> route to matching request row
    document.addEventListener('click', (ev) => {
      const tf = ev.target.closest('.ag-turn-footer');
      if (tf) {
        const step = Number(tf.getAttribute('data-turn-step'));
        routeToView('usage', { usageSubTab: 'requests', reqStep: step });
        return;
      }

      // Overflow button
      const ovBtn = ev.target.closest('#btn-topbar-overflow');
      if (ovBtn) {
        ev.stopPropagation();
        if (state.overflowOpen) closeOverflow();
        else openOverflow(ovBtn);
        return;
      }

      const ovItem = ev.target.closest('[data-ov-route]');
      if (ovItem) {
        routeToView(ovItem.getAttribute('data-ov-route'));
        return;
      }

      if (state.overflowOpen && !ev.target.closest('#topbar-overflow-popover')) {
        closeOverflow();
      }

      // Tier 1 Topbar & Composer unit clicks
      const unit = ev.target.closest('[data-unit-key]');
      if (unit) {
        handleUnitClick(unit.getAttribute('data-unit-key'));
        return;
      }

      // Workbench primary tabs
      const tabBtn = ev.target.closest('[data-wb-tab]');
      if (tabBtn) {
        routeToView(tabBtn.getAttribute('data-wb-tab'));
        return;
      }

      // Deep-link jumps (KPI cells, budget shortcut)
      const jump = ev.target.closest('[data-jump-tab]');
      if (jump) {
        const tab = jump.getAttribute('data-jump-tab');
        const sub = jump.getAttribute('data-jump-sub');
        routeToView(tab, tab === 'context' ? { ctxSubTab: sub } : { usageSubTab: sub });
        return;
      }

      // Workbench header buttons
      if (ev.target.closest('#wb-btn-dock-toggle')) {
        state.dockMode = state.dockMode === 'aux' ? 'popover' : 'aux';
        state.popoverOpen = true;
        renderAll();
        return;
      }
      if (ev.target.closest('#wb-btn-close')) {
        state.popoverOpen = false;
        renderWorkbenchChrome();
        return;
      }
      if (ev.target.closest('#wb-btn-refresh')) {
        const btn = $('wb-btn-refresh');
        btn?.classList.add('is-spinning');
        setTimeout(() => {
          btn?.classList.remove('is-spinning');
          toast(t('toast.refreshed'));
        }, 480);
        return;
      }
      if (ev.target.closest('#wb-btn-follow-focus')) {
        state.selectedSessionId = state.focusedSessionId;
        state.pulseSelectedIdx = null;
        renderAll();
        return;
      }

      // Overview controls
      const subtrackBtn = ev.target.closest('[data-subtrack]');
      if (subtrackBtn) {
        state.subtrackMode = subtrackBtn.getAttribute('data-subtrack');
        renderOverviewView();
        return;
      }
      const pModeBtn = ev.target.closest('[data-pulse-mode]');
      if (pModeBtn) {
        state.pulseMode = pModeBtn.getAttribute('data-pulse-mode');
        renderOverviewView();
        return;
      }
      const pGranBtn = ev.target.closest('[data-pulse-gran]');
      if (pGranBtn) {
        state.pulseGran = pGranBtn.getAttribute('data-pulse-gran');
        state.pulseSelectedIdx = null;
        renderOverviewView();
        return;
      }
      const cmpBtn = ev.target.closest('[data-cmp-base]');
      if (cmpBtn) {
        state.cmpBaseline = cmpBtn.getAttribute('data-cmp-base');
        renderOverviewView();
        return;
      }
      const pulseBar = ev.target.closest('[data-pulse-idx]');
      if (pulseBar) {
        state.pulseSelectedIdx = Number(pulseBar.getAttribute('data-pulse-idx'));
        renderOverviewView();
        return;
      }
      if (ev.target.closest('#btn-toggle-trace')) {
        state.traceExpanded = !state.traceExpanded;
        renderOverviewView();
        return;
      }

      // Context controls
      const ctxSub = ev.target.closest('[data-ctx-sub]');
      if (ctxSub) {
        state.ctxSubTab = ctxSub.getAttribute('data-ctx-sub');
        state.budgetDraftTokens = getSession().limitTokens;
        renderContextView();
        return;
      }
      const anatRow = ev.target.closest('[data-anatomy-id]');
      if (anatRow) {
        state.anatomySelectedId = anatRow.getAttribute('data-anatomy-id');
        renderContextView();
        return;
      }
      const auditFilter = ev.target.closest('[data-audit-filter]');
      if (auditFilter) {
        state.auditFilter = auditFilter.getAttribute('data-audit-filter');
        renderContextView();
        return;
      }
      const bMode = ev.target.closest('[data-budget-mode]');
      if (bMode) {
        state.budgetMode = bMode.getAttribute('data-budget-mode');
        renderContextView();
        return;
      }
      const bPreset = ev.target.closest('[data-budget-preset]');
      if (bPreset) {
        state.budgetDraftTokens = Number(bPreset.getAttribute('data-budget-preset'));
        renderContextView();
        return;
      }
      if (ev.target.closest('#btn-apply-budget')) {
        getSession().limitTokens = state.budgetDraftTokens;
        toast(`${t('toast.budgetApplied')} (${fmtK(state.budgetDraftTokens)})`);
        renderAll();
        return;
      }
      if (ev.target.closest('#btn-toggle-budget-tech')) {
        state.budgetTechOpen = !state.budgetTechOpen;
        renderContextView();
        return;
      }

      // Quota controls
      if (ev.target.closest('#btn-quota-manual-refresh')) {
        toast(t('toast.refreshed'));
        return;
      }
      const poolTog = ev.target.closest('[data-pool-toggle]');
      if (poolTog) {
        const pid = poolTog.getAttribute('data-pool-toggle');
        state.expandedPools[pid] = !state.expandedPools[pid];
        renderQuotaView();
        return;
      }
      const swAcct = ev.target.closest('[data-switch-acct]');
      if (swAcct) {
        state.activeAccountId = swAcct.getAttribute('data-switch-acct');
        toast(t('toast.acctSwitched'));
        renderAll();
        return;
      }
      if (ev.target.closest('#btn-toggle-keepalive')) {
        state.keepaliveOpen = !state.keepaliveOpen;
        renderQuotaView();
        return;
      }

      // Usage controls
      const uScope = ev.target.closest('[data-usage-scope]');
      if (uScope) {
        state.usageScope = uScope.getAttribute('data-usage-scope');
        renderUsageView();
        return;
      }
      const uSrc = ev.target.closest('[data-usage-src]');
      if (uSrc) {
        state.usageSource = uSrc.getAttribute('data-usage-src');
        renderUsageView();
        return;
      }
      const uSub = ev.target.closest('[data-usage-sub]');
      if (uSub) {
        state.usageSubTab = uSub.getAttribute('data-usage-sub');
        renderUsageView();
        return;
      }
      const heatCell = ev.target.closest('[data-heat-day]');
      if (heatCell) {
        const d = heatCell.getAttribute('data-heat-day');
        state.selectedHeatmapDay = state.selectedHeatmapDay === d ? null : d;
        renderUsageView();
        return;
      }
      if (ev.target.closest('#btn-clear-heat-day')) {
        state.selectedHeatmapDay = null;
        renderUsageView();
        return;
      }
      const reqRow = ev.target.closest('tr[data-req-step]');
      if (reqRow) {
        const st = Number(reqRow.getAttribute('data-req-step'));
        state.selectedReqStep = state.selectedReqStep === st ? null : st;
        renderUsageView();
        return;
      }
      if (ev.target.closest('#btn-edit-plan')) {
        if (state.editingPlan) {
          const inp = $('inp-plan-usd');
          const sel = $('sel-plan-currency');
          if (inp) state.planMonthlyUsd = Math.max(0, Number(inp.value) || 0);
          if (sel) state.planCurrency = sel.value || 'USD';
          state.editingPlan = false;
          toast(t('toast.planSaved'));
        } else {
          state.editingPlan = true;
        }
        renderUsageView();
        return;
      }
      if (ev.target.closest('#btn-toggle-cost-formula')) {
        state.costFormulaOpen = !state.costFormulaOpen;
        renderUsageView();
        return;
      }

      // Settings controls
      const setPal = ev.target.closest('[data-set-palette]');
      if (setPal) {
        state.palette = setPal.getAttribute('data-set-palette');
        renderAll();
        return;
      }
      const setDock = ev.target.closest('[data-set-dock]');
      if (setDock) {
        state.dockMode = setDock.getAttribute('data-set-dock');
        state.popoverOpen = true;
        renderAll();
        return;
      }
      const setPos = ev.target.closest('[data-set-cpos]');
      if (setPos) {
        state.settings.composerPos = setPos.getAttribute('data-set-cpos');
        renderAll();
        return;
      }
      const fontStep = ev.target.closest('[data-font-step]');
      if (fontStep) {
        const delta = Number(fontStep.getAttribute('data-font-step'));
        const next = Math.round(Math.max(9, Math.min(16, state.settings.composerFontSize + delta)) * 2) / 2;
        state.settings.composerFontSize = next;
        renderAll();
        return;
      }

      const beActEl = ev.target.closest('[data-be-act]');
      if (beActEl) {
        const kind = beActEl.getAttribute('data-be-kind');
        const act = beActEl.getAttribute('data-be-act');
        const key = beActEl.getAttribute('data-be-key');
        const isTop = kind === 'topbar';
        const orderKey = isTop ? 'topbarOrder' : 'composerOrder';
        const hiddenKey = isTop ? 'topbarHidden' : 'composerHidden';

        if (act === 'reset') {
          if (isTop) {
            state.settings.topbarOrder = ['quota', 'context', 'speed', 'tokens', 'cli'];
            state.settings.topbarHidden = ['cli'];
            state.settings.topbarQuotaWindow = 'auto';
          } else {
            state.settings.composerOrder = ['status', 'speed', 'tokens', 'context', 'quota'];
            state.settings.composerHidden = [];
            state.settings.composerCompact = { speed: false, quota: false };
          }
          renderAll();
          return;
        }
        if (act === 'toggle' && key) {
          const hid = state.settings[hiddenKey];
          state.settings[hiddenKey] = hid.includes(key) ? hid.filter((x) => x !== key) : [...hid, key];
          renderAll();
          return;
        }
        if ((act === 'up' || act === 'down') && key) {
          const ord = [...state.settings[orderKey]];
          const idx = ord.indexOf(key);
          const target = act === 'up' ? idx - 1 : idx + 1;
          if (idx >= 0 && target >= 0 && target < ord.length) {
            [ord[idx], ord[target]] = [ord[target], ord[idx]];
            state.settings[orderKey] = ord;
            renderAll();
          }
          return;
        }
        if (act === 'density' && key) {
          state.settings.composerCompact[key] = beActEl.getAttribute('data-be-density') === 'compact';
          renderAll();
          return;
        }
      }

      if (ev.target.closest('#btn-diag-hot-inject')) {
        toast(t('toast.hotInjected'));
        return;
      }

      // Copy button
      const copyBtn = ev.target.closest('[data-copy-text]');
      if (copyBtn) {
        const txt = copyBtn.getAttribute('data-copy-text') || '';
        if (navigator.clipboard?.writeText) {
          navigator.clipboard.writeText(txt).catch(() => {});
        }
        toast(t('toast.copied'));
      }
    });

    // Change & input events
    document.addEventListener('change', (ev) => {
      const target = ev.target;
      if (target.id === 'wb-session-select') {
        state.selectedSessionId = target.value;
        state.pulseSelectedIdx = null;
        state.budgetDraftTokens = getSession().limitTokens;
        renderAll();
        return;
      }
      if (target.id === 'chk-pulse-latency') {
        state.pulseOverlayLatency = target.checked;
        renderOverviewView();
        return;
      }
      if (target.id === 'sel-anatomy-sort') {
        state.anatomySort = target.value;
        renderContextView();
        return;
      }
      if (target.id === 'sel-budget-model') {
        state.budgetModel = target.value;
        renderContextView();
        return;
      }
      if (target.id === 'chk-auto-switch') {
        state.autoSwitchEnabled = target.checked;
        renderQuotaView();
        return;
      }
      if (target.id === 'sel-switch-threshold') {
        state.autoSwitchThreshold = Number(target.value);
        return;
      }
      const boolKey = target.getAttribute?.('data-setting-bool');
      if (boolKey) {
        state.settings[boolKey] = target.checked;
        renderAll();
        return;
      }
      if (target.getAttribute?.('data-be-quota-win') === 'true') {
        state.settings.topbarQuotaWindow = target.value;
        renderAll();
        return;
      }
      const beToggleKey = target.getAttribute?.('data-be-toggle');
      if (beToggleKey) {
        const kind = target.getAttribute('data-be-kind');
        const hiddenKey = kind === 'topbar' ? 'topbarHidden' : 'composerHidden';
        const hid = state.settings[hiddenKey];
        state.settings[hiddenKey] = target.checked
          ? hid.filter((x) => x !== beToggleKey)
          : (hid.includes(beToggleKey) ? hid : [...hid, beToggleKey]);
        renderAll();
      }
    });

    document.addEventListener('input', (ev) => {
      const target = ev.target;
      if (target.id === 'inp-anatomy-search') {
        state.anatomyQuery = target.value;
        renderContextView();
        const fresh = $('inp-anatomy-search');
        if (fresh) {
          fresh.focus();
          fresh.setSelectionRange(fresh.value.length, fresh.value.length);
        }
        return;
      }
      if (target.id === 'rng-budget') {
        state.budgetDraftTokens = Number(target.value);
        renderContextView();
      }
    });

    // Tier 2 Shared Quick Peek Hover & Focus Tracking
    document.addEventListener('pointerover', (ev) => {
      const unit = ev.target.closest('[data-unit-key]');
      if (!unit) return;
      showPeek(unit, unit.getAttribute('data-unit-key'), unit.getAttribute('data-peek-source'));
    });

    document.addEventListener('pointerout', (ev) => {
      const unit = ev.target.closest('[data-unit-key]');
      if (!unit) return;
      const related = ev.relatedTarget?.closest?.('[data-unit-key]');
      if (!related) hidePeek(false);
    });

    document.addEventListener('focusin', (ev) => {
      const unit = ev.target.closest?.('[data-unit-key]');
      if (unit) showPeek(unit, unit.getAttribute('data-unit-key'), unit.getAttribute('data-peek-source'));
    });

    document.addEventListener('focusout', (ev) => {
      if (ev.target.closest?.('[data-unit-key]')) hidePeek(true);
    });

    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') {
        hidePeek(true);
        closeOverflow();
        if (state.dockMode === 'popover' && state.popoverOpen) {
          state.popoverOpen = false;
          renderWorkbenchChrome();
        }
      }
    });
  }

  bindEvents();
  renderAll();
})();
