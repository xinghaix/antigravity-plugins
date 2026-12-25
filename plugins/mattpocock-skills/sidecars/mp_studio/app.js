(() => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));

  const I18N = {
    zh: {
      loading: '加载中…',
      refreshTip: '刷新状态',
      syncBtn: '同步上游',
      syncingBtn: '同步中…',
      tabSkills: '技能编排',
      tabWorkflow: '流程领航',
      tabWorkspace: '项目工作台',
      tabSettings: '同步与设置',
      bucketSectionTitle: '技能分桶开关',
      bucketSectionSub: '默认开启 {promoted} 个核心技能，{extra} 个演进与扩展技能可按需开启',
      presetPromoted: '标准 {n}',
      presetCore: '精简主干',
      presetAll: '全量 {n}',
      deliverBtn: '投递到项目',
      skillsUnit: '技能',
      detailSectionTitle: '技能明细与指令预览',
      tabAll: '全部',
      tabEngineering: '核心工程',
      tabProductivity: '生产力',
      tabExtra: '扩展',
      searchPlaceholder: '搜索技能名称、/命令、触发方式（如：自动加载）或场景标签…',
      triggerAndStatusLabel: '触发与状态',
      invUser: '用户命令',
      invModel: '自动加载',
      statusEnabled: '已启用',
      statusDisabled: '未启用',
      scenarioLabel: '二级场景 (多选)',
      clearFilters: '重置筛选',
      previewBtn: '预览',
      collapseBtn: '收起',
      badgeBeta: '实验',
      badgeMisc: '扩展',
      badgeCollision: '内置同名提示',
      emptyFilterTitle: '没有匹配的技能',
      emptyFilterDesc: '尝试清空部分筛选条件或更换搜索关键词。',
      previewAdapted: 'Antigravity 原生指令',
      previewUpstream: '上游原版 SKILL.md',
      previewDeps: '调用技能',
      previewAgents: '叶子子代理',
      previewAdaptations: '原生适配',
      copyPromptBtn: '复制调用指令',
      sendChatBtn: '发送到对话',
      newSessionBtn: '新会话执行',
      slashHideBtn: '隐藏 / 菜单',
      slashShowBtn: '显示在 / 菜单',
      deliverOneBtn: '投递到当前项目',
      copiedToast: '已复制：{text}',
      sentToChatToast: '已发送到当前对话',
      newConvStartedToast: '已开启全新会话执行任务',
      sidecarAgentFallback: '当前视图外无法直接派发会话，已复制提示词，请粘贴使用',
      openedFileToast: '已在侧栏打开 {file}',
      filePaneFallback: '路径：{path}（已复制到剪贴板）',
      toggledOnToast: '已启用 {name}',
      toggledOffToast: '已停用 {name}',
      autoEnabledToast: '已自动联动启用依赖：{deps}',
      dependentsWarnToast: '提示：已启用的 {deps} 引用了此技能',
      bucketOnToast: '已开启 {name} 分桶 ({n} 个技能)',
      bucketOffToast: '已关闭 {name} 分桶',
      presetAppliedToast: '已应用预设（共启用 {n} 个技能）',
      syncDoneToast: '已同步上游 v{ver}（共 {n} 个技能）',
      deliverModalTitle: '投递技能到项目 .agents/skills/',
      deliverModalSub: '让协作者克隆仓库即可直接使用指定技能（自动补齐所需依赖）',
      targetWorkspaceLabel: '目标项目工作区',
      deliverScopeLabel: '投递范围',
      deliverEnabledOpt: '当前全局已启用的全部技能',
      deliverCoreOpt: '精简核心主干 (10 技能)',
      deliverSingleOpt: '仅指定单个技能',
      deliverModeLabel: '写入方式',
      deliverCopyOpt: '复制文件（推荐，可提交 Git 团队共享）',
      deliverLinkOpt: '软链接（跟随本地插件目录实时更新）',
      deliverManifestOpt: '写入 .agents/skills.json 清单（Antigravity 2.43+ 零复制引用）',
      deliverSingleNameLabel: '技能名称',
      cancelBtn: '取消',
      confirmDeliverBtn: '确认投递',
      deliveredToast: '已投递 {n} 个技能到项目 .agents/skills/',
      wsManifestTitle: '2.43+ 层级声明清单（.agents/skills.json / rules.json / plugins.json）',
      wsManifestSub: 'Antigravity 2.43+ 沿父目录至仓库根自动发现 skills.json（支持 ~/ 展开），无需复制文件即可按 include_only 激活技能',
      wsManifestGenBtn: '写入启用技能到 .agents/skills.json',
      wsManifestSavedToast: '已写入 .agents/skills.json 声明清单（已创建备份）',
      wsManifestResolved: '清单已解析技能 ({n})',
      wsManifestAncestors: '祖先链命中 ({n})',
      wsManifestRulesFound: '检测到 rules.json',
      wsManifestPluginsFound: '检测到 plugins.json',
      wsManifestEmpty: '当前仓库层级中未配置 .agents/skills.json。可点击右侧按钮零复制引用已启用技能。',
      wsRulesBudgetTitle: '2.43+ 规则体积与上下文预算（单文件 24 KB / 汇总 20K Tokens）',
      wsRulesBudgetSub: '超 24,000 字节将按行截断；汇总超 20,000 Tokens（defaultRulesBudget）后将降级为文件路径指针',
      wsRulesBudgetOverCap: '超 24KB 上限',
      wsRulesBudgetOverTotal: '超 20K 总预算',
      wsRulesBudgetEmpty: '当前目录向上至仓库根未发现 AGENTS.md / GEMINI.md / .agents/rules/*.md',
      wsConvTitle: '2.43+ 原生会话追踪（ConversationService）',
      wsConvSub: '直连本地 Language Server 查看、标星、置顶、归档或删除当前项目会话',
      wsConvRefreshBtn: '刷新会话',
      wsConvFilterStudio: '仅看 mp-studio',
      wsConvFilterAll: '全部项目会话',
      wsConvFilterArchived: '含已归档',
      wsConvOpenBtn: '切换打开',
      wsConvPinBtn: '置顶',
      wsConvUnpinBtn: '取消置顶',
      wsConvStarBtn: '标星',
      wsConvUnstarBtn: '取消标星',
      wsConvArchiveBtn: '归档',
      wsConvUnarchiveBtn: '取消归档',
      wsConvDeleteBtn: '删除',
      wsConvDeleteConfirm: '确认永久删除此会话及其全部记录？该操作不可撤销；若仅想隐藏且保留对话记录，建议改用「归档」。',
      wsConvEmpty: '暂无匹配的会话记录。点击任意技能或波次的「新会话执行」即可创建带标签的会话。',
      wsConvUpdatedToast: '已更新会话状态',
      wsConvDeletedToast: '已永久删除会话',
      convModelLabel: '新会话模型',
      orchModelTierLabel: 'Workflow 模型档位',
      orchChannelsBadge: '推荐启用 Swarm Channels (@#channel)',
      noWorkspaceErr: '请先在「项目工作台」关联一个本地项目目录',
      // Workflow tab
      wfSpineTitle: '主干研发流水线（Idea → Ship Spine）',
      wfSpineSub: '点击任意阶段查看最佳实践、阶段边界建议并一键复制调用指令',
      wfOnRampsTitle: '三大快捷入口（On-Ramps）',
      wfOnRampsSub: '非标准新需求场景直接从对应入口切入，再合流回主干',
      wfPhaseTitle: '上下文阶段边界速查（Phase Boundaries）',
      wfPhaseSub: '决定什么时候继续、压缩、新开会话、使用 run_workflow 或多智能体 Swarm',
      wfPhaseAdvice: '阶段边界建议',
      wfRecipesTitle: 'Antigravity 2.43+ 原生多智能体编排蓝图',
      wfRecipesSub: '基于 run_workflow Python DAG（模型档位/有状态审查/trajectory）、Native Swarm Channels 与 schedule/automation',
      previewRecipeBtn: '查看脚本',
      orchestrateBtn: '⚡ 2.43 编排执行',
      orchModalTitleFeature: '2.43+ 拓扑波次编排 · {name}',
      orchModalTitleRecipe: '2.43+ 编排蓝图 · {name}',
      orchModalSubFeature: '基于 .scratch Blocked-by 依赖自动生成 run_workflow / Swarm 执行方案',
      orchCycleWarn: '检测到循环依赖或未知前置阻塞：{items}',
      waveLabel: '波次 {n} ({mode})',
      waveParallel: '可并发 {k}',
      waveSingle: '单票据',
      // Workspace tab
      wsLabel: '当前工作区:',
      wsNone: '尚未关联工作区',
      wsPathPlaceholder: '输入项目绝对路径或 ~/Projects/...',
      wsAddBtn: '关联工作区',
      wsRemoveBtn: '移除关联',
      wsDeliveredTitle: '项目级 .agents/skills/ 投递管理',
      wsDeliveredSub: '独立于全局插件生效，适合团队随仓库共享',
      wsDeliveredEmpty: '当前项目 .agents/skills/ 还没有投递任何技能。',
      wsSetupTitle: '可视化仓库初始化（替代多轮对话版 /setup-matt-pocock-skills）',
      wsSetupSub: '一键生成 docs/agents/*.md 并幂等写入引导规则文件（写入前自动备份）',
      wsTrackerLabel: 'Issue Tracker 类型',
      wsLayoutLabel: '领域文档结构',
      wsRuleTargetLabel: '规则写入目标',
      wsSyncGhLabel: '同时通过 gh CLI 在 GitHub 创建缺失的 5 个 Triage 标签',
      wsSaveSetupBtn: '保存并生成仓库配置',
      wsSetupSavedToast: '仓库初始化配置已写入（已创建安全备份）',
      wsBoardTitle: 'Tracer-Bullet 票据前沿看板（.scratch/*/issues/*.md）',
      wsBoardSub: '自动解析 Blocked by 依赖边，识别可立即并发派发的 Ready Frontier',
      wsColReady: '就绪前沿 Ready',
      wsColBlocked: '阻塞中 Blocked',
      wsColDone: '已完成 Done',
      wsBoardEmpty: '未检测到 .scratch/*/issues/*.md 票据文件。运行 /to-tickets 并选择本地 Markdown 追踪器后即可在此查看依赖图。',
      wsGlossaryTitle: '领域通用语言（GLOSSARY.md）与 ADR 记录',
      wsGlossarySaveBtn: '保存 GLOSSARY.md',
      wsGlossarySavedToast: 'GLOSSARY.md 已保存',
      // Settings tab
      stSidebarTitle: '在左侧侧边栏显示快捷入口',
      stSidebarSub: '在 Antigravity 左侧导航栏「插件」下方显示 Mattpocock Skills 入口（默认开启）',
      stSidebarOnToast: '已开启左侧侧边栏入口',
      stSidebarOffToast: '已隐藏左侧侧边栏入口',
      stUpstreamTitle: '上游仓库同步（mattpocock/skills）',
      stInstallTitle: '插件安装模式与全局动态开关',
      stInstallSub: '默认使用软链接模式（--link）跟随源码更新；切换到独立复制模式（--copy）可实现不污染 Git 仓库的全局动态开关',
      stSwitchLinkBtn: '切换为软链接模式 (--link · 默认)',
      stSwitchCopyBtn: '切换为独立复制模式 (--copy)',
      stResetBtn: '恢复默认 27 个正式技能',
      stBackupTitle: '工作区配置安全备份历史',
      stBackupRestoreBtn: '回滚此快照',
      stRestoredToast: '已恢复配置快照',
    },
    en: {
      loading: 'Loading…',
      refreshTip: 'Refresh state',
      syncBtn: 'Sync Upstream',
      syncingBtn: 'Syncing…',
      tabSkills: 'Skills',
      tabWorkflow: 'Workflow',
      tabWorkspace: 'Workspace Hub',
      tabSettings: 'Sync & Settings',
      bucketSectionTitle: 'Skill Bucket Toggles',
      bucketSectionSub: '{promoted} promoted skills enabled by default; {extra} experimental & utility skills optional',
      presetPromoted: 'Standard {n}',
      presetCore: 'Core Spine',
      presetAll: 'All {n}',
      deliverBtn: 'Deliver to Repo',
      skillsUnit: 'skills',
      detailSectionTitle: 'Skills Catalog & Instruction Preview',
      tabAll: 'All',
      tabEngineering: 'Engineering',
      tabProductivity: 'Productivity',
      tabExtra: 'Extended',
      searchPlaceholder: 'Search skill name, /command, trigger, or scenario tag…',
      triggerAndStatusLabel: 'Trigger & Status',
      invUser: 'User Command',
      invModel: 'Auto-Loaded',
      statusEnabled: 'Enabled',
      statusDisabled: 'Disabled',
      scenarioLabel: 'Scenarios (Multi)',
      clearFilters: 'Reset Filters',
      previewBtn: 'Preview',
      collapseBtn: 'Hide',
      badgeBeta: 'Beta',
      badgeMisc: 'Misc',
      badgeCollision: 'Built-in Name Note',
      emptyFilterTitle: 'No matching skills',
      emptyFilterDesc: 'Try clearing filters or changing your search query.',
      previewAdapted: 'Antigravity Native',
      previewUpstream: 'Upstream Original',
      previewDeps: 'Calls Skills',
      previewAgents: 'Leaf Subagents',
      previewAdaptations: 'Adaptations',
      copyPromptBtn: 'Copy Prompt',
      sendChatBtn: 'Send to Chat',
      newSessionBtn: 'New Session',
      slashHideBtn: 'Hide from / menu',
      slashShowBtn: 'Show in / menu',
      deliverOneBtn: 'Deliver to Active Repo',
      copiedToast: 'Copied: {text}',
      sentToChatToast: 'Dispatched prompt to active conversation',
      newConvStartedToast: 'Started fresh conversation for task',
      sidecarAgentFallback: 'Host agent bridge unavailable; prompt copied to clipboard',
      openedFileToast: 'Opened {file} in Aux Pane',
      filePaneFallback: 'Path copied: {path}',
      toggledOnToast: 'Enabled {name}',
      toggledOffToast: 'Disabled {name}',
      autoEnabledToast: 'Auto-enabled dependencies: {deps}',
      dependentsWarnToast: 'Note: enabled skill(s) {deps} reference this skill',
      bucketOnToast: 'Enabled {name} ({n} skills)',
      bucketOffToast: 'Disabled {name}',
      presetAppliedToast: 'Applied preset ({n} skills enabled)',
      syncDoneToast: 'Synced upstream v{ver} ({n} skills)',
      deliverModalTitle: 'Deliver Skills to .agents/skills/',
      deliverModalSub: 'Share skills directly in a project repository (dependencies resolved automatically)',
      targetWorkspaceLabel: 'Target Workspace',
      deliverScopeLabel: 'Scope',
      deliverEnabledOpt: 'All currently enabled global skills',
      deliverCoreOpt: 'Core Spine (10 skills)',
      deliverSingleOpt: 'Single skill only',
      deliverModeLabel: 'Delivery Mode',
      deliverCopyOpt: 'Copy files (recommended for Git team sharing)',
      deliverLinkOpt: 'Symlink (follows local plugin updates)',
      deliverManifestOpt: 'Write .agents/skills.json manifest (Antigravity 2.43+ zero-copy)',
      deliverSingleNameLabel: 'Skill Name',
      cancelBtn: 'Cancel',
      confirmDeliverBtn: 'Deliver',
      deliveredToast: 'Delivered {n} skills to .agents/skills/',
      wsManifestTitle: '2.43+ Hierarchical Manifests (.agents/skills.json / rules.json / plugins.json)',
      wsManifestSub: 'Antigravity 2.43+ walks up to repo root to auto-load .agents/skills.json (with ~/ expansion) without copying skill folders',
      wsManifestGenBtn: 'Write Enabled Skills to .agents/skills.json',
      wsManifestSavedToast: 'Updated .agents/skills.json manifest (backup created)',
      wsManifestResolved: 'Resolved in manifest ({n})',
      wsManifestAncestors: 'Ancestor configs ({n})',
      wsManifestRulesFound: 'rules.json detected',
      wsManifestPluginsFound: 'plugins.json detected',
      wsManifestEmpty: 'No .agents/skills.json found along ancestor chain yet. Click to link enabled skills zero-copy.',
      wsRulesBudgetTitle: '2.43+ Rules Size & Context Budget (24 KB / file · 20K tokens total)',
      wsRulesBudgetSub: 'Rule files over 24,000 bytes are truncated on line boundaries; over 20,000 aggregate tokens demotes to path pointers',
      wsRulesBudgetOverCap: 'Over 24KB Cap',
      wsRulesBudgetOverTotal: 'Over 20K Budget',
      wsRulesBudgetEmpty: 'No AGENTS.md, GEMINI.md, or .agents/rules/*.md found up to repo root.',
      wsConvTitle: '2.43+ Native Conversation Tracker (ConversationService)',
      wsConvSub: 'Inspect, focus, star, pin, archive, or delete workspace sessions directly on the local Language Server',
      wsConvRefreshBtn: 'Refresh',
      wsConvFilterStudio: 'mp-studio only',
      wsConvFilterAll: 'All project sessions',
      wsConvFilterArchived: 'Include archived',
      wsConvOpenBtn: 'Open',
      wsConvPinBtn: 'Pin',
      wsConvUnpinBtn: 'Unpin',
      wsConvStarBtn: 'Star',
      wsConvUnstarBtn: 'Unstar',
      wsConvArchiveBtn: 'Archive',
      wsConvUnarchiveBtn: 'Unarchive',
      wsConvDeleteBtn: 'Delete',
      wsConvDeleteConfirm: 'Permanently delete this conversation and its transcript? This cannot be undone — use Archive instead to keep its transcript.',
      wsConvEmpty: 'No matching conversations yet. Use New Session on any skill or wave to start a tagged session.',
      wsConvUpdatedToast: 'Conversation updated',
      wsConvDeletedToast: 'Conversation permanently deleted',
      convModelLabel: 'Session Model',
      orchModelTierLabel: 'Workflow Tier',
      orchChannelsBadge: 'Swarm Channels (@#channel) recommended',
      noWorkspaceErr: 'Please add a workspace path in Workspace Hub first',
      wfSpineTitle: 'Idea → Ship Spine',
      wfSpineSub: 'Click any stage to inspect guidance, phase-boundary advice, and copy starter prompt',
      wfOnRampsTitle: 'Entry On-Ramps',
      wfOnRampsSub: 'Enter from incoming issues, bugs, or oversized foggy projects',
      wfPhaseTitle: 'Phase Boundaries Cheat-Sheet',
      wfPhaseSub: 'When to continue, compact, start a new conversation, run_workflow, or launch a native Swarm',
      wfPhaseAdvice: 'Phase Boundary Advice',
      wfRecipesTitle: 'Antigravity 2.43+ Multi-Agent Orchestration Blueprints',
      wfRecipesSub: 'Ready-to-run run_workflow Python DAGs (model tiers, stateful review, trajectory), Swarm Channels, and schedule/automation',
      previewRecipeBtn: 'Inspect Script',
      orchestrateBtn: '⚡ 2.43 Orchestrate',
      orchModalTitleFeature: '2.43+ Wave Orchestration · {name}',
      orchModalTitleRecipe: '2.43+ Blueprint · {name}',
      orchModalSubFeature: 'Generated runnable run_workflow / Swarm execution plan from .scratch dependency edges',
      orchCycleWarn: 'Dependency cycle or missing external blocker detected: {items}',
      waveLabel: 'Wave {n} ({mode})',
      waveParallel: '{k} parallel',
      waveSingle: 'single',
      wsLabel: 'Workspace:',
      wsNone: 'No workspace linked',
      wsPathPlaceholder: 'Enter project path, e.g. ~/Projects/my-app',
      wsAddBtn: 'Add',
      wsRemoveBtn: 'Remove',
      wsDeliveredTitle: 'Project .agents/skills/ Delivery',
      wsDeliveredSub: 'Overrides global skills inside this repository',
      wsDeliveredEmpty: 'No skills delivered to .agents/skills/ in this workspace yet.',
      wsSetupTitle: 'Visual Repo Setup (replaces multi-turn /setup-matt-pocock-skills)',
      wsSetupSub: 'Generate docs/agents/*.md and idempotently update steering files (auto-backed up)',
      wsTrackerLabel: 'Issue Tracker',
      wsLayoutLabel: 'Domain Doc Layout',
      wsRuleTargetLabel: 'Steering Rule Target',
      wsSyncGhLabel: 'Also create missing triage labels on GitHub via gh CLI',
      wsSaveSetupBtn: 'Save Repo Setup',
      wsSetupSavedToast: 'Repo setup saved (backup created)',
      wsBoardTitle: 'Tracer-Bullet Ticket Frontier (.scratch/*/issues/*.md)',
      wsBoardSub: 'Parses Blocked by edges to highlight the unblocked Ready Frontier',
      wsColReady: 'Ready Frontier',
      wsColBlocked: 'Blocked',
      wsColDone: 'Done',
      wsBoardEmpty: 'No .scratch/*/issues/*.md tickets found yet.',
      wsGlossaryTitle: 'Domain Glossary (GLOSSARY.md) & ADRs',
      wsGlossarySaveBtn: 'Save GLOSSARY.md',
      wsGlossarySavedToast: 'GLOSSARY.md saved',
      stSidebarTitle: 'Show in Left Sidebar',
      stSidebarSub: 'Display a Mattpocock Skills shortcut below Plugins in the Antigravity left sidebar (enabled by default)',
      stSidebarOnToast: 'Left sidebar entry enabled',
      stSidebarOffToast: 'Left sidebar entry hidden',
      stUpstreamTitle: 'Upstream Sync (mattpocock/skills)',
      stInstallTitle: 'Plugin Install Mode & Global Dynamic Toggles',
      stInstallSub: 'Default symlink (--link) tracks this repo directly; standalone copy (--copy) supports untracked global dynamic skill toggling',
      stSwitchLinkBtn: 'Switch to Symlink (--link · Default)',
      stSwitchCopyBtn: 'Switch to Standalone Copy (--copy)',
      stResetBtn: 'Reset to Default 27 Promoted Skills',
      stBackupTitle: 'Workspace Config Backup Snapshots',
      stBackupRestoreBtn: 'Restore',
      stRestoredToast: 'Restored snapshot',
    },
  };

  let lang = localStorage.getItem('mp_studio_lang') === 'en' ? 'en' : 'zh';
  function t(key, vars = {}) {
    const dict = I18N[lang] || I18N.zh;
    let str = dict[key] ?? I18N.zh[key] ?? key;
    for (const [k, v] of Object.entries(vars)) {
      str = str.replaceAll(`{${k}}`, String(v ?? ''));
    }
    return str;
  }

  function applyStaticI18n() {
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
    $('btn-lang').textContent = lang === 'en' ? '中' : 'EN';
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      el.title = t(el.dataset.i18nTitle);
    });
  }

  // Sync light/dark theme dynamically from Antigravity 2.36+ host `theme-change`
  // messages (`payload.themeType`) with luminance fallback for standalone mode.
  function syncTheme() {
    const probe = document.createElement('span');
    probe.style.cssText = 'position:absolute;visibility:hidden;color:var(--background, #141517)';
    document.documentElement.appendChild(probe);
    const c = getComputedStyle(probe).color;
    probe.remove();
    const nums = (c.match(/[\d.]+/g) || []).map(Number);
    if (nums.length < 3) return;
    const scale = c.startsWith('color(') ? 1 : 255;
    const [r, g, b] = nums.slice(0, 3).map((v) => v / scale);
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    document.documentElement.dataset.theme = lum < 0.5 ? 'dark' : 'light';
  }
  function applyHostThemeType(themeType) {
    const norm = String(themeType || '').trim().toLowerCase();
    if (/dark|black/.test(norm)) {
      document.documentElement.dataset.theme = 'dark';
      return true;
    }
    if (/light/.test(norm)) {
      document.documentElement.dataset.theme = 'light';
      return true;
    }
    return false;
  }
  window.addEventListener('message', (event) => {
    if (event.data?.type !== 'theme-change') return;
    const themeType = event.data?.payload?.themeType;
    if (!applyHostThemeType(themeType)) {
      queueMicrotask(syncTheme);
    }
  });
  syncTheme();
  new MutationObserver(syncTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['style'] });

  async function api(path, body = null) {
    const f = window.sidecar?.fetch ? window.sidecar.fetch.bind(window.sidecar) : fetch;
    const opts = body === null
      ? { method: 'GET' }
      : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) };
    const res = await f(path, opts);
    const json = await res.json();
    if (!res.ok || json.ok === false) {
      throw new Error(json.error || `HTTP ${res.status}`);
    }
    return json;
  }

  function toast(msg, type = 'ok') {
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = msg;
    $('toast-root').appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }

  function execCommandCopy(str) {
    if (typeof document === 'undefined' || typeof document.createElement !== 'function') {
      return false;
    }
    const host = document.body || document.documentElement;
    if (!host) return false;
    const prevActive = document.activeElement;
    const ta = document.createElement('textarea');
    ta.value = str;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;padding:0;border:0;outline:0;opacity:0;pointer-events:none;';
    host.appendChild(ta);
    let ok = false;
    try {
      try { ta.focus({ preventScroll: true }); } catch { try { ta.focus(); } catch { /* ignore */ } }
      ta.select();
      if (typeof ta.setSelectionRange === 'function') {
        ta.setSelectionRange(0, str.length);
      }
      ok = typeof document.execCommand === 'function' && Boolean(document.execCommand('copy'));
    } catch {
      ok = false;
    } finally {
      ta.remove();
      if (prevActive && typeof prevActive.focus === 'function' && prevActive !== document.body) {
        try { prevActive.focus({ preventScroll: true }); } catch { /* ignore */ }
      }
    }
    return ok;
  }

  async function writeClipboardText(text) {
    const str = String(text ?? '');
    if (!str) return false;
    if (typeof navigator !== 'undefined' && typeof navigator.clipboard?.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(str);
        return true;
      } catch {
        // Async Clipboard API is often blocked in cross-origin/sandboxed sidecar iframes.
      }
    }
    if (execCommandCopy(str)) {
      return true;
    }
    const isRemoteHost = Boolean(window.__ANTIGRAVITY_SIDECAR_CONFIG__?.remoteHost);
    if (!isRemoteHost) {
      try {
        const res = await api('/api/clipboard', { text: str });
        if (res?.ok !== false) return true;
      } catch {
        // Local system clipboard unavailable
      }
    }
    return false;
  }

  async function copyText(text) {
    const str = String(text ?? '');
    const copied = await writeClipboardText(str);
    if (copied) {
      toast(t('copiedToast', { text: str.length > 42 ? `${str.slice(0, 42)}…` : str }), 'ok');
    } else {
      toast('Clipboard unavailable', 'warn');
    }
  }

  async function sendToChat(prompt) {
    if (!prompt) return;
    if (window.sidecar?.agent?.sendMessage) {
      try {
        await window.sidecar.agent.sendMessage(prompt);
        toast(t('sentToChatToast'), 'ok');
        return;
      } catch { /* fallback below */ }
    }
    await writeClipboardText(prompt);
    toast(t('sidecarAgentFallback'), 'warn');
  }

  async function runInNewSession(prompt, title = '', tags = ['mp-studio'], modelOverride = '') {
    if (!prompt) return;
    const model = modelOverride || state.conversationModel || 'flash';
    if (state.data?.capabilities?.conversationService) {
      try {
        const res = await api('/api/conversations/create', {
          title: title || undefined,
          tags,
          prompt,
          model,
        });
        const cid = res?.conversation?.id;
        if (cid && window.sidecar?.ui?.toggleConversation) {
          try { await window.sidecar.ui.toggleConversation(cid); } catch { /* ignore */ }
        }
        toast(t('newConvStartedToast'), 'ok');
        if (state.activeTab === 'workspace') {
          await loadConversations();
          renderMain();
        }
        return;
      } catch { /* fallback below */ }
    }
    if (window.sidecar?.agent?.startConversation) {
      try {
        const conv = await window.sidecar.agent.startConversation(prompt, title || undefined);
        if (conv?.id && window.sidecar?.ui?.toggleConversation) {
          try { await window.sidecar.ui.toggleConversation(conv.id); } catch { /* ignore */ }
        }
        toast(t('newConvStartedToast'), 'ok');
        return;
      } catch { /* fallback below */ }
    }
    await writeClipboardText(prompt);
    toast(t('sidecarAgentFallback'), 'warn');
  }

  async function openFileInPane(relOrAbsPath) {
    if (!relOrAbsPath) return;
    const baseWs = state.selectedWorkspace || state.data?.activeWorkspace?.path || '';
    const isAbs = relOrAbsPath.startsWith('/') || /^[a-zA-Z]:[\\/]/.test(relOrAbsPath) || relOrAbsPath.startsWith('file://');
    const absPath = isAbs
      ? relOrAbsPath
      : (baseWs ? `${baseWs.replace(/\/$/, '')}/${relOrAbsPath.replace(/^\.\//, '')}` : relOrAbsPath);
    if (window.sidecar?.ui?.toggleAuxPane) {
      try {
        const uri = absPath.startsWith('file://') ? absPath : `file://${encodeURI(absPath)}`;
        await window.sidecar.ui.toggleAuxPane({ tabType: 'fileView', uri });
        toast(t('openedFileToast', { file: relOrAbsPath.split('/').pop() }), 'ok');
        return;
      } catch { /* fallback below */ }
    }
    await writeClipboardText(absPath);
    toast(t('filePaneFallback', { path: absPath }), 'warn');
  }

  const storedConvModel = localStorage.getItem('mp_studio_model');
  const state = {
    data: null,
    activeTab: 'skills',      // skills | workflow | workspace | settings
    bucketTab: 'all',         // all | engineering | productivity | extra
    search: '',
    invocationFilter: '',     // '' | user | model
    enabledFilter: '',        // '' | enabled | disabled
    scenarioFilters: new Set(),
    expandedSkill: '',
    previewCache: new Map(),
    previewTab: 'adapted',    // adapted | upstream | <companion>
    selectedWorkflowId: 'grill',
    selectedWorkspace: '',
    hostWorkspaceUris: [],    // 2.36+ dynamic workspace URIs
    orchestrate: null,        // { plan, activeView, feature, recipeId, modelTier }
    backups: [],
    conversations: [],
    conversationsAvailable: false,
    convFilter: 'mp-studio',  // 'mp-studio' | 'all'
    convIncludeArchived: false,
    conversationModel: ['flash_lite', 'flash', 'pro'].includes(storedConvModel) ? storedConvModel : 'flash',
    convLoaded: false,
    syncing: false,
  };

  async function loadConversations() {
    try {
      const tags = state.convFilter === 'mp-studio' ? ['mp-studio'] : undefined;
      const res = await api('/api/conversations/query', {
        pageSize: 20,
        includeArchived: state.convIncludeArchived,
        tags,
      });
      state.conversationsAvailable = Boolean(res?.available);
      state.conversations = Array.isArray(res?.conversations) ? res.conversations : [];
      state.convLoaded = true;
    } catch {
      state.conversations = [];
      state.convLoaded = true;
    }
  }

  async function refresh() {
    try {
      const payload = (state.selectedWorkspace || state.hostWorkspaceUris.length)
        ? await api('/api/state/query', {
            workspace: state.selectedWorkspace,
            workspaceUris: state.hostWorkspaceUris,
          })
        : await api('/api/state');
      state.data = payload;
      if (payload.activeWorkspace?.path) {
        state.selectedWorkspace = payload.activeWorkspace.path;
      } else if (payload.workspaces?.length && !state.selectedWorkspace) {
        state.selectedWorkspace = payload.workspaces[0].path;
      }
      renderHeader();
      renderMain();
    } catch (err) {
      toast(err.message, 'err');
    }
  }

  async function loadBackups() {
    try {
      const res = await api('/api/backups');
      state.backups = res.backups || [];
    } catch {
      state.backups = [];
    }
  }

  function renderHeader() {
    if (!state.data) return;
    const skills = state.data.skills || [];
    const enabledCount = skills.filter((s) => s.enabled).length;
    $('summary-pill').textContent = `${enabledCount} / ${skills.length} ${lang === 'en' ? 'enabled' : '已启用'}`;
    const mode = state.data.install?.installMode || 'not_installed';
    $('mode-pill').textContent = mode === 'symlink' ? '--link' : (mode === 'copy' ? '--copy' : 'local');
  }

  function renderMain() {
    if (!state.data) return;
    const root = $('main-content');
    if (state.activeTab === 'skills') {
      root.innerHTML = renderSkillsTab();
      bindSkillsEvents();
    } else if (state.activeTab === 'workflow') {
      root.innerHTML = renderWorkflowTab();
      bindWorkflowEvents();
    } else if (state.activeTab === 'workspace') {
      root.innerHTML = renderWorkspaceTab();
      bindWorkspaceEvents();
    } else {
      root.innerHTML = renderSettingsTab();
      bindSettingsEvents();
    }
  }

  function getScenarioLabel(id) {
    const sc = (state.data?.scenarios || []).find((x) => x.id === id);
    if (!sc) return id;
    return lang === 'en' ? sc.labelEn : sc.labelZh;
  }

  function filteredSkills({ ignoreScenario = false } = {}) {
    const all = state.data?.skills || [];
    const q = state.search.trim().toLowerCase();
    return all.filter((s) => {
      if (state.bucketTab === 'engineering' && s.bucket !== 'engineering') return false;
      if (state.bucketTab === 'productivity' && s.bucket !== 'productivity') return false;
      if (state.bucketTab === 'extra' && s.bucket !== 'in-progress' && s.bucket !== 'misc') return false;
      if (state.invocationFilter && s.invocation !== state.invocationFilter) return false;
      if (state.enabledFilter === 'enabled' && !s.enabled) return false;
      if (state.enabledFilter === 'disabled' && s.enabled) return false;
      if (!ignoreScenario && state.scenarioFilters.size > 0 && !state.scenarioFilters.has(s.scenario)) return false;
      if (q) {
        const hay = [
          s.name,
          `/${s.name}`,
          s.zhSummary,
          s.enSummary,
          s.description,
          getScenarioLabel(s.scenario),
          s.invocation === 'user' ? '用户命令 user' : '自动加载 model',
        ].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderSkillsTab() {
    const data = state.data;
    const all = data.skills || [];
    const promotedTotal = all.filter((s) => s.defaultEnabled).length;
    const extraTotal = all.length - promotedTotal;
    const engTotal = all.filter((s) => s.bucket === 'engineering').length;
    const prodTotal = all.filter((s) => s.bucket === 'productivity').length;
    const invUserCount = all.filter((s) => s.invocation === 'user').length;
    const invModelCount = all.filter((s) => s.invocation === 'model').length;
    const enCount = all.filter((s) => s.enabled).length;
    const disCount = all.length - enCount;

    const bucketsHtml = (data.buckets || []).map((b) => {
      const title = lang === 'en' ? b.titleEn : b.titleZh;
      const desc = lang === 'en' ? b.descEn : b.descZh;
      const allOn = b.enabledCount === b.totalCount && b.totalCount > 0;
      const partial = b.enabledCount > 0 && b.enabledCount < b.totalCount;
      const countText = partial
        ? `${b.enabledCount}/${b.totalCount} ${t('skillsUnit')}`
        : `${b.totalCount} ${t('skillsUnit')}`;
      return `
        <article class="bucket-card ${b.enabledCount > 0 ? 'bucket-active' : ''}">
          <div class="bucket-card-top">
            <div class="bucket-title-wrap">
              <span class="bucket-title">${esc(title)}</span>
              <span class="bucket-count-badge">${esc(countText)}</span>
            </div>
            <label class="switch" title="${esc(title)}">
              <input type="checkbox" class="bucket-switch" data-bucket="${esc(b.id)}" ${allOn || partial ? 'checked' : ''}>
              <span class="switch-track"></span>
            </label>
          </div>
          <p class="bucket-desc">${esc(desc)}</p>
        </article>
      `;
    }).join('');

    const scenarioCounts = new Map();
    for (const s of filteredSkills({ ignoreScenario: true })) {
      scenarioCounts.set(s.scenario, (scenarioCounts.get(s.scenario) || 0) + 1);
    }

    const scenariosHtml = (data.scenarios || []).map((sc) => {
      const cnt = scenarioCounts.get(sc.id) || 0;
      const active = state.scenarioFilters.has(sc.id);
      return `<button type="button" class="chip ${active ? 'active' : ''}" data-scenario="${esc(sc.id)}">${esc(lang === 'en' ? sc.labelEn : sc.labelZh)} (${cnt})</button>`;
    }).join('');

    const hasActiveFilters = Boolean(
      state.search || state.invocationFilter || state.enabledFilter || state.scenarioFilters.size > 0 || state.bucketTab !== 'all',
    );

    const visible = filteredSkills();
    const listHtml = visible.length === 0
      ? `<div class="empty-box"><strong>${esc(t('emptyFilterTitle'))}</strong><p>${esc(t('emptyFilterDesc'))}</p><button type="button" id="btn-reset-filters-empty" class="btn btn-secondary btn-sm">${esc(t('clearFilters'))}</button></div>`
      : visible.map((s) => renderSkillRow(s)).join('');

    return `
      <section>
        <div class="section-header">
          <div class="section-title-group">
            <h2 class="section-title">${esc(t('bucketSectionTitle'))}</h2>
            <span class="section-sub">${esc(t('bucketSectionSub', { promoted: promotedTotal, extra: extraTotal }))}</span>
          </div>
          <div class="preset-row">
            <button type="button" class="btn btn-secondary btn-xs" data-preset="promoted">${esc(t('presetPromoted', { n: promotedTotal }))}</button>
            <button type="button" class="btn btn-secondary btn-xs" data-preset="core">${esc(t('presetCore'))}</button>
            <button type="button" class="btn btn-secondary btn-xs" data-preset="all">${esc(t('presetAll', { n: all.length }))}</button>
            <button type="button" id="btn-open-deliver" class="btn btn-primary btn-xs">${esc(t('deliverBtn'))}</button>
          </div>
        </div>
        <div class="bucket-grid">${bucketsHtml}</div>
      </section>

      <section>
        <div class="section-header">
          <div class="section-title-group">
            <h2 class="section-title">${esc(t('detailSectionTitle'))}</h2>
          </div>
        </div>

        <div class="toolbar-row">
          <div class="segmented-tabs" role="tablist">
            <button type="button" class="seg-tab ${state.bucketTab === 'all' ? 'active' : ''}" data-btab="all">${esc(t('tabAll'))} (${all.length})</button>
            <button type="button" class="seg-tab ${state.bucketTab === 'engineering' ? 'active' : ''}" data-btab="engineering">${esc(t('tabEngineering'))} (${engTotal})</button>
            <button type="button" class="seg-tab ${state.bucketTab === 'productivity' ? 'active' : ''}" data-btab="productivity">${esc(t('tabProductivity'))} (${prodTotal})</button>
            <button type="button" class="seg-tab ${state.bucketTab === 'extra' ? 'active' : ''}" data-btab="extra">${esc(t('tabExtra'))} (${extraTotal})</button>
          </div>
          <label class="search-box">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
            </svg>
            <input id="skill-search" type="search" value="${esc(state.search)}" placeholder="${esc(t('searchPlaceholder'))}" autocomplete="off">
            <kbd class="kbd-hint">/</kbd>
          </label>
        </div>

        <div class="facets-card">
          <div class="facet-row">
            <span class="facet-label">${esc(t('triggerAndStatusLabel'))}</span>
            <button type="button" class="chip ${state.invocationFilter === 'user' ? 'active' : ''}" data-inv="user">${esc(t('invUser'))} (${invUserCount})</button>
            <button type="button" class="chip ${state.invocationFilter === 'model' ? 'active' : ''}" data-inv="model">${esc(t('invModel'))} (${invModelCount})</button>
            <span class="facet-divider"></span>
            <button type="button" class="chip ${state.enabledFilter === 'enabled' ? 'active' : ''}" data-en="enabled">${esc(t('statusEnabled'))} (${enCount})</button>
            <button type="button" class="chip ${state.enabledFilter === 'disabled' ? 'active' : ''}" data-en="disabled">${esc(t('statusDisabled'))} (${disCount})</button>
            ${hasActiveFilters ? `<button type="button" id="btn-reset-filters" class="btn btn-ghost btn-xs" style="margin-left:auto">${esc(t('clearFilters'))}</button>` : ''}
          </div>
          <div class="facet-row">
            <span class="facet-label">${esc(t('scenarioLabel'))}</span>
            ${scenariosHtml}
          </div>
        </div>

        <div class="skills-list-card">${listHtml}</div>
      </section>
    `;
  }

  function renderSkillRow(s) {
    const isExpanded = state.expandedSkill === s.name;
    const displayName = s.invocation === 'user' ? `/${s.name}` : s.name;
    const invLabel = s.invocation === 'user' ? t('invUser') : t('invModel');
    const summary = lang === 'en' ? s.enSummary : s.zhSummary;
    const bucketBadge = s.bucket === 'in-progress'
      ? `<span class="badge">${esc(t('badgeBeta'))}</span>`
      : (s.bucket === 'misc' ? `<span class="badge">${esc(t('badgeMisc'))}</span>` : '');
    const collisionBadge = s.collisionNote
      ? `<span class="badge badge-warn" title="${esc(s.collisionNote)}">${esc(t('badgeCollision'))}</span>`
      : '';
    const orchBadge = s.orchestration?.engineLabel
      ? `<span class="badge badge-engine">${esc(s.orchestration.engineLabel)}</span>`
      : '';

    return `
      <div class="skill-item ${s.enabled ? '' : 'skill-disabled'} ${isExpanded ? 'expanded' : ''}" data-skill="${esc(s.name)}">
        <div class="skill-row">
          <div class="skill-main">
            <button type="button" class="skill-name-btn" data-copy-prompt="${esc(s.samplePrompt)}" title="${esc(s.samplePrompt)}">${esc(displayName)}</button>
            <span class="skill-badges">
              <span class="badge ${s.invocation === 'user' ? 'badge-user' : 'badge-model'}">${esc(invLabel)}</span>
              <span class="badge">${esc(getScenarioLabel(s.scenario))}</span>
              ${orchBadge}
              ${bucketBadge}
              ${collisionBadge}
            </span>
            <span class="skill-summary" title="${esc(summary)}">${esc(summary)}</span>
          </div>
          <div class="skill-actions">
            <button type="button" class="preview-btn" data-preview="${esc(s.name)}">${esc(isExpanded ? t('collapseBtn') : t('previewBtn'))} ${isExpanded ? '▴' : '▾'}</button>
            <label class="switch">
              <input type="checkbox" class="skill-switch" data-skill="${esc(s.name)}" ${s.enabled ? 'checked' : ''}>
              <span class="switch-track"></span>
            </label>
          </div>
        </div>
        ${isExpanded ? renderPreviewDrawer(s) : ''}
      </div>
    `;
  }

  function renderPreviewDrawer(s) {
    const cached = state.previewCache.get(s.name);
    if (!cached) {
      return `<div class="skill-preview-drawer"><span class="section-sub">${esc(t('loading'))}</span></div>`;
    }

    const tabs = [
      { id: 'adapted', label: t('previewAdapted'), content: cached.adaptedSkillMd },
      { id: 'upstream', label: t('previewUpstream'), content: cached.upstreamSkillMd },
      ...(cached.companionFiles || []).map((f) => ({ id: `file:${f.name}`, label: f.name, content: f.content })),
    ];
    const activeTabObj = tabs.find((x) => x.id === state.previewTab) || tabs[0];

    const depsTag = (s.dependsOnSkills || []).length
      ? `<span class="badge badge-user">${esc(t('previewDeps'))}: ${esc(s.dependsOnSkills.join(', '))}</span>`
      : '';
    const agentsTag = (s.usesAgents || []).length
      ? `<span class="badge badge-ok">${esc(t('previewAgents'))}: ${esc(s.usesAgents.join(', '))}</span>`
      : '';
    const adaptTag = (s.adaptations || []).length
      ? `<span class="badge">${esc(t('previewAdaptations'))}: ${esc(s.adaptations.join(', '))}</span>`
      : '';

    return `
      <div class="skill-preview-drawer">
        ${s.collisionNote ? `<div class="alert-banner"><span>${esc(s.collisionNote)}</span></div>` : ''}
        <div class="preview-meta-bar">
          <div class="preview-meta-tags">
            ${depsTag}
            ${agentsTag}
            ${adaptTag}
          </div>
          <div class="preview-actions">
            <button type="button" class="btn btn-secondary btn-xs" data-copy-prompt="${esc(s.samplePrompt)}">${esc(t('copyPromptBtn'))}</button>
            <button type="button" class="btn btn-secondary btn-xs" data-send-chat="${esc(s.samplePrompt)}">${esc(t('sendChatBtn'))}</button>
            <button type="button" class="btn btn-secondary btn-xs" data-new-session="${esc(s.samplePrompt)}" data-session-title="${esc(s.name)}">${esc(t('newSessionBtn'))}</button>
            <button type="button" class="btn btn-secondary btn-xs" data-toggle-slash="${esc(s.name)}">${esc(s.disableSlashCommand ? t('slashShowBtn') : t('slashHideBtn'))}</button>
            <button type="button" class="btn btn-primary btn-xs" data-deliver-single="${esc(s.name)}">${esc(t('deliverOneBtn'))}</button>
          </div>
        </div>
        <div class="preview-file-tabs">
          ${tabs.map((tb) => `<button type="button" class="file-tab ${tb.id === activeTabObj.id ? 'active' : ''}" data-ftab="${esc(tb.id)}">${esc(tb.label)}</button>`).join('')}
        </div>
        <pre class="code-viewer">${esc(activeTabObj.content)}</pre>
      </div>
    `;
  }

  function renderWorkflowTab() {
    const wf = state.data.workflow;
    const nodes = wf.mainFlow || [];
    const selected = nodes.find((n) => n.id === state.selectedWorkflowId) || nodes[0];
    const selectedMeta = (state.data.skills || []).find((s) => s.name === selected?.skill);

    return `
      <section class="panel-card">
        <div class="panel-card-head">
          <div>
            <h3>${esc(t('wfSpineTitle'))}</h3>
            <p>${esc(t('wfSpineSub'))}</p>
          </div>
        </div>
        <div class="spine-grid">
          ${nodes.map((n) => `
            <button type="button" class="spine-node ${n.id === selected?.id ? 'active' : ''}" data-wf-id="${esc(n.id)}">
              <span class="spine-node-title">${esc(lang === 'en' ? n.titleEn : n.titleZh)}</span>
              <span class="spine-node-skill">/${esc(n.skill)}</span>
              <span class="spine-node-desc">${esc(lang === 'en' ? n.descEn : n.descZh)}</span>
            </button>
          `).join('')}
        </div>
        ${selected ? `
          <div class="alert-banner" style="background: var(--elevated-bg); border-color: var(--card-border-col);">
            <div style="display:flex; flex-direction:column; gap:4px;">
              <strong>${esc(lang === 'en' ? selected.titleEn : selected.titleZh)} · <code>/${esc(selected.skill)}</code></strong>
              <span class="section-sub"><strong>${esc(t('wfPhaseAdvice'))}：</strong>${esc(lang === 'en' ? selected.phaseTipEn : selected.phaseTipZh)}</span>
            </div>
            <div class="btn-row-compact">
              <button type="button" class="btn btn-secondary btn-xs" data-copy-prompt="${esc(selectedMeta?.samplePrompt || `/${selected.skill}`)}">${esc(t('copyPromptBtn'))}</button>
              <button type="button" class="btn btn-secondary btn-xs" data-send-chat="${esc(selectedMeta?.samplePrompt || `/${selected.skill}`)}">${esc(t('sendChatBtn'))}</button>
              <button type="button" class="btn btn-primary btn-xs" data-new-session="${esc(selectedMeta?.samplePrompt || `/${selected.skill}`)}" data-session-title="${esc(selected.skill)}">${esc(t('newSessionBtn'))}</button>
            </div>
          </div>
        ` : ''}
      </section>

      <section class="panel-card">
        <div class="panel-card-head">
          <div>
            <h3>${esc(t('wfOnRampsTitle'))}</h3>
            <p>${esc(t('wfOnRampsSub'))}</p>
          </div>
        </div>
        <div class="spine-grid">
          ${(wf.onRamps || []).map((r) => {
            const meta = (state.data.skills || []).find((s) => s.name === r.skill);
            const promptVal = meta?.samplePrompt || r.skill;
            return `
              <div class="spine-node">
                <span class="spine-node-title">${esc(lang === 'en' ? r.titleEn : r.titleZh)}</span>
                <span class="spine-node-skill">${meta?.invocation === 'user' ? `/${r.skill}` : r.skill}</span>
                <span class="spine-node-desc">${esc(lang === 'en' ? r.descEn : r.descZh)}</span>
                <div class="btn-row-compact" style="margin-top:6px;">
                  <button type="button" class="btn btn-secondary btn-xs" data-copy-prompt="${esc(promptVal)}">${esc(t('copyPromptBtn'))}</button>
                  <button type="button" class="btn btn-secondary btn-xs" data-send-chat="${esc(promptVal)}">${esc(t('sendChatBtn'))}</button>
                  <button type="button" class="btn btn-primary btn-xs" data-new-session="${esc(promptVal)}" data-session-title="${esc(r.skill)}">${esc(t('newSessionBtn'))}</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </section>

      <section class="panel-card">
        <div class="panel-card-head">
          <div>
            <h3>${esc(t('wfRecipesTitle'))}</h3>
            <p>${esc(t('wfRecipesSub'))}</p>
          </div>
        </div>
        <div class="recipe-grid">
          ${(state.data.orchestrationRecipes || []).map((rc) => `
            <div class="recipe-card">
              <div class="recipe-card-head">
                <strong style="font-size:12.5px;">${esc(lang === 'en' ? rc.titleEn : rc.title)}</strong>
                <span class="badge badge-engine">${esc(rc.engine)}</span>
              </div>
              <div class="section-sub">${esc(lang === 'en' ? rc.summaryEn : rc.summary)}</div>
              <div class="btn-row-compact" style="margin-top:auto;">
                <button type="button" class="btn btn-secondary btn-xs" data-open-recipe="${esc(rc.id)}">${esc(t('previewRecipeBtn'))}</button>
                <button type="button" class="btn btn-secondary btn-xs" data-send-chat="${esc(rc.dispatchPrompt)}">${esc(t('sendChatBtn'))}</button>
                <button type="button" class="btn btn-primary btn-xs" data-new-session="${esc(rc.dispatchPrompt)}" data-session-title="${esc(rc.titleEn || rc.title)}">${esc(t('newSessionBtn'))}</button>
              </div>
            </div>
          `).join('')}
        </div>
      </section>

      <section class="panel-card">
        <div class="panel-card-head">
          <div>
            <h3>${esc(t('wfPhaseTitle'))}</h3>
            <p>${esc(t('wfPhaseSub'))}</p>
          </div>
        </div>
        <div class="skills-list-card">
          ${(wf.phaseBoundaries || []).map((pb) => `
            <div class="skill-item">
              <div class="skill-row">
                <strong class="mono" style="min-width:210px;">${esc(pb.action)}</strong>
                <span class="skill-summary" style="white-space:normal;">${esc(lang === 'en' ? pb.whenEn : pb.whenZh)}</span>
              </div>
            </div>
          `).join('')}
        </div>
      </section>
    `;
  }

  function renderWorkspaceTab() {
    const wsList = state.data.workspaces || [];
    const active = state.data.activeWorkspace;

    const wsSelectorHtml = `
      <div class="ws-bar">
        <div class="ws-select-group">
          <span class="field-label">${esc(t('wsLabel'))}</span>
          <select id="ws-select" class="select" style="max-width:340px;">
            ${wsList.length === 0 ? `<option value="">${esc(t('wsNone'))}</option>` : ''}
            ${wsList.map((w) => `<option value="${esc(w.path)}" ${w.path === active?.path ? 'selected' : ''}>${esc(w.name)} (${esc(w.path)})</option>`).join('')}
          </select>
          ${active && !wsList.find((w) => w.path === active.path && w.isHostDetected) ? `<button type="button" id="btn-ws-remove" class="btn btn-ghost btn-xs">${esc(t('wsRemoveBtn'))}</button>` : ''}
        </div>
        <div class="ws-add-group">
          <input id="ws-add-input" type="text" class="input" placeholder="${esc(t('wsPathPlaceholder'))}">
          <button type="button" id="btn-ws-add" class="btn btn-secondary btn-sm">${esc(t('wsAddBtn'))}</button>
        </div>
      </div>
    `;

    if (!active || !active.exists) {
      return `
        ${wsSelectorHtml}
        <div class="panel-card"><div class="empty-box"><p>${esc(t('noWorkspaceErr'))}</p></div></div>
      `;
    }

    const setup = active.setup;
    const board = active.board || { features: [], tickets: [] };
    const readyTickets = board.tickets.filter((tk) => tk.state === 'ready');
    const blockedTickets = board.tickets.filter((tk) => tk.state === 'blocked');
    const doneTickets = board.tickets.filter((tk) => tk.state === 'done');

    const renderTicketCard = (tk) => {
      const implPrompt = `/implement — Implement ticket \`${tk.relPath}\`. Check \`GLOSSARY.md\` and \`docs/agents/\` if present.`;
      return `
        <div class="ticket-card">
          <div class="ticket-title">${esc(tk.title)}</div>
          <div class="ticket-meta">
            <button type="button" class="file-link-btn" data-open-file="${esc(tk.relPath)}" title="Open in Aux Pane">${esc(tk.relPath)}</button>
            ${tk.wave ? `<span class="badge">W${esc(tk.wave)}</span>` : ''}
            ${tk.unresolvedBlockers?.length ? `<span class="badge badge-warn">Blocked by: ${esc(tk.unresolvedBlockers.join(','))}</span>` : ''}
          </div>
          ${tk.state === 'ready' ? `
            <div class="btn-row-compact">
              <button type="button" class="btn btn-primary btn-xs" data-new-session="${esc(implPrompt)}" data-session-title="Ticket #${esc(tk.num)}">${esc(t('newSessionBtn'))}</button>
              <button type="button" class="btn btn-secondary btn-xs" data-send-chat="${esc(implPrompt)}">${esc(t('sendChatBtn'))}</button>
              <button type="button" class="btn btn-ghost btn-xs" data-copy-prompt="/implement ${esc(tk.relPath)}">/implement</button>
            </div>
          ` : ''}
        </div>
      `;
    };

    const featureWavesHtml = (board.features || []).map((feat) => {
      const lanes = (feat.waves || []).map((w) => {
        const modeTxt = w.tickets.length > 1
          ? t('waveParallel', { k: w.tickets.length })
          : t('waveSingle');
        return `<span class="wave-lane-pill"><strong>${esc(t('waveLabel', { n: w.wave, mode: modeTxt }))}:</strong> ${esc(w.tickets.map((id) => `#${id}`).join(', '))}</span>`;
      }).join(' → ');
      const cyclesHtml = (feat.cycles || []).length > 0
        ? `<div class="alert-banner"><span>${esc(t('orchCycleWarn', { items: feat.cycles.map((c) => `#${c.num}`).join(', ') }))}</span></div>`
        : '';
      return `
        <div class="wave-feature-box">
          <div class="wave-feature-head">
            <div class="btn-row-compact">
              <strong class="mono">${esc(feat.slug)}</strong>
              ${feat.specRelPath ? `<button type="button" class="file-link-btn" data-open-file="${esc(feat.specRelPath)}">spec.md</button>` : ''}
              ${feat.mapRelPath ? `<button type="button" class="file-link-btn" data-open-file="${esc(feat.mapRelPath)}">map.md</button>` : ''}
            </div>
            ${feat.waves?.length ? `<button type="button" class="btn btn-primary btn-xs" data-orchestrate-feature="${esc(feat.slug)}">${esc(t('orchestrateBtn'))}</button>` : ''}
          </div>
          ${lanes ? `<div class="wave-lanes">${lanes}</div>` : ''}
          ${cyclesHtml}
        </div>
      `;
    }).join('');

    return `
      ${wsSelectorHtml}

      <section class="panel-card">
        <div class="panel-card-head">
          <div>
            <h3>${esc(t('wsDeliveredTitle'))}</h3>
            <p>${esc(t('wsDeliveredSub'))}</p>
          </div>
          <div class="btn-row-compact">
            <button type="button" id="btn-ws-save-skills-json" class="btn btn-secondary btn-sm">${esc(t('wsManifestGenBtn'))}</button>
            <button type="button" id="btn-ws-deliver-open" class="btn btn-primary btn-sm">${esc(t('deliverBtn'))}</button>
          </div>
        </div>
        ${active.deliveredSkills.length === 0
          ? `<span class="section-sub">${esc(t('wsDeliveredEmpty'))}</span>`
          : `<div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:10px;">
              ${active.deliveredSkills.map((ds) => `
                <span class="chip">
                  <span class="mono">${esc(ds.name)}</span>
                  <span class="badge">${esc(ds.mode)}</span>
                  <button type="button" class="btn btn-ghost btn-xs" style="padding:0 4px;border:none;" data-ws-rm-skill="${esc(ds.name)}" title="Remove">✕</button>
                </span>
              `).join('')}
            </div>`
        }
        <div style="border-top:1px solid var(--border-col); padding-top:10px; margin-top:8px; display:flex; flex-direction:column; gap:6px;">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
            <strong style="font-size:12px;">${esc(t('wsManifestTitle'))}</strong>
            <div class="btn-row-compact">
              ${active.manifests?.ancestors?.length ? `<span class="badge badge-ok">${esc(t('wsManifestAncestors', { n: active.manifests.ancestors.length }))}</span>` : ''}
              ${active.manifests?.hasRulesJson ? `<span class="badge">${esc(t('wsManifestRulesFound'))}</span>` : ''}
              ${active.manifests?.hasPluginsJson ? `<span class="badge">${esc(t('wsManifestPluginsFound'))}</span>` : ''}
              ${active.manifests?.skillsJsonPath ? `<button type="button" class="file-link-btn" data-open-file="${esc(active.manifests.skillsJsonPath)}">${esc(active.manifests.skillsJsonPath)}</button>` : ''}
            </div>
          </div>
          <span class="section-sub">${esc(t('wsManifestSub'))}</span>
          ${active.manifests?.resolvedSkills?.length
            ? `<div style="display:flex; flex-wrap:wrap; gap:5px; align-items:center;">
                <span class="badge">${esc(t('wsManifestResolved', { n: active.manifests.resolvedSkills.length }))}</span>
                ${active.manifests.resolvedSkills.slice(0, 14).map((rs) => `<span class="chip mono">${esc(rs.name)}</span>`).join('')}
                ${active.manifests.resolvedSkills.length > 14 ? `<span class="section-sub">+${active.manifests.resolvedSkills.length - 14}</span>` : ''}
              </div>`
            : `<span class="section-sub">${esc(t('wsManifestEmpty'))}</span>`
          }
        </div>
      </section>

      ${(state.data?.capabilities?.conversationService || state.conversationsAvailable) ? `
        <section class="panel-card">
          <div class="panel-card-head">
            <div>
              <h3>${esc(t('wsConvTitle'))}</h3>
              <p>${esc(t('wsConvSub'))}</p>
            </div>
            <div class="btn-row-compact">
              <label class="orch-tier-label" for="ws-conv-model">${esc(t('convModelLabel'))}</label>
              <select id="ws-conv-model" class="select select-xs">
                ${(state.data?.capabilities?.conversationModelTiers || ['flash_lite', 'flash', 'pro']).map((m) => `<option value="${esc(m)}" ${state.conversationModel === m ? 'selected' : ''}>${esc(m)}</option>`).join('')}
              </select>
              <button type="button" class="chip ${state.convFilter === 'mp-studio' ? 'active' : ''}" data-conv-filter="mp-studio">${esc(t('wsConvFilterStudio'))}</button>
              <button type="button" class="chip ${state.convFilter === 'all' ? 'active' : ''}" data-conv-filter="all">${esc(t('wsConvFilterAll'))}</button>
              <button type="button" id="btn-conv-archived" class="chip ${state.convIncludeArchived ? 'active' : ''}">${esc(t('wsConvFilterArchived'))}</button>
              <button type="button" id="btn-conv-refresh" class="btn btn-secondary btn-xs">${esc(t('wsConvRefreshBtn'))}</button>
            </div>
          </div>
          ${state.conversations.length === 0
            ? `<span class="section-sub">${esc(t('wsConvEmpty'))}</span>`
            : `<div class="skills-list-card">
                ${state.conversations.map((cv) => {
                  const titleTxt = cv.annotations?.title || cv.state?.summary || cv.id;
                  const pinned = Boolean(cv.annotations?.pinned);
                  const starred = Boolean(cv.annotations?.starred);
                  const archived = Boolean(cv.annotations?.archived);
                  const runState = String(cv.state?.runState || '').replace('RUN_STATE_', '') || 'IDLE';
                  const runBadgeCls = runState === 'RUNNING' ? 'badge-user' : (runState === 'CANCELLING' ? 'badge-warn' : '');
                  const tagsList = [...new Set([...(cv.metadata?.tags || []), ...(cv.annotations?.tags || [])])];
                  return `
                    <div class="skill-item">
                      <div class="skill-row">
                        <div class="skill-main">
                          <strong style="font-size:12px;">${pinned ? '📌 ' : ''}${starred ? '★ ' : ''}${esc(titleTxt)}</strong>
                          <span class="badge ${runBadgeCls}">${esc(runState)}</span>
                          ${archived ? '<span class="badge badge-warn">ARCHIVED</span>' : ''}
                          ${tagsList.map((tg) => `<span class="badge">${esc(tg)}</span>`).join('')}
                        </div>
                        <div class="btn-row-compact">
                          <button type="button" class="btn btn-primary btn-xs" data-conv-open="${esc(cv.id)}">${esc(t('wsConvOpenBtn'))}</button>
                          <button type="button" class="btn btn-secondary btn-xs" data-conv-star="${esc(cv.id)}" data-conv-starred="${starred ? '1' : '0'}">${esc(starred ? t('wsConvUnstarBtn') : t('wsConvStarBtn'))}</button>
                          <button type="button" class="btn btn-secondary btn-xs" data-conv-pin="${esc(cv.id)}" data-conv-pinned="${pinned ? '1' : '0'}">${esc(pinned ? t('wsConvUnpinBtn') : t('wsConvPinBtn'))}</button>
                          <button type="button" class="btn btn-ghost btn-xs" data-conv-archive="${esc(cv.id)}" data-conv-archived="${archived ? '1' : '0'}">${esc(archived ? t('wsConvUnarchiveBtn') : t('wsConvArchiveBtn'))}</button>
                          <button type="button" class="btn btn-danger btn-xs" data-conv-delete="${esc(cv.id)}">${esc(t('wsConvDeleteBtn'))}</button>
                        </div>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>`
          }
        </section>
      ` : ''}

      <section class="panel-card">
        <div class="panel-card-head">
          <div>
            <h3>${esc(t('wsSetupTitle'))}</h3>
            <p>${esc(t('wsSetupSub'))}</p>
          </div>
          <span class="badge ${setup.configured ? 'badge-ok' : 'badge-warn'}">${setup.configured ? 'Configured' : 'Not Configured'}</span>
        </div>
        ${active.rulesBudget ? (() => {
          const rb = active.rulesBudget;
          const totalBadgeCls = rb.overBudget ? 'badge-danger' : (rb.nearBudget ? 'badge-warn' : 'badge-ok');
          return `
            <div class="budget-box">
              <div class="budget-head">
                <strong style="font-size:12px;">${esc(t('wsRulesBudgetTitle'))}</strong>
                <div class="btn-row-compact">
                  <span class="badge ${totalBadgeCls}">~${esc(rb.approxTokens.toLocaleString())} / ${esc(rb.budgetTokens.toLocaleString())} tokens (${esc(rb.pctOfBudget)}%)</span>
                  ${rb.overBudget ? `<span class="badge badge-danger">${esc(t('wsRulesBudgetOverTotal'))}</span>` : ''}
                  ${rb.overPerFileCount > 0 ? `<span class="badge badge-danger">${esc(t('wsRulesBudgetOverCap'))}: ${esc(rb.overPerFileCount)}</span>` : ''}
                </div>
              </div>
              <span class="section-sub">${esc(t('wsRulesBudgetSub'))}</span>
              ${rb.files.length === 0
                ? `<span class="section-sub">${esc(t('wsRulesBudgetEmpty'))}</span>`
                : `<div class="budget-files">
                    ${rb.files.map((f) => {
                      const kb = (f.bytes / 1000).toFixed(1);
                      const cls = f.overCap ? 'badge-danger' : (f.nearCap ? 'badge-warn' : '');
                      return `<button type="button" class="badge ${cls} file-link-btn" data-open-file="${esc(f.absPath)}" title="${esc(f.relPath)} (${f.bytes} / ${rb.perFileCapBytes} bytes)">${esc(f.relPath)} · ${kb}KB${f.overCap ? ' ⚠' : ''}</button>`;
                    }).join('')}
                  </div>`
              }
            </div>
          `;
        })() : ''}
        <div class="field-row">
          <label class="field">
            <span class="field-label">${esc(t('wsTrackerLabel'))}</span>
            <select id="setup-tracker" class="select">
              <option value="github" ${setup.trackerType === 'github' ? 'selected' : ''}>GitHub (gh CLI)</option>
              <option value="gitlab" ${setup.trackerType === 'gitlab' ? 'selected' : ''}>GitLab (glab CLI)</option>
              <option value="local" ${setup.trackerType === 'local' ? 'selected' : ''}>Local Markdown (.scratch/)</option>
              <option value="custom" ${setup.trackerType === 'custom' ? 'selected' : ''}>Custom (Linear / Jira / Prose)</option>
            </select>
          </label>
          <label class="field">
            <span class="field-label">${esc(t('wsRuleTargetLabel'))}</span>
            <select id="setup-rule-target" class="select">
              <option value="AGENTS.md" ${active.steering.recommendedRuleTarget === 'AGENTS.md' ? 'selected' : ''}>AGENTS.md (Repo Root)</option>
              <option value=".agents/rules/mattpocock-skills.md" ${active.steering.recommendedRuleTarget !== 'AGENTS.md' ? 'selected' : ''}>.agents/rules/mattpocock-skills.md (Native Rule)</option>
              <option value="GEMINI.md">GEMINI.md</option>
            </select>
          </label>
        </div>
        <div class="field-row">
          <label class="field">
            <span class="field-label">${esc(t('wsLayoutLabel'))}</span>
            <select id="setup-layout" class="select">
              <option value="single-context" ${setup.domainLayout === 'single-context' ? 'selected' : ''}>single-context (GLOSSARY.md + docs/adr/)</option>
              <option value="multi-context" ${setup.domainLayout === 'multi-context' ? 'selected' : ''}>multi-context (Monorepo GLOSSARY-MAP.md)</option>
            </select>
          </label>
          <div class="field" style="justify-content:flex-end;">
            <label class="check-row">
              <input id="setup-sync-gh" type="checkbox">
              <span>${esc(t('wsSyncGhLabel'))}</span>
            </label>
          </div>
        </div>
        <div id="setup-custom-wrap" class="field ${setup.trackerType === 'custom' ? '' : 'hidden'}">
          <span class="field-label">Custom Issue Tracker Workflow Prose</span>
          <textarea id="setup-custom-prose" class="textarea" placeholder="Describe how issues and blocking edges are read/written..."></textarea>
        </div>
        <div class="field">
          <span class="field-label">5 Canonical Triage Labels Mapping</span>
          <div class="field-row-5">
            ${Object.entries(setup.labels).map(([role, val]) => `
              <label class="field">
                <span class="section-sub mono">${esc(role)}</span>
                <input type="text" class="input mono setup-label-input" data-role="${esc(role)}" value="${esc(val)}">
              </label>
            `).join('')}
          </div>
        </div>
        <div style="display:flex; justify-content:flex-end;">
          <button type="button" id="btn-save-setup" class="btn btn-primary btn-sm">${esc(t('wsSaveSetupBtn'))}</button>
        </div>
      </section>

      <section class="panel-card">
        <div class="panel-card-head">
          <div>
            <h3>${esc(t('wsBoardTitle'))}</h3>
            <p>${esc(t('wsBoardSub'))}</p>
          </div>
        </div>
        ${board.tickets.length === 0
          ? `<span class="section-sub">${esc(t('wsBoardEmpty'))}</span>`
          : `
            ${featureWavesHtml}
            <div class="kanban-grid">
              <div class="kanban-col">
                <div class="kanban-col-head"><span>🟢 ${esc(t('wsColReady'))}</span><span class="badge badge-ok">${readyTickets.length}</span></div>
                ${readyTickets.map(renderTicketCard).join('') || '<span class="section-sub">-</span>'}
              </div>
              <div class="kanban-col">
                <div class="kanban-col-head"><span>🟡 ${esc(t('wsColBlocked'))}</span><span class="badge badge-warn">${blockedTickets.length}</span></div>
                ${blockedTickets.map(renderTicketCard).join('') || '<span class="section-sub">-</span>'}
              </div>
              <div class="kanban-col">
                <div class="kanban-col-head"><span>✅ ${esc(t('wsColDone'))}</span><span class="badge">${doneTickets.length}</span></div>
                ${doneTickets.map(renderTicketCard).join('') || '<span class="section-sub">-</span>'}
              </div>
            </div>`
        }
      </section>

      <section class="panel-card">
        <div class="panel-card-head">
          <div>
            <h3>${esc(t('wsGlossaryTitle'))}</h3>
            <p>ADRs: ${active.adrs.length} · HTML Reports: ${active.reports.length}${active.workflowFiles?.length ? ` · Workflows: ${active.workflowFiles.length}` : ''}</p>
          </div>
          <div class="btn-row-compact">
            ${active.glossary.exists ? '<button type="button" class="btn btn-ghost btn-xs" data-open-file="GLOSSARY.md">Aux Pane 打开</button>' : ''}
            <button type="button" id="btn-save-glossary" class="btn btn-secondary btn-sm">${esc(t('wsGlossarySaveBtn'))}</button>
          </div>
        </div>
        <textarea id="ws-glossary-editor" class="textarea mono" placeholder="# Glossary\n\nDefine ubiquitous domain terms here...">${esc(active.glossary.content)}</textarea>
        ${(active.adrs.length || active.workflowFiles?.length) ? `
          <div style="display:flex; flex-wrap:wrap; gap:6px;">
            ${active.adrs.map((a) => `<button type="button" class="badge file-link-btn" data-open-file="${esc(a.path)}" title="${esc(a.path)}">${esc(a.title)}</button>`).join('')}
            ${(active.workflowFiles || []).map((w) => `<button type="button" class="badge file-link-btn" data-open-file="${esc(w.path)}" title="${esc(w.path)}">${esc(w.file)}</button>`).join('')}
          </div>
        ` : ''}
      </section>
    `;
  }

  function renderSettingsTab() {
    const up = state.data.upstream || {};
    const inst = state.data.install || {};
    const mode = inst.installMode || 'not_installed';
    const showInLeftSidebar = state.data?.sidebarSetting?.showInLeftSidebar !== false;

    return `
      <section class="panel-card">
        <div class="panel-card-head">
          <div>
            <h3>${esc(t('stSidebarTitle'))}</h3>
            <p>${esc(t('stSidebarSub'))}</p>
          </div>
          <label class="switch">
            <input type="checkbox" id="chk-mp-show-in-sidebar" ${showInLeftSidebar ? 'checked' : ''}>
            <span class="switch-track"></span>
          </label>
        </div>
      </section>

      <section class="panel-card">
        <div class="panel-card-head">
          <div>
            <h3>${esc(t('stUpstreamTitle'))}</h3>
            <p>Repo: <code>${esc(up.repo || 'mattpocock/skills')}</code> · Version: <code>v${esc(up.version)}</code> · Commit: <code>${esc((up.commit || '').slice(0, 7))}</code></p>
          </div>
          <button type="button" id="btn-settings-sync" class="btn btn-primary btn-sm" ${state.syncing ? 'disabled' : ''}>${esc(state.syncing ? t('syncingBtn') : t('syncBtn'))}</button>
        </div>
        <span class="section-sub">Last synced: ${esc(up.syncedAt || '-')}</span>
      </section>

      <section class="panel-card">
        <div class="panel-card-head">
          <div>
            <h3>${esc(t('stInstallTitle'))}</h3>
            <p>${esc(t('stInstallSub'))}</p>
          </div>
          <span class="mode-pill">${esc(mode)}</span>
        </div>
        <div class="section-sub mono">Target: ${esc(inst.target)}</div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" id="btn-mode-link" class="btn ${mode === 'symlink' ? 'btn-primary' : 'btn-secondary'} btn-sm">${esc(t('stSwitchLinkBtn'))}</button>
          <button type="button" id="btn-mode-copy" class="btn ${mode === 'copy' ? 'btn-primary' : 'btn-secondary'} btn-sm">${esc(t('stSwitchCopyBtn'))}</button>
          <button type="button" id="btn-reset-promoted" class="btn btn-ghost btn-sm">${esc(t('stResetBtn'))}</button>
        </div>
      </section>

      <section class="panel-card">
        <div class="panel-card-head">
          <div>
            <h3>${esc(t('stBackupTitle'))}</h3>
          </div>
        </div>
        ${state.backups.length === 0
          ? '<span class="section-sub">暂无备份记录 / No backups yet.</span>'
          : `<div class="skills-list-card">
              ${state.backups.map((bk) => `
                <div class="skill-item">
                  <div class="skill-row">
                    <div class="skill-main">
                      <span class="mono">${esc(bk.createdAt)}</span>
                      <span class="section-sub">${esc(bk.workspacePath)} (${bk.fileCount} files)</span>
                    </div>
                    <button type="button" class="btn btn-secondary btn-xs" data-restore-bk="${esc(bk.id)}">${esc(t('stBackupRestoreBtn'))}</button>
                  </div>
                </div>
              `).join('')}
            </div>`
        }
      </section>
    `;
  }

  // Event Binding
  function bindSkillsEvents() {
    $('skill-search')?.addEventListener('input', (e) => {
      state.search = e.target.value;
      renderMain();
      const input = $('skill-search');
      if (input) {
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
      }
    });

    document.querySelectorAll('[data-btab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.bucketTab = btn.dataset.btab;
        renderMain();
      });
    });

    document.querySelectorAll('[data-inv]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.inv;
        state.invocationFilter = state.invocationFilter === val ? '' : val;
        renderMain();
      });
    });

    document.querySelectorAll('[data-en]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.en;
        state.enabledFilter = state.enabledFilter === val ? '' : val;
        renderMain();
      });
    });

    document.querySelectorAll('[data-scenario]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.scenario;
        if (state.scenarioFilters.has(id)) state.scenarioFilters.delete(id);
        else state.scenarioFilters.add(id);
        renderMain();
      });
    });

    const resetFilters = () => {
      state.bucketTab = 'all';
      state.search = '';
      state.invocationFilter = '';
      state.enabledFilter = '';
      state.scenarioFilters.clear();
      renderMain();
    };
    $('btn-reset-filters')?.addEventListener('click', resetFilters);
    $('btn-reset-filters-empty')?.addEventListener('click', resetFilters);

    document.querySelectorAll('.bucket-switch').forEach((chk) => {
      chk.addEventListener('change', async () => {
        const bucket = chk.dataset.bucket;
        const enabled = chk.checked;
        try {
          const res = await api('/api/bucket/toggle', { bucket, enabled });
          const bObj = state.data.buckets.find((x) => x.id === bucket);
          const bTitle = lang === 'en' ? bObj?.titleEn : bObj?.titleZh;
          toast(enabled ? t('bucketOnToast', { name: bTitle || bucket, n: res.count }) : t('bucketOffToast', { name: bTitle || bucket }));
          await refresh();
        } catch (err) {
          toast(err.message, 'err');
          await refresh();
        }
      });
    });

    document.querySelectorAll('.skill-switch').forEach((chk) => {
      chk.addEventListener('change', async () => {
        const name = chk.dataset.skill;
        const enabled = chk.checked;
        try {
          const res = await api('/api/skill/toggle', { name, enabled });
          toast(enabled ? t('toggledOnToast', { name }) : t('toggledOffToast', { name }));
          if (res.autoEnabled?.length) {
            toast(t('autoEnabledToast', { deps: res.autoEnabled.join(', ') }), 'ok');
          }
          if (res.dependentsWarning?.length) {
            toast(t('dependentsWarnToast', { deps: res.dependentsWarning.join(', ') }), 'warn');
          }
          await refresh();
        } catch (err) {
          toast(err.message, 'err');
          await refresh();
        }
      });
    });

    document.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          const res = await api('/api/preset/apply', { preset: btn.dataset.preset });
          toast(t('presetAppliedToast', { n: res.enabledCount }));
          await refresh();
        } catch (err) {
          toast(err.message, 'err');
        }
      });
    });

    document.querySelectorAll('[data-preview]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const name = btn.dataset.preview;
        if (state.expandedSkill === name) {
          state.expandedSkill = '';
          renderMain();
          return;
        }
        state.expandedSkill = name;
        state.previewTab = 'adapted';
        renderMain();
        if (!state.previewCache.has(name)) {
          try {
            const res = await api('/api/skill/preview', { name });
            state.previewCache.set(name, res);
            renderMain();
          } catch (err) {
            toast(err.message, 'err');
          }
        }
      });
    });

    document.querySelectorAll('[data-ftab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.previewTab = btn.dataset.ftab;
        renderMain();
      });
    });

    document.querySelectorAll('[data-toggle-slash]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const name = btn.dataset.toggleSlash;
        const s = state.data.skills.find((x) => x.name === name);
        if (!s) return;
        try {
          await api('/api/skill/toggle', { name, enabled: s.enabled, disableSlashCommand: !s.disableSlashCommand });
          await refresh();
        } catch (err) {
          toast(err.message, 'err');
        }
      });
    });

    document.querySelectorAll('[data-deliver-single]').forEach((btn) => {
      btn.addEventListener('click', () => openDeliverModal(btn.dataset.deliverSingle));
    });

    $('btn-open-deliver')?.addEventListener('click', () => openDeliverModal(''));

    bindCopyPromptButtons();
  }

  function bindWorkflowEvents() {
    document.querySelectorAll('[data-wf-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedWorkflowId = btn.dataset.wfId;
        renderMain();
      });
    });
    document.querySelectorAll('[data-open-recipe]').forEach((btn) => {
      btn.addEventListener('click', () => openOrchestrateModal({ recipeId: btn.dataset.openRecipe }));
    });

    bindCopyPromptButtons();
  }

  function bindWorkspaceEvents() {
    $('ws-select')?.addEventListener('change', async (e) => {
      state.selectedWorkspace = e.target.value;
      await refresh();
    });

    $('btn-ws-add')?.addEventListener('click', async () => {
      const p = $('ws-add-input')?.value?.trim();
      if (!p) return;
      try {
        const res = await api('/api/workspaces/add', { path: p });
        state.selectedWorkspace = res.path;
        await refresh();
      } catch (err) {
        toast(err.message, 'err');
      }
    });

    $('btn-ws-remove')?.addEventListener('click', async () => {
      if (!state.selectedWorkspace) return;
      try {
        await api('/api/workspaces/remove', { path: state.selectedWorkspace });
        state.selectedWorkspace = '';
        await refresh();
      } catch (err) {
        toast(err.message, 'err');
      }
    });

    $('btn-ws-deliver-open')?.addEventListener('click', () => openDeliverModal(''));

    $('btn-ws-save-skills-json')?.addEventListener('click', async () => {
      if (!state.selectedWorkspace) return;
      try {
        await api('/api/workspace/skills-json', { workspacePath: state.selectedWorkspace });
        toast(t('wsManifestSavedToast'));
        await refresh();
      } catch (err) {
        toast(err.message, 'err');
      }
    });

    $('ws-conv-model')?.addEventListener('change', (e) => {
      state.conversationModel = e.target.value || 'flash';
      localStorage.setItem('mp_studio_model', state.conversationModel);
      const orchSel = $('orch-conv-model');
      if (orchSel) orchSel.value = state.conversationModel;
    });

    $('btn-conv-archived')?.addEventListener('click', async () => {
      state.convIncludeArchived = !state.convIncludeArchived;
      await loadConversations();
      renderMain();
    });

    $('btn-conv-refresh')?.addEventListener('click', async () => {
      await loadConversations();
      renderMain();
    });

    document.querySelectorAll('[data-conv-filter]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        state.convFilter = btn.dataset.convFilter === 'all' ? 'all' : 'mp-studio';
        await loadConversations();
        renderMain();
      });
    });

    document.querySelectorAll('[data-conv-open]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const cid = btn.dataset.convOpen;
        if (!cid) return;
        if (window.sidecar?.ui?.toggleConversation) {
          try {
            await window.sidecar.ui.toggleConversation(cid);
            return;
          } catch { /* ignore */ }
        }
        copyText(cid);
      });
    });

    document.querySelectorAll('[data-conv-star]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const cid = btn.dataset.convStar;
        const currentlyStarred = btn.dataset.convStarred === '1';
        try {
          await api('/api/conversations/update', {
            conversationId: cid,
            annotations: { starred: !currentlyStarred },
          });
          toast(t('wsConvUpdatedToast'));
          await loadConversations();
          renderMain();
        } catch (err) {
          toast(err.message, 'err');
        }
      });
    });

    document.querySelectorAll('[data-conv-pin]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const cid = btn.dataset.convPin;
        const currentlyPinned = btn.dataset.convPinned === '1';
        try {
          await api('/api/conversations/update', {
            conversationId: cid,
            annotations: { pinned: !currentlyPinned },
          });
          toast(t('wsConvUpdatedToast'));
          await loadConversations();
          renderMain();
        } catch (err) {
          toast(err.message, 'err');
        }
      });
    });

    document.querySelectorAll('[data-conv-archive]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const cid = btn.dataset.convArchive;
        const currentlyArchived = btn.dataset.convArchived === '1';
        try {
          await api('/api/conversations/update', {
            conversationId: cid,
            annotations: { archived: !currentlyArchived },
          });
          toast(t('wsConvUpdatedToast'));
          await loadConversations();
          renderMain();
        } catch (err) {
          toast(err.message, 'err');
        }
      });
    });

    document.querySelectorAll('[data-conv-delete]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const cid = btn.dataset.convDelete;
        if (!cid || !window.confirm(t('wsConvDeleteConfirm'))) return;
        try {
          await api('/api/conversations/delete', { conversationId: cid });
          toast(t('wsConvDeletedToast'));
          await loadConversations();
          renderMain();
        } catch (err) {
          toast(err.message, 'err');
        }
      });
    });

    document.querySelectorAll('[data-ws-rm-skill]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await api('/api/workspace/skill/remove', {
            workspacePath: state.selectedWorkspace,
            skillName: btn.dataset.wsRmSkill,
          });
          await refresh();
        } catch (err) {
          toast(err.message, 'err');
        }
      });
    });

    $('setup-tracker')?.addEventListener('change', (e) => {
      $('setup-custom-wrap')?.classList.toggle('hidden', e.target.value !== 'custom');
    });

    $('btn-save-setup')?.addEventListener('click', async () => {
      const labels = {};
      document.querySelectorAll('.setup-label-input').forEach((inp) => {
        labels[inp.dataset.role] = inp.value.trim();
      });
      try {
        await api('/api/workspace/setup', {
          workspacePath: state.selectedWorkspace,
          trackerType: $('setup-tracker').value,
          customTrackerProse: $('setup-custom-prose')?.value || '',
          labels,
          domainLayout: $('setup-layout').value,
          targetRuleFile: $('setup-rule-target').value,
          syncGithubLabels: Boolean($('setup-sync-gh')?.checked),
        });
        toast(t('wsSetupSavedToast'));
        await refresh();
      } catch (err) {
        toast(err.message, 'err');
      }
    });

    $('btn-save-glossary')?.addEventListener('click', async () => {
      try {
        await api('/api/workspace/glossary', {
          workspacePath: state.selectedWorkspace,
          content: $('ws-glossary-editor').value,
        });
        toast(t('wsGlossarySavedToast'));
        await refresh();
      } catch (err) {
        toast(err.message, 'err');
      }
    });

    document.querySelectorAll('[data-orchestrate-feature]').forEach((btn) => {
      btn.addEventListener('click', () => openOrchestrateModal({ feature: btn.dataset.orchestrateFeature }));
    });

    bindCopyPromptButtons();
  }

  function bindSettingsEvents() {
    $('chk-mp-show-in-sidebar')?.addEventListener('change', async (ev) => {
      const enabled = Boolean(ev.target.checked);
      try {
        const res = await api('/api/sidebar-setting', { showInLeftSidebar: enabled });
        if (state.data) state.data.sidebarSetting = res;
        try {
          window.parent?.postMessage?.({ type: 'ag-plugins-sidebar-changed', pluginId: 'mattpocock-skills', showInLeftSidebar: enabled }, '*');
        } catch { /* ignore */ }
        toast(t(enabled ? 'stSidebarOnToast' : 'stSidebarOffToast'));
      } catch (err) {
        ev.target.checked = !enabled;
        toast(err.message, 'err');
      }
    });
    $('btn-settings-sync')?.addEventListener('click', runSync);
    $('btn-mode-link')?.addEventListener('click', async () => {
      try {
        await api('/api/install/mode', { mode: 'link' });
        await refresh();
      } catch (err) {
        toast(err.message, 'err');
      }
    });
    $('btn-mode-copy')?.addEventListener('click', async () => {
      try {
        await api('/api/install/mode', { mode: 'copy' });
        await refresh();
      } catch (err) {
        toast(err.message, 'err');
      }
    });
    $('btn-reset-promoted')?.addEventListener('click', async () => {
      try {
        const res = await api('/api/preset/apply', { preset: 'promoted' });
        toast(t('presetAppliedToast', { n: res.enabledCount }));
        await refresh();
      } catch (err) {
        toast(err.message, 'err');
      }
    });
    document.querySelectorAll('[data-restore-bk]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await api('/api/backups/restore', { id: btn.dataset.restoreBk });
          toast(t('stRestoredToast'));
          await refresh();
        } catch (err) {
          toast(err.message, 'err');
        }
      });
    });
  }

  function bindCopyPromptButtons() {
    document.querySelectorAll('[data-copy-prompt]').forEach((btn) => {
      btn.addEventListener('click', () => copyText(btn.dataset.copyPrompt));
    });
    document.querySelectorAll('[data-send-chat]').forEach((btn) => {
      btn.addEventListener('click', () => sendToChat(btn.dataset.sendChat));
    });
    document.querySelectorAll('[data-new-session]').forEach((btn) => {
      btn.addEventListener('click', () => runInNewSession(btn.dataset.newSession, btn.dataset.sessionTitle || ''));
    });
    document.querySelectorAll('[data-open-file]').forEach((btn) => {
      btn.addEventListener('click', () => openFileInPane(btn.dataset.openFile));
    });
  }

  function currentOrchestratePayload() {
    const o = state.orchestrate;
    if (!o?.plan) return { text: '', title: '' };
    const p = o.plan;
    if (p.mode === 'recipe') {
      return {
        text: p.workflowDispatchPrompt || p.workflowScript || '',
        title: p.recipe?.titleEn || p.recipe?.title || 'Workflow',
      };
    }
    if (o.activeView === 'swarm') {
      return { text: p.swarmDispatchPrompt || '', title: `Swarm: ${p.feature}` };
    }
    if (o.activeView === 'tickets') {
      return {
        text: (p.ticketPrompts || []).map((tp) => `Wave ${tp.wave} · #${tp.num}: ${tp.prompt}`).join('\n'),
        title: `Tickets: ${p.feature}`,
      };
    }
    return { text: p.workflowDispatchPrompt || '', title: `run_workflow: ${p.feature}` };
  }

  function renderOrchestrateModal() {
    const o = state.orchestrate;
    if (!o?.plan) return;
    const p = o.plan;
    const tabsEl = $('orch-mode-tabs');
    const areaEl = $('orch-preview-area');
    const tierWrap = $('orch-tier-wrap');
    const tierSel = $('orch-model-tier');
    const convModelSel = $('orch-conv-model');
    if (convModelSel) convModelSel.value = state.conversationModel || 'flash';

    if (p.mode === 'recipe') {
      const title = lang === 'en' ? (p.recipe?.titleEn || p.recipe?.title) : p.recipe?.title;
      $('orch-title').textContent = t('orchModalTitleRecipe', { name: title || p.recipe?.id || '' });
      $('orch-sub').textContent = lang === 'en' ? (p.recipe?.summaryEn || '') : (p.recipe?.summary || '');
      tabsEl.innerHTML = '';
      tierWrap?.classList.add('hidden');
      areaEl.innerHTML = `<pre class="code-viewer tall">${esc(p.workflowScript || p.workflowDispatchPrompt || '')}</pre>`;
      return;
    }

    $('orch-title').textContent = t('orchModalTitleFeature', { name: p.feature });
    $('orch-sub').textContent = t('orchModalSubFeature');
    tierWrap?.classList.remove('hidden');
    if (tierSel) tierSel.value = o.modelTier || p.modelTier || 'inherit';

    const tabs = [
      { id: 'workflow', label: 'run_workflow Python DAG' },
      { id: 'swarm', label: 'Native Swarm 2.43+ plan.json' },
      { id: 'tickets', label: `Per-Ticket (${p.ticketPrompts?.length || 0})` },
    ];
    tabsEl.innerHTML = tabs.map((tb) => `
      <button type="button" class="file-tab ${o.activeView === tb.id ? 'active' : ''}" data-orch-view="${esc(tb.id)}">${esc(tb.label)}</button>
    `).join('');
    tabsEl.querySelectorAll('[data-orch-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.orchestrate.activeView = btn.dataset.orchView;
        renderOrchestrateModal();
      });
    });

    if (o.activeView === 'swarm') {
      const chBanner = p.recommendedChannels
        ? `<div class="alert-banner" style="margin-bottom:8px;"><span>${esc(t('orchChannelsBadge'))}</span></div>`
        : '';
      areaEl.innerHTML = `${chBanner}<pre class="code-viewer tall">${esc(p.swarmDispatchPrompt || JSON.stringify(p.swarmPlanJson, null, 2))}</pre>`;
    } else if (o.activeView === 'tickets') {
      areaEl.innerHTML = `
        <div class="skills-list-card" style="max-height:390px;overflow:auto;">
          ${(p.ticketPrompts || []).map((tp) => `
            <div class="skill-item">
              <div class="skill-row">
                <div class="skill-main">
                  <span class="badge">W${esc(tp.wave)} · #${esc(tp.num)}</span>
                  <strong style="font-size:12px;">${esc(tp.title)}</strong>
                </div>
                <div class="btn-row-compact">
                  <button type="button" class="btn btn-ghost btn-xs" data-orch-tk-copy="${esc(tp.num)}">${esc(t('copyPromptBtn'))}</button>
                  <button type="button" class="btn btn-primary btn-xs" data-orch-tk-new="${esc(tp.num)}">${esc(t('newSessionBtn'))}</button>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      `;
      areaEl.querySelectorAll('[data-orch-tk-copy]').forEach((btn) => {
        const tp = (p.ticketPrompts || []).find((x) => x.num === btn.dataset.orchTkCopy);
        if (tp) btn.addEventListener('click', () => copyText(tp.prompt));
      });
      areaEl.querySelectorAll('[data-orch-tk-new]').forEach((btn) => {
        const tp = (p.ticketPrompts || []).find((x) => x.num === btn.dataset.orchTkNew);
        if (tp) btn.addEventListener('click', () => runInNewSession(tp.prompt, `Ticket #${tp.num}`));
      });
    } else {
      areaEl.innerHTML = `<pre class="code-viewer tall">${esc(p.workflowScript || '')}</pre>`;
    }
  }

  async function openOrchestrateModal({ feature = '', recipeId = '', modelTier = 'inherit', activeView = 'workflow' } = {}) {
    try {
      const plan = await api('/api/orchestrate/plan', {
        workspacePath: state.selectedWorkspace || '',
        feature,
        recipeId,
        modelTier,
      });
      state.orchestrate = { plan, activeView, feature, recipeId, modelTier: plan.modelTier || modelTier };
      renderOrchestrateModal();
      $('modal-orchestrate')?.classList.remove('hidden');
    } catch (err) {
      toast(err.message, 'err');
    }
  }

  function openDeliverModal(singleSkill = '') {
    const wsList = state.data?.workspaces || [];
    if (wsList.length === 0) {
      toast(t('noWorkspaceErr'), 'warn');
      state.activeTab = 'workspace';
      document.querySelectorAll('.primary-tab').forEach((tb) => {
        tb.classList.toggle('active', tb.dataset.tab === 'workspace');
      });
      renderMain();
      return;
    }

    const wsSel = $('deliver-ws-select');
    wsSel.innerHTML = wsList
      .map((w) => `<option value="${esc(w.path)}" ${w.path === state.selectedWorkspace ? 'selected' : ''}>${esc(w.name)} (${esc(w.path)})</option>`)
      .join('');

    if (singleSkill) {
      $('deliver-scope-select').value = 'single';
      $('deliver-single-name').value = singleSkill;
      $('deliver-single-wrap').classList.remove('hidden');
    } else {
      $('deliver-scope-select').value = 'enabled';
      $('deliver-single-wrap').classList.add('hidden');
    }
    $('modal-deliver').classList.remove('hidden');
  }

  async function runSync() {
    if (state.syncing) return;
    state.syncing = true;
    const btn = $('btn-quick-sync');
    if (btn) btn.disabled = true;
    try {
      const res = await api('/api/upstream/sync', {});
      state.previewCache.clear();
      toast(t('syncDoneToast', { ver: res.upstream?.version || '', n: res.totalSkills }));
      await refresh();
    } catch (err) {
      toast(err.message, 'err');
    } finally {
      state.syncing = false;
      if (btn) btn.disabled = false;
    }
  }

  // Global static event listeners
  $('btn-lang').addEventListener('click', () => {
    lang = lang === 'en' ? 'zh' : 'en';
    localStorage.setItem('mp_studio_lang', lang);
    applyStaticI18n();
    renderHeader();
    renderMain();
  });

  $('btn-refresh').addEventListener('click', refresh);
  $('btn-quick-sync').addEventListener('click', runSync);

  document.querySelectorAll('.primary-tab').forEach((btn) => {
    btn.addEventListener('click', async () => {
      state.activeTab = btn.dataset.tab;
      document.querySelectorAll('.primary-tab').forEach((b) => {
        const isAct = b === btn;
        b.classList.toggle('active', isAct);
        b.setAttribute('aria-selected', isAct ? 'true' : 'false');
      });
      if (state.activeTab === 'settings') {
        await loadBackups();
      } else if (state.activeTab === 'workspace' && state.data?.capabilities?.conversationService && !state.convLoaded) {
        await loadConversations();
      }
      renderMain();
    });
  });

  $('deliver-scope-select').addEventListener('change', (e) => {
    $('deliver-single-wrap').classList.toggle('hidden', e.target.value !== 'single');
  });

  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => {
      $(btn.dataset.close)?.classList.add('hidden');
    });
  });

  $('btn-deliver-confirm').addEventListener('click', async () => {
    const workspacePath = $('deliver-ws-select').value;
    const scope = $('deliver-scope-select').value;
    const mode = $('deliver-mode-select').value;
    let skillNames = [];
    if (scope === 'single') {
      skillNames = [$('deliver-single-name').value];
    } else if (scope === 'core') {
      skillNames = state.data?.presets?.core?.skills || [];
    }
    try {
      const res = await api('/api/workspace/deliver', { workspacePath, skillNames, mode });
      $('modal-deliver').classList.add('hidden');
      toast(t('deliveredToast', { n: res.delivered?.length || 0 }));
      await refresh();
    } catch (err) {
      toast(err.message, 'err');
    }
  });

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      if (state.activeTab === 'skills') {
        e.preventDefault();
        $('skill-search')?.focus();
      }
    } else if (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
      if (state.activeTab === 'skills') {
        e.preventDefault();
        $('skill-search')?.focus();
      }
    } else if (e.key === 'Escape') {
      $('modal-deliver').classList.add('hidden');
      $('modal-orchestrate')?.classList.add('hidden');
    }
  });

  $('orch-model-tier')?.addEventListener('change', (e) => {
    const o = state.orchestrate;
    if (!o || o.plan?.mode !== 'feature') return;
    openOrchestrateModal({
      feature: o.feature,
      modelTier: e.target.value || 'inherit',
      activeView: o.activeView || 'workflow',
    });
  });
  $('orch-conv-model')?.addEventListener('change', (e) => {
    state.conversationModel = e.target.value || 'flash';
    localStorage.setItem('mp_studio_model', state.conversationModel);
  });
  $('btn-orch-copy')?.addEventListener('click', () => {
    const { text } = currentOrchestratePayload();
    if (text) copyText(text);
  });
  $('btn-orch-send')?.addEventListener('click', () => {
    const { text } = currentOrchestratePayload();
    if (text) sendToChat(text);
  });
  $('btn-orch-new-conv')?.addEventListener('click', () => {
    const { text, title } = currentOrchestratePayload();
    if (text) runInNewSession(text, title);
  });

  applyStaticI18n();
  (async () => {
    try {
      if (window.sidecar?.getWorkspaceUris) {
        const uris = await window.sidecar.getWorkspaceUris();
        if (Array.isArray(uris)) state.hostWorkspaceUris = uris;
      }
      if (window.sidecar?.onWorkspaceChange) {
        window.sidecar.onWorkspaceChange((uris) => {
          state.hostWorkspaceUris = Array.isArray(uris) ? uris : [];
          refresh();
        });
      }
    } catch { /* ignore */ }
    refresh();
  })();
})();
