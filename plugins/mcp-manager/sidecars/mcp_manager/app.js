(() => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));

  const I18N = {
    zh: {
      loading: '加载中…',
      refreshTip: '刷新配置',
      hostRefreshBtn: '重载宿主',
      hostRefreshTip: '通知 Antigravity 2.43+ 宿主热重载 MCP 服务',
      hostRefreshedToast: '已触发 Antigravity 宿主热重载 MCP 状态',
      hostRefreshLocalToast: '已刷新本地状态（当前未连接 Antigravity 2.43+ LS）',
      hostLoadingPill: '宿主加载中…',
      openConfigPaneBtn: '打开配置文件',
      sidebarToggleLabel: '左侧边栏',
      sidebarToggleTip: '在 Antigravity 左侧侧边栏显示 MCP Manager 入口（默认开启）',
      sidebarToggleOnToast: '已开启左侧侧边栏入口',
      sidebarToggleOffToast: '已隐藏左侧侧边栏入口',
      watchdogToggleLabel: '自动重连',
      watchdogToggleTip: 'MCP 异常中断时自动指数退避重连（2s→4s→8s…含抖动，连续 6 次失败后熔断，跳过鉴权/配置错误）',
      watchdogOnToast: '已开启 MCP 断线自动重连（指数退避）',
      watchdogOffToast: '已暂停 MCP 断线自动重连',
      watchdogScheduledBadge: '自动重连 {next}/{max} · {sec}s',
      watchdogReconnectingBadge: '重连中 {n}/{max}…',
      watchdogTrippedBadge: '重连熔断 {n}/{max}',
      watchdogPausedAuthBadge: '跳过重连(需鉴权)',
      watchdogPausedConfigBadge: '跳过重连(配置错)',
      watchdogResetBtn: '重置重连',
      watchdogResetToast: '已重置 {name} 重连计数并重新检测',
      openedInPaneToast: '已在侧栏打开 {path}',
      probeAll: '探测全部',
      probingProgress: '探测中 {done}/{total}…',
      addMcp: '+ 添加 MCP',
      scopeAll: '全部',
      scopeGlobal: '全局',
      scopeWorkspace: '工作区',
      scopePlugin: '插件',
      importBtn: '导入',
      rawBtn: 'Raw / 备份',
      searchPlaceholder: '搜索服务名、命令、URL…',
      statusAll: '全部状态',
      statusEnabled: '仅已启用',
      statusDisabled: '仅已禁用',
      statusWarn: '仅告警',
      statusPrompt: '仅含提示词',
      statusMcpApp: '仅 MCP Apps (ui://)',
      wsLabel: '工作区:',
      wsPlaceholder: '添加项目目录路径，如 ~/Projects/app',
      wsAdd: '关联',
      wsRemoveTip: '移除此工作区',
      wsNoneOption: '尚未关联工作区',
      wsSelectPrompt: '请先在主界面关联一个工作区目录',
      summaryEnabled: '{enabled} / {total} 已启用',
      globalParseErr: '全局 mcp_config.json 解析失败：',
      wsParseErr: '工作区 {name} 的 mcp_config.json 解析失败：',
      fixJsonBtn: '修复 JSON',
      conflictBanner: '发现同名 MCP 冲突：{summary}。建议重命名以避免工具冲突。',
      emptyTitleNone: '还没有配置任何 MCP 服务',
      emptyTitleMatch: '没有匹配的 MCP 服务',
      emptyDescNone: '点击右上角「+ 添加 MCP」或「导入」即可快速接入本地或远程 MCP 工具。',
      emptyDescMatch: '尝试调整上方筛选条件或搜索关键词。',
      emptyAddBtn: '+ 添加第一个 MCP',
      scopeTagGlobal: '全局',
      scopeTagWs: '工作区 · {name}',
      scopeTagPlugin: '插件 · {name}',
      unknownProto: '未知协议',
      conflictBadge: '同名冲突',
      pluginDisabledBadge: '所属插件已禁用',
      hostReadyBadge: '宿主已就绪 · {count} 工具',
      hostPendingBadge: '宿主连接中…',
      hostAdminDisabledBadge: '管理员已禁用',
      hostSignInBadge: '需插件登录',
      hostErrorBadge: '宿主异常: {status}',
      hostReadyTip: '点击查看 Antigravity 已加载的工具列表',
      togglePluginTip: '插件自带 MCP 由所属插件整体控制开关',
      togglePluginLiveTip: '点击通过 Antigravity 2.43+ ToggleMcpServer 热切换该插件服务',
      toggleOnTip: '点击禁用',
      toggleOffTip: '点击启用',
      envMeta: '环境变量 {n}',
      headersMeta: 'Headers {n}',
      allowToolsMeta: '白名单 {n} 个工具',
      denyToolsMeta: '已排除 {n} 个工具',
      timeoutMeta: '超时 {val}',
      timeoutUnlimited: '不限时',
      eagerToolsMeta: 'Eager {n}',
      bgToolsMeta: '后台工具 {n}',
      varsMeta: '凭据变量 {n}',
      oauthCallbackHint: '手动 OAuth 客户端需注册回调 URI：本地 https://antigravity.google/oauth-callback，Remote Agents https://antigravity.google.com/oauth/callback。',
      timeoutSecondsLabel: '超时上限 (timeoutSeconds，可选)',
      timeoutSecondsPlaceholder: '默认 180s（-1 表示关闭限制）',
      wsTrustHint: 'Antigravity 2.43+ 未信任工作区处于受限模式（Restricted Mode），仓库级 .agents/mcp_config.json 将在信任文件夹后生效。',
      autoApproveRoBadge: 'Auto只读免批',
      cmdReadyMeta: '命令路径已就绪',
      bridgeSseBtn: '转为 mcp-remote 桥接',
      probingBtn: '探测中…',
      reprobeBtn: '重新探测',
      probeBtn: '探测工具',
      editBtn: '编辑',
      cloneBtn: '克隆',
      copyBtn: '复制 JSON',
      exportBtn: '打包为插件',
      deleteBtn: '删除',
      deleteConfirmBtn: '确认删除',
      cancelBtn: '取消',
      probeFailed: '探测失败 ({ms}ms)',
      collapseBtn: '收起',
      probeSuccess: '连接成功',
      hostLoadedLabel: '宿主已加载',
      discoveredTools: '发现 {n} 个工具',
      toolsSyncedBtn: '已同步',
      toolsSaveChangesBtn: '保存变更',
      selectAllBtn: '全选',
      selectNoneBtn: '全不选',
      filterToolsPlaceholder: '筛选工具名或描述…',
      noToolsReturned: '该服务未返回任何工具。',
      toggledOn: '{name} 已启用',
      toggledOff: '{name} 已禁用',
      deletedToast: '已删除 {name}',
      copiedToast: '已复制 mcpServers JSON',
      copyFailedToast: '复制失败，请手动在编辑窗口查看 JSON',
      toolsUpdatedToast: '已更新 {name} 的工具过滤配置',
      bridgedToast: '已将 {name} 转换为 mcp-remote 桥接',
      wsAddedToast: '已关联工作区',
      wsRemovedToast: '已移除工作区关联',
      savedToast: '已保存 {name}',
      importDoneToast: '导入完成：新增/更新 {imported} 个，跳过 {skipped} 个',
      rawSavedToast: 'Raw 配置已保存',
      backupRestoredToast: '已恢复备份，可随时检查确认',
      exportDoneToast: '已生成独立插件 {slug}，可在插件中心启用',
      batchProbeDone: '已完成 {n} 个服务的探测',
      batchProbeNone: '当前筛选下没有已启用的服务可探测',
      editorAddTitle: '添加 MCP 服务',
      editorEditTitle: '编辑 {name}',
      editorCloneTitle: '克隆 {name}',
      editorSubtitle: '支持本地 Stdio 进程与远程 Streamable HTTP',
      modeForm: '可视化表单',
      tplLabel: '快速模板:',
      scopeLabel: '作用域',
      scopeOptGlobal: '全局 (~/.gemini/config/mcp_config.json)',
      scopeOptWs: '工作区 (.agents/mcp_config.json)',
      targetWsLabel: '目标工作区',
      serverIdLabel: '服务名称 (ID)',
      transportLabel: '传输方式',
      transportStdio: '本地进程 (Stdio)',
      transportHttp: '远程 (Streamable HTTP)',
      quickCmdPlaceholder: '快捷拆解整行命令，如: npx -y @modelcontextprotocol/server-filesystem ~/Projects',
      splitCmdBtn: '一键填入',
      splitCmdToast: '已拆解命令和参数',
      commandLabel: '命令 (command)',
      cwdLabel: '工作目录 (cwd，可选)',
      argsLabel: '启动参数 (args，每行一个参数)',
      envLabel: '环境变量 (env)',
      addEnvBtn: '+ 添加变量',
      urlLabel: '服务端点 URL',
      urlHint: '请使用 Streamable HTTP 端点（通常为 /mcp）。如对方仅支持旧版 /sse，请改用「SSE Bridge」模板。',
      headersLabel: '请求头 (headers)',
      addHeaderBtn: '+ 添加请求头',
      authProviderLabel: '鉴权提供方 (authProviderType)',
      authOptDefault: '默认 / 自定义 Headers',
      optional: '可选',
      toolPolicyLabel: '工具过滤策略',
      toolPolicyAll: '不限制（暴露全部工具）',
      toolPolicyAllow: '仅允许白名单 (enabledTools)',
      toolPolicyDeny: '排除黑名单 (disabledTools)',
      enableStatusLabel: '启用状态',
      saveEnableNow: '保存后立即启用',
      saveDisableNow: '保存为禁用状态',
      toolsListLabel: '工具名称列表（逗号或换行分隔）',
      singleJsonLabel: '单服务 JSON 配置',
      editorProbeBtn: '测试连接并拉取工具',
      saveBtn: '保存配置',
      jsonBackErr: 'JSON 语法有误，无法切回表单: {err}',
      jsonErr: 'JSON 格式错误: {err}',
      probingNotice: '正在发送 MCP initialize & tools/list 请求…',
      importTitle: '粘贴 JSON 一键导入',
      importSub: '兼容 Antigravity、Claude Desktop、Cursor 与 VS Code 的 mcpServers 片段',
      importToLabel: '导入到',
      scopeGlobalOpt: '全局配置',
      scopeWsOpt: '工作区配置',
      importJsonLabel: 'JSON 配置片段',
      importOverwriteLabel: '若存在同名 MCP 服务，直接覆盖',
      importConfirmBtn: '确认导入',
      rawTitle: 'Raw 配置文件与备份恢复',
      rawScopeLabel: '配置文件作用域',
      backupLabel: '历史备份:',
      noBackupsOpt: '暂无历史备份',
      restoreBackupBtn: '恢复备份',
      formatJsonBtn: '格式化 JSON',
      saveFileBtn: '保存文件',
      exportTitle: '打包为独立插件',
      exportSub: '将此 MCP 封装到 ~/.gemini/config/plugins/，便于在插件页面独立开关',
      exportSlugLabel: '插件目录名 (小写 + 短横线)',
      exportDisplayLabel: '显示名称',
      exportDescLabel: '简介',
      exportConfirmBtn: '生成插件包',
      promptBtn: '提示词',
      promptBadgeActive: '提示词 · {mode}',
      promptBadgePaused: '提示词已暂停',
      promptBadgeTip: '点击编辑该 MCP 服务的专属提示词与注入模式',
      promptModeShortOnDemand: '按需',
      promptModeShortStrict: '强制',
      promptModeShortSession: '常驻',
      promptModalTitle: '专属提示词 · {name}',
      promptModalSub: '通过 Antigravity 原生 Hook 在使用该 MCP 时自动注入系统提示词，不污染 mcp_config.json',
      promptEnableLabel: '自动注入开关',
      promptEnabledText: '已开启自动注入',
      promptDisabledText: '已暂停自动注入',
      promptModeLabel: '注入时机 (Injection Mode)',
      promptModeOnDemand: '按需注入 (推荐，0 Token 浪费)',
      promptModeStrict: '首次调用强制拦截 (Strict)',
      promptModeSessionStart: '会话启动常驻 (SessionStart)',
      promptHintOnDemand: '平时不占上下文。当模型读取该 MCP 的 schema 文件、命中触发关键词或调用工具时，自动通过系统消息注入一次。',
      promptHintStrict: '优先按需注入；若模型跳过读取 schema 直接调用（如 eager 工具）且本会话尚未注入，首次调用将先拦截并附带规则，模型随即带规则重试。',
      promptHintSessionStart: '每次新会话启动时直接注入（若该 MCP 在配置中已禁用则跳过）；适合几乎每次对话都会用到的核心工具。',
      promptKeywordsLabel: '触发关键词（可选，逗号或换行分隔）',
      promptKeywordsPlaceholder: '如: clickhouse, ck, sql 日志查询',
      promptKeywordsHint: '当用户输入包含这些词时，会在首轮对话前提前注入该 MCP 提示词；留空则仅在实际使用 MCP 时触发。',
      promptContentLabel: '提示词内容 (System Instructions)',
      promptContentPlaceholder: '例如：\n1. 查询前先用 list_tables 查看表结构，严禁全表 SELECT *。\n2. 优先添加时间分区条件和 LIMIT 100。',
      promptHookNote: '基于 Antigravity 原生 hooks.json 机制运行：同一会话内去重只注一次，修改内容后下次调用自动刷新。',
      promptStorageLabel: '配置文件: {path}',
      promptDeleteBtn: '清除提示词',
      promptSaveBtn: '保存提示词',
      promptSavedToast: '已保存 {name} 的专属提示词',
      promptClearedToast: '已清空 {name} 的专属提示词',
      promptDeletedToast: '已清除 {name} 的专属提示词',
      exportIncludePromptLabel: '若已配置专属提示词，打包为插件内置 rules/AGENTS.md',
      mcpAppBadge: 'MCP App · {n}',
      hostIdMeta: '宿主 ID: {id}',
      pluginVarsMeta: '使用 ${PLUGIN_ROOT}/${PLUGIN_DATA}',
      pluginAuthJsonMeta: '含 auth.json 鉴权',
      hostInstructionsMeta: '含服务端 instructions',
      hostInstructionsSummary: '该 MCP 服务已自带原生 instructions（展开参考，避免在自定义提示词中重复）',
      drawerInstructionsSummary: '服务端原生 MCP instructions（{n} 字符）',
      drawerToolErrorsTitle: '宿主工具加载告警 ({n}):',
      cardReloadBtn: '重载',
      openFileBtn: '打开文件',
      refreshAuthBtn: '刷新凭据',
      askAgentBtn: '问 Agent 排查',
      authRefreshTriggered: '已唤起 Antigravity 凭据刷新流程',
      noFileUriToast: '当前视图外无法直接打开侧栏文件，路径: {path}',
      appOnlyDisableWarn: '注意: 工具 "{tool}" 为 App-Only 可见性，禁用后前端 app.callServerTool() 将无法调用它。',
      resourcesLabel: 'UI 资源 ({n}):',
      inspectUiResourceTip: '点击通过 Antigravity 2.43+ GetMcpAppResource 检查该 ui:// 资源体积、scrollable 与合规性',
      uiResourceInspectTitle: '宿主 UI 资源体检 · {uri}',
      uiResourceInspectOk: 'MIME: {mime} · 体积 {kb} KB / 10 MiB · 内联上限 {maxH}px · {ms}ms',
      uiResourceInspectLoading: '正在调用 GetMcpAppResource 读取 {uri}…',
      promptsCountMeta: 'Prompts: {n}',
      testToolBtn: '测试',
      toolRunnerTitle: '测试调用 tools/call · {tool}',
      toolArgsLabel: 'JSON 参数（aux_pane/global 入口将传入 {}）',
      toolSchemaHint: 'Schema 参数: {summary}',
      runToolBtn: '直连执行',
      launchHostAppBtn: '宿主 LaunchMcpApp',
      runningToolBtn: '执行中…',
      trajectoryCapWarn: '⚠️ 返回体积 {kb} KB 已超过 Antigravity 2.36+ 单步 1 MiB 上限，MCP App 视图可能被截断！',
      trajectoryOkMeta: '返回 {kb} KB · {ms}ms',
      askAgentUnavailable: '当前环境不支持直接发送消息，已复制诊断信息到剪贴板',
    },
    en: {
      loading: 'Loading…',
      refreshTip: 'Refresh',
      hostRefreshBtn: 'Reload Host',
      hostRefreshTip: 'Trigger Antigravity 2.43+ RefreshMcpServers RPC',
      hostRefreshedToast: 'Triggered Antigravity host MCP reload',
      hostRefreshLocalToast: 'Refreshed local view (host LS RPC unavailable here)',
      hostLoadingPill: 'Host Loading…',
      openConfigPaneBtn: 'Open Config',
      sidebarToggleLabel: 'Left Sidebar',
      sidebarToggleTip: 'Show MCP Manager entry in the Antigravity left sidebar (enabled by default)',
      sidebarToggleOnToast: 'Left sidebar entry enabled',
      sidebarToggleOffToast: 'Left sidebar entry hidden',
      watchdogToggleLabel: 'Auto-Reconnect',
      watchdogToggleTip: 'Automatically reconnect faulted MCP servers with exponential backoff + jitter (circuit breaker after 6 failures; skips auth/config errors)',
      watchdogOnToast: 'MCP auto-reconnect enabled (exponential backoff)',
      watchdogOffToast: 'MCP auto-reconnect paused',
      watchdogScheduledBadge: 'Retry {next}/{max} · {sec}s',
      watchdogReconnectingBadge: 'Reconnecting {n}/{max}…',
      watchdogTrippedBadge: 'Circuit Open {n}/{max}',
      watchdogPausedAuthBadge: 'Paused (Auth)',
      watchdogPausedConfigBadge: 'Paused (Config)',
      watchdogResetBtn: 'Reset Retry',
      watchdogResetToast: 'Reset reconnect backoff for {name}',
      openedInPaneToast: 'Opened {path} in Aux Pane',
      probeAll: 'Probe All',
      probingProgress: 'Probing {done}/{total}…',
      addMcp: '+ Add MCP',
      scopeAll: 'All',
      scopeGlobal: 'Global',
      scopeWorkspace: 'Workspace',
      scopePlugin: 'Plugins',
      importBtn: 'Import',
      rawBtn: 'Raw / Backups',
      searchPlaceholder: 'Search name, command, URL…',
      statusAll: 'All Status',
      statusEnabled: 'Enabled Only',
      statusDisabled: 'Disabled Only',
      statusWarn: 'Warnings Only',
      statusPrompt: 'Has Prompt',
      statusMcpApp: 'MCP Apps (ui://)',
      wsLabel: 'Workspace:',
      wsPlaceholder: 'Add project path, e.g. ~/Projects/app',
      wsAdd: 'Link',
      wsRemoveTip: 'Unlink workspace',
      wsNoneOption: 'No workspace linked',
      wsSelectPrompt: 'Link a workspace directory in the header first',
      summaryEnabled: '{enabled} / {total} enabled',
      globalParseErr: 'Failed to parse global mcp_config.json: ',
      wsParseErr: 'Failed to parse workspace {name} mcp_config.json: ',
      fixJsonBtn: 'Fix JSON',
      conflictBanner: 'Duplicate MCP names detected: {summary}. Rename to avoid tool collisions.',
      emptyTitleNone: 'No MCP servers configured yet',
      emptyTitleMatch: 'No matching MCP servers',
      emptyDescNone: 'Click "+ Add MCP" or "Import" above to connect local or remote MCP tools.',
      emptyDescMatch: 'Try adjusting your scope tab, search query, or status filter.',
      emptyAddBtn: '+ Add First MCP',
      scopeTagGlobal: 'Global',
      scopeTagWs: 'Workspace · {name}',
      scopeTagPlugin: 'Plugin · {name}',
      unknownProto: 'Unknown',
      conflictBadge: 'Name Conflict',
      pluginDisabledBadge: 'Plugin Disabled',
      hostReadyBadge: 'Host Ready · {count} tools',
      hostPendingBadge: 'Host Pending…',
      hostAdminDisabledBadge: 'Disabled by Admin',
      hostSignInBadge: 'Sign-In Required',
      hostErrorBadge: 'Host Status: {status}',
      hostReadyTip: 'Click to inspect tools loaded by Antigravity',
      togglePluginTip: 'Plugin MCPs are toggled via their parent plugin',
      togglePluginLiveTip: 'Click to live-toggle this plugin server via Antigravity 2.43+ ToggleMcpServer',
      toggleOnTip: 'Click to disable',
      toggleOffTip: 'Click to enable',
      envMeta: '{n} env',
      headersMeta: '{n} headers',
      allowToolsMeta: 'Allowlist: {n} tools',
      denyToolsMeta: 'Excluded: {n} tools',
      timeoutMeta: 'Timeout {val}',
      timeoutUnlimited: 'Off',
      eagerToolsMeta: '{n} eager',
      bgToolsMeta: '{n} background',
      varsMeta: '{n} vars',
      oauthCallbackHint: 'Manual OAuth clients must register https://antigravity.google/oauth-callback (local) and https://antigravity.google.com/oauth/callback (Remote Agents).',
      timeoutSecondsLabel: 'Timeout (timeoutSeconds, optional)',
      timeoutSecondsPlaceholder: 'Default 180s (-1 disables limit)',
      wsTrustHint: 'Antigravity 2.43+ untrusted workspaces run in Restricted Mode; repository .agents/mcp_config.json activates after trusting the folder.',
      autoApproveRoBadge: 'Auto-Approve RO',
      cmdReadyMeta: 'Command resolved',
      bridgeSseBtn: 'Convert to mcp-remote',
      probingBtn: 'Probing…',
      reprobeBtn: 'Re-probe',
      probeBtn: 'Probe Tools',
      editBtn: 'Edit',
      cloneBtn: 'Clone',
      copyBtn: 'Copy JSON',
      exportBtn: 'Export Plugin',
      deleteBtn: 'Delete',
      deleteConfirmBtn: 'Confirm Delete',
      cancelBtn: 'Cancel',
      probeFailed: 'Probe failed ({ms}ms)',
      collapseBtn: 'Collapse',
      probeSuccess: 'Connected',
      hostLoadedLabel: 'Loaded in Host',
      discoveredTools: '{n} tools',
      toolsSyncedBtn: 'Synced',
      toolsSaveChangesBtn: 'Save Changes',
      selectAllBtn: 'All',
      selectNoneBtn: 'None',
      filterToolsPlaceholder: 'Filter tool names or descriptions…',
      noToolsReturned: 'Server returned no tools.',
      toggledOn: '{name} enabled',
      toggledOff: '{name} disabled',
      deletedToast: 'Deleted {name}',
      copiedToast: 'Copied mcpServers JSON',
      copyFailedToast: 'Copy failed; open Edit -> JSON to copy manually',
      toolsUpdatedToast: 'Updated tool filters for {name}',
      bridgedToast: 'Converted {name} to mcp-remote bridge',
      wsAddedToast: 'Workspace linked',
      wsRemovedToast: 'Workspace unlinked',
      savedToast: 'Saved {name}',
      importDoneToast: 'Imported {imported} server(s), skipped {skipped}',
      rawSavedToast: 'Raw config saved',
      backupRestoredToast: 'Backup restored',
      exportDoneToast: 'Created plugin {slug}; enable it in Customizations',
      batchProbeDone: 'Probed {n} server(s)',
      batchProbeNone: 'No enabled servers in current view to probe',
      editorAddTitle: 'Add MCP Server',
      editorEditTitle: 'Edit {name}',
      editorCloneTitle: 'Clone {name}',
      editorSubtitle: 'Supports local Stdio processes and remote Streamable HTTP',
      modeForm: 'Visual Form',
      tplLabel: 'Templates:',
      scopeLabel: 'Scope',
      scopeOptGlobal: 'Global (~/.gemini/config/mcp_config.json)',
      scopeOptWs: 'Workspace (.agents/mcp_config.json)',
      targetWsLabel: 'Target Workspace',
      serverIdLabel: 'Server Name (ID)',
      transportLabel: 'Transport',
      transportStdio: 'Local Process (Stdio)',
      transportHttp: 'Remote (Streamable HTTP)',
      quickCmdPlaceholder: 'Split full command line, e.g. npx -y @modelcontextprotocol/server-filesystem ~/Projects',
      splitCmdBtn: 'Split',
      splitCmdToast: 'Command & args populated',
      commandLabel: 'Command',
      cwdLabel: 'Working Dir (cwd, optional)',
      argsLabel: 'Arguments (args, one per line)',
      envLabel: 'Environment Variables (env)',
      addEnvBtn: '+ Add Variable',
      urlLabel: 'Endpoint URL',
      urlHint: 'Use a Streamable HTTP endpoint (typically /mcp). For legacy /sse servers, use the "SSE Bridge" template.',
      headersLabel: 'HTTP Headers',
      addHeaderBtn: '+ Add Header',
      authProviderLabel: 'Auth Provider (authProviderType)',
      authOptDefault: 'Default / Custom Headers',
      optional: 'optional',
      toolPolicyLabel: 'Tool Filter Policy',
      toolPolicyAll: 'Unrestricted (all tools)',
      toolPolicyAllow: 'Allowlist only (enabledTools)',
      toolPolicyDeny: 'Denylist (disabledTools)',
      enableStatusLabel: 'Status',
      saveEnableNow: 'Enable immediately on save',
      saveDisableNow: 'Save as disabled',
      toolsListLabel: 'Tool Names (comma or newline separated)',
      singleJsonLabel: 'Server JSON Config',
      editorProbeBtn: 'Test & Fetch Tools',
      saveBtn: 'Save',
      jsonBackErr: 'Invalid JSON, cannot switch to form: {err}',
      jsonErr: 'Invalid JSON: {err}',
      probingNotice: 'Sending MCP initialize & tools/list…',
      importTitle: 'Paste JSON to Import',
      importSub: 'Compatible with Antigravity, Claude Desktop, Cursor & VS Code snippets',
      importToLabel: 'Import To',
      scopeGlobalOpt: 'Global Config',
      scopeWsOpt: 'Workspace Config',
      importJsonLabel: 'JSON Snippet',
      importOverwriteLabel: 'Overwrite existing servers with the same name',
      importConfirmBtn: 'Import',
      rawTitle: 'Raw Config & Backups',
      rawScopeLabel: 'Config Scope',
      backupLabel: 'Backups:',
      noBackupsOpt: 'No backups yet',
      restoreBackupBtn: 'Restore',
      formatJsonBtn: 'Format JSON',
      saveFileBtn: 'Save File',
      exportTitle: 'Package as Plugin',
      exportSub: 'Bundle into ~/.gemini/config/plugins/ for one-click toggling',
      exportSlugLabel: 'Plugin Directory Slug (lowercase + hyphens)',
      exportDisplayLabel: 'Display Name',
      exportDescLabel: 'Description',
      exportConfirmBtn: 'Create Plugin',
      promptBtn: 'Prompt',
      promptBadgeActive: 'Prompt · {mode}',
      promptBadgePaused: 'Prompt Paused',
      promptBadgeTip: 'Click to edit per-server prompt & hook injection mode',
      promptModeShortOnDemand: 'On-Demand',
      promptModeShortStrict: 'Strict',
      promptModeShortSession: 'Session',
      promptModalTitle: 'Server Prompt · {name}',
      promptModalSub: 'Injected automatically by Antigravity native Hooks without polluting mcp_config.json',
      promptEnableLabel: 'Auto-Injection',
      promptEnabledText: 'Auto-injection enabled',
      promptDisabledText: 'Auto-injection paused',
      promptModeLabel: 'Injection Mode',
      promptModeOnDemand: 'On-Demand (Recommended, 0 idle tokens)',
      promptModeStrict: 'Strict Gate Before 1st Call (Strict)',
      promptModeSessionStart: 'Always On at Session Start (SessionStart)',
      promptHintOnDemand: 'Zero context cost when unused. Automatically injects once via systemMessage when the agent reads this MCP schema, matches keywords, or invokes it.',
      promptHintStrict: 'Uses on-demand signals first; if the model skips reading schema (e.g. eager tools) and calls the server unbriefed, blocks the 1st call once with these instructions so it retries immediately.',
      promptHintSessionStart: 'Injects once at the start of every new session (unless this MCP is disabled in configs). Ideal for core servers used in almost every session.',
      promptKeywordsLabel: 'Trigger Keywords (optional, comma or newline separated)',
      promptKeywordsPlaceholder: 'e.g. clickhouse, ck, analytics sql',
      promptKeywordsHint: 'Injects early on turn 1 when user input contains any keyword; leave empty to trigger only when the MCP is accessed.',
      promptContentLabel: 'System Instructions',
      promptContentPlaceholder: 'Example:\n1. Always inspect table schema with list_tables first.\n2. Avoid full-table SELECT * and always include LIMIT 100.',
      promptHookNote: 'Powered by native hooks.json: deduplicated per conversation and automatically re-delivered when edited.',
      promptStorageLabel: 'Stored in: {path}',
      promptDeleteBtn: 'Clear Prompt',
      promptSaveBtn: 'Save Prompt',
      promptSavedToast: 'Saved prompt for {name}',
      promptClearedToast: 'Cleared prompt for {name}',
      promptDeletedToast: 'Removed prompt for {name}',
      exportIncludePromptLabel: 'Bundle saved server prompt into rules/AGENTS.md inside the exported plugin',
      mcpAppBadge: 'MCP App · {n}',
      hostIdMeta: 'Host ID: {id}',
      pluginVarsMeta: 'Uses ${PLUGIN_ROOT}/${PLUGIN_DATA}',
      pluginAuthJsonMeta: 'Plugin auth.json',
      hostInstructionsMeta: 'Server instructions',
      hostInstructionsSummary: 'Native server MCP instructions (expand to avoid duplicating in custom prompt)',
      drawerInstructionsSummary: 'Server MCP instructions ({n} chars)',
      drawerToolErrorsTitle: 'Host tool errors ({n}):',
      cardReloadBtn: 'Reload',
      openFileBtn: 'Open File',
      refreshAuthBtn: 'Refresh Auth',
      askAgentBtn: 'Ask Agent',
      authRefreshTriggered: 'Triggered Antigravity credential refresh flow',
      noFileUriToast: 'Host Aux Pane unavailable outside Antigravity; path: {path}',
      appOnlyDisableWarn: 'Warning: "{tool}" uses visibility ["app"]; disabling it breaks app.callServerTool().',
      resourcesLabel: 'UI Resources ({n}):',
      inspectUiResourceTip: 'Inspect this ui:// resource via Antigravity 2.43+ GetMcpAppResource',
      uiResourceInspectTitle: 'Host UI Resource Check · {uri}',
      uiResourceInspectOk: 'MIME: {mime} · {kb} KB / 10 MiB · max {maxH}px · {ms}ms',
      uiResourceInspectLoading: 'Inspecting {uri} via GetMcpAppResource…',
      promptsCountMeta: 'Prompts: {n}',
      testToolBtn: 'Test',
      toolRunnerTitle: 'Test tools/call · {tool}',
      toolArgsLabel: 'JSON Arguments (aux_pane/global entrypoints invoke with {})',
      toolSchemaHint: 'Schema params: {summary}',
      runToolBtn: 'Run Direct',
      launchHostAppBtn: 'Launch in Host',
      runningToolBtn: 'Running…',
      trajectoryCapWarn: '⚠️ Payload {kb} KB exceeds the Antigravity 2.36+ 1 MiB trajectory cap!',
      trajectoryOkMeta: '{kb} KB · {ms}ms',
      askAgentUnavailable: 'Direct agent messaging unavailable; diagnostic summary copied to clipboard',
    },
  };

  let lang = localStorage.getItem('mcp_mgr_lang') === 'en' ? 'en' : 'zh';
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
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      el.placeholder = t(el.dataset.i18nPlaceholder);
    });
    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      el.title = t(el.dataset.i18nTitle);
    });
  }

  const TEMPLATES = {
    filesystem: {
      name: 'filesystem',
      config: {
        command: 'npx',
        args: ['-y', '@modelcontextprotocol/server-filesystem', '/Users'],
      },
    },
    fetch: {
      name: 'fetch',
      config: {
        command: 'uvx',
        args: ['mcp-server-fetch'],
      },
    },
    github: {
      name: 'github',
      config: {
        command: 'npx',
        args: ['-y', '@modelcontextprotocol/server-github'],
        env: { GITHUB_PERSONAL_ACCESS_TOKEN: '' },
      },
    },
    sqlite: {
      name: 'sqlite',
      config: {
        command: 'uvx',
        args: ['mcp-server-sqlite', '--db-path', '/path/to/database.db'],
      },
    },
    http: {
      name: 'remote-mcp',
      config: {
        url: 'https://mcp.example.com/mcp',
        headers: { Authorization: 'Bearer YOUR_TOKEN' },
      },
    },
    'sse-bridge': {
      name: 'sse-bridge',
      config: {
        command: 'npx',
        args: ['-y', 'mcp-remote', 'https://example.com/sse'],
      },
    },
    'mcp-app': {
      name: 'my-mcp-app',
      config: {
        command: 'node',
        args: ['/abs/path/to/mcp-app-server/dist/index.js'],
        env: { PORT: '0' },
      },
    },
  };

  const SVG_EYE = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>';
  const SVG_EYE_OFF = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3.5 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/></svg>';
  const SVG_CLOSE = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>';

  const state = {
    data: null,
    scope: 'all',          // all | global | workspace | plugin
    selectedWorkspace: '', // active workspace path for workspace tab
    hostWorkspaceUris: [], // dynamic 2.36+ workspaces from window.sidecar
    search: '',
    statusFilter: 'all',
    probes: new Map(),     // key -> probeResult
    probing: new Set(),    // keys currently probing
    probeFilters: new Map(),
    uiResourceInspector: null, // { key, uri, loading, result }
    toolRunner: null,      // { key, toolName, toolMeta, argsText, running, result }
    batchProbing: false,
    confirmDeleteKey: '',
    editor: {
      open: false,
      mode: 'form',        // form | json
      isEdit: false,
      originalScope: 'global',
      originalWorkspace: '',
      originalName: '',
      transport: 'stdio',
      extraConfig: {},
    },
    exportTarget: null,
    promptTarget: null,
  };

  // Sync theme light/dark from Antigravity 2.36+ host `theme-change` postMessage + CSS token luminance fallback
  function applyThemeFromType(themeType) {
    if (typeof themeType !== 'string' || !themeType.trim()) return false;
    const lower = themeType.trim().toLowerCase();
    if (/dark|black/.test(lower)) {
      document.documentElement.dataset.theme = 'dark';
      return true;
    }
    if (/light/.test(lower)) {
      document.documentElement.dataset.theme = 'light';
      return true;
    }
    return false;
  }

  function syncTheme() {
    const inlineBg = document.documentElement.style.getPropertyValue('--background').trim();
    if (!inlineBg && window.parent === window && window.matchMedia) {
      document.documentElement.dataset.theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      return;
    }
    const probe = document.createElement('span');
    probe.style.cssText = 'position:absolute;visibility:hidden;color:var(--background, #f6f7f9)';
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
  window.addEventListener('message', (event) => {
    if (event.data?.type === 'theme-change') {
      const applied = applyThemeFromType(event.data?.payload?.themeType || event.data?.payload?.theme);
      if (!applied) syncTheme();
    }
  });
  syncTheme();
  new MutationObserver(syncTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['style'] });

  // API helper using window.sidecar.fetch when embedded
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

  function toast(msg, type = 'info') {
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = msg;
    $('toast-root').appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }

  function serverKey(srv) {
    return `${srv.scope}|${srv.workspacePath || srv.pluginDir || ''}|${srv.name}`;
  }

  function allServers() {
    if (!state.data) return [];
    const list = [...(state.data.global?.servers || [])];
    for (const ws of state.data.workspaces || []) {
      list.push(...(ws.servers || []));
    }
    for (const p of state.data.plugins || []) {
      list.push(...(p.servers || []));
    }
    return list;
  }

  function splitShellArgs(line) {
    const out = [];
    let cur = '';
    let quote = null;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (quote) {
        if (ch === '\\' && quote === '"' && i + 1 < line.length) cur += line[++i];
        else if (ch === quote) quote = null;
        else cur += ch;
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (/\s/.test(ch)) {
        if (cur) { out.push(cur); cur = ''; }
      } else if (ch === '\\' && i + 1 < line.length) {
        cur += line[++i];
      } else {
        cur += ch;
      }
    }
    if (cur) out.push(cur);
    return out;
  }

  async function refresh() {
    try {
      const data = state.hostWorkspaceUris.length
        ? await api('/api/state/query', { workspaceUris: state.hostWorkspaceUris })
        : await api('/api/state');
      state.data = data;
      const wsList = data.workspaces || [];
      if (!state.selectedWorkspace || !wsList.some((w) => w.path === state.selectedWorkspace)) {
        state.selectedWorkspace = wsList[0]?.path || '';
      }
      render();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  async function triggerHostRefresh(serverName = '') {
    try {
      const res = await api('/api/host/refresh', { serverName });
      toast(t(res?.refresh?.refreshed ? 'hostRefreshedToast' : 'hostRefreshLocalToast'), 'success');
      await refresh();
    } catch (err) {
      toast(err.message, 'error');
    }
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

  async function copyTextToClipboard(text) {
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

  async function openPathInAuxPane(filePath) {
    if (!filePath) return;
    if (window.sidecar?.ui?.toggleAuxPane) {
      try {
        const uri = filePath.startsWith('file://') ? filePath : `file://${encodeURI(filePath)}`;
        await window.sidecar.ui.toggleAuxPane({ tabType: 'fileView', uri });
        toast(t('openedInPaneToast', { path: filePath }), 'success');
        return;
      } catch { /* fallback below */ }
    }
    await copyTextToClipboard(filePath);
    toast(t('noFileUriToast', { path: filePath }));
  }

  async function sendDiagnosticToAgent(text) {
    if (window.sidecar?.agent?.sendMessage) {
      try {
        await window.sidecar.agent.sendMessage(text);
        return;
      } catch { /* fallback */ }
    }
    await copyTextToClipboard(text);
    toast(t('askAgentUnavailable'));
  }

  function render() {
    applyStaticI18n();
    if (!state.data) return;
    const all = allServers();
    const globalCount = state.data.global.servers.length;
    const wsCount = state.data.workspaces.reduce((acc, w) => acc + w.servers.length, 0);
    const pluginCount = state.data.plugins.reduce((acc, p) => acc + p.servers.length, 0);
    const enabledCount = all.filter((s) => !s.disabled && !s.pluginDisabled && !(s.scope === 'plugin' && s.hostStatus?.disabled)).length;

    $('summary-pill').textContent = t('summaryEnabled', { enabled: enabledCount, total: all.length });
    const loadingPill = $('host-loading-pill');
    if (loadingPill) {
      loadingPill.classList.toggle('hidden', !state.data?.hostSummary?.isLoading);
    }
    $('cnt-all').textContent = String(all.length);
    $('cnt-global').textContent = String(globalCount);
    $('cnt-workspace').textContent = String(wsCount);
    $('cnt-plugin').textContent = String(pluginCount);

    document.querySelectorAll('.scope-tab').forEach((btn) => {
      const active = btn.dataset.scope === state.scope;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    // Workspace bar
    const wsList = state.data.workspaces || [];
    const showWsBar = state.scope === 'workspace' || wsList.length > 0;
    $('workspace-bar').classList.toggle('hidden', !showWsBar);
    if (showWsBar) {
      const sel = $('workspace-select');
      sel.innerHTML = wsList.length
        ? wsList.map((w) => `<option value="${esc(w.path)}"${w.path === state.selectedWorkspace ? ' selected' : ''}>${esc(w.name)} (${w.servers.length})</option>`).join('')
        : `<option value="">${esc(t('wsNoneOption'))}</option>`;
      $('btn-ws-remove').classList.toggle('hidden', !state.selectedWorkspace);
    }

    renderAlerts();
    renderServers(all);
    const sidebarChk = $('chk-show-in-sidebar');
    if (sidebarChk && state.data?.sidebarSetting) {
      sidebarChk.checked = state.data.sidebarSetting.showInLeftSidebar !== false;
    }
    const wdChk = $('chk-watchdog-enabled');
    if (wdChk && state.data?.watchdog?.config) {
      wdChk.checked = state.data.watchdog.config.enabled !== false;
    }
    syncWatchdogUiPoll();
    if (state.promptTarget && !$('modal-prompt').classList.contains('hidden')) {
      $('prompt-modal-title').textContent = t('promptModalTitle', { name: state.promptTarget.name });
      syncPromptEnabledLabel();
      syncPromptModeHint();
    }
  }

  function renderAlerts() {
    const area = $('alerts-area');
    const banners = [];
    if (state.data.global?.parseError) {
      banners.push(`
        <div class="alert-banner error">
          <div><strong>${esc(t('globalParseErr'))}</strong>${esc(state.data.global.parseError)}</div>
          <button type="button" class="btn btn-secondary btn-xs" data-open-raw="global">${esc(t('fixJsonBtn'))}</button>
        </div>
      `);
    }
    for (const ws of state.data.workspaces || []) {
      if (ws.parseError) {
        banners.push(`
          <div class="alert-banner error">
            <div><strong>${esc(t('wsParseErr', { name: ws.name }))}</strong>${esc(ws.parseError)}</div>
            <button type="button" class="btn btn-secondary btn-xs" data-open-raw="workspace" data-ws="${esc(ws.path)}">${esc(t('fixJsonBtn'))}</button>
          </div>
        `);
      }
    }
    const conflictEntries = Object.entries(state.data.conflicts || {});
    if (conflictEntries.length > 0) {
      const summary = conflictEntries.map(([n, srcs]) => `<code>${esc(n)}</code> (${esc(srcs.join(' / '))})`).join(', ');
      banners.push(`
        <div class="alert-banner warn">
          <div>${t('conflictBanner', { summary })}</div>
        </div>
      `);
    }
    area.innerHTML = banners.join('');
    area.querySelectorAll('[data-open-raw]').forEach((btn) => {
      btn.addEventListener('click', () => openRawModal(btn.dataset.openRaw, btn.dataset.ws || state.selectedWorkspace));
    });
  }

  function hasAnyMcpApp(s, key) {
    if (s.hasMcpApps || (s.mcpAppCount || 0) > 0) return true;
    const probe = state.probes.get(key);
    if (probe?.ok && ((probe.mcpAppCount || 0) > 0 || (probe.uiResources || []).length > 0)) return true;
    return false;
  }

  function filterServers(all) {
    const q = state.search.trim().toLowerCase();
    return all.filter((s) => {
      if (state.scope !== 'all' && s.scope !== state.scope) return false;
      if (state.scope === 'workspace' && state.selectedWorkspace && s.workspacePath !== state.selectedWorkspace) return false;
      const isOff = Boolean(s.disabled || s.pluginDisabled || (s.scope === 'plugin' && s.hostStatus?.disabled));
      const key = serverKey(s);
      if (state.statusFilter === 'enabled' && isOff) return false;
      if (state.statusFilter === 'disabled' && !isOff) return false;
      if (state.statusFilter === 'warn' && (!s.warnings || s.warnings.length === 0)) return false;
      if (state.statusFilter === 'has-prompt' && !s.promptConfig?.prompt) return false;
      if (state.statusFilter === 'mcp-app' && !hasAnyMcpApp(s, key)) return false;
      if (q) {
        const hay = [
          s.name,
          s.namespacedName,
          s.config?.command,
          ...(s.config?.args || []),
          s.endpointUrl,
          s.pluginName,
          s.workspaceName,
          s.promptConfig?.prompt,
          ...(s.promptConfig?.keywords || []),
        ].filter(Boolean).join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function endpointSummary(srv) {
    if (srv.transport === 'stdio') {
      const args = Array.isArray(srv.config?.args) ? srv.config.args.join(' ') : '';
      return `${srv.config?.command || ''} ${args}`.trim();
    }
    return srv.endpointUrl || 'URL not set';
  }

  function renderServers(all) {
    const list = filterServers(all);
    const root = $('server-list');
    if (list.length === 0) {
      root.innerHTML = `
        <div class="empty-state">
          <h3>${esc(all.length === 0 ? t('emptyTitleNone') : t('emptyTitleMatch'))}</h3>
          <p>${esc(all.length === 0 ? t('emptyDescNone') : t('emptyDescMatch'))}</p>
          ${all.length === 0 ? `<button type="button" class="btn btn-primary btn-sm" id="empty-add-btn">${esc(t('emptyAddBtn'))}</button>` : ''}
        </div>
      `;
      const emptyBtn = $('empty-add-btn');
      if (emptyBtn) emptyBtn.addEventListener('click', () => openEditorModal());
      return;
    }

    root.innerHTML = list.map((srv) => renderCardHtml(srv)).join('');
    bindCardEvents();
  }

  let watchdogPollTimer = null;
  function syncWatchdogUiPoll() {
    const active = (state.data?.watchdog?.activeCount || 0) > 0;
    if (active && !watchdogPollTimer) {
      watchdogPollTimer = setInterval(() => {
        if (document.visibilityState === 'visible') {
          void refresh();
        }
      }, 3000);
    } else if (!active && watchdogPollTimer) {
      clearInterval(watchdogPollTimer);
      watchdogPollTimer = null;
    }
  }

  function getWatchdogEntry(srv) {
    const map = state.data?.watchdog?.servers;
    if (!map) return null;
    return map[srv.namespacedName] || map[srv.name] || null;
  }

  function renderWatchdogBadge(srv) {
    const wd = getWatchdogEntry(srv);
    if (!wd || wd.state === 'healthy') return '';
    if (wd.state === 'scheduled') {
      const sec = Math.max(1, Math.ceil((wd.retryInMs || 0) / 1000));
      return `<span class="badge badge-warn" title="${esc(wd.lastError || '')}">${esc(t('watchdogScheduledBadge', { next: wd.attempts + 1, max: wd.maxAttempts, sec }))}</span>`;
    }
    if (wd.state === 'reconnecting') {
      return `<span class="badge badge-accent" title="${esc(wd.lastError || '')}">${esc(t('watchdogReconnectingBadge', { n: wd.attempts, max: wd.maxAttempts }))}</span>`;
    }
    if (wd.state === 'circuit_open') {
      return `<span class="badge badge-danger" title="${esc(wd.lastError || '')}">${esc(t('watchdogTrippedBadge', { n: wd.attempts, max: wd.maxAttempts }))}</span>`;
    }
    if (wd.state === 'paused_auth') {
      return `<span class="badge badge-warn" title="${esc(wd.lastError || '')}">${esc(t('watchdogPausedAuthBadge'))}</span>`;
    }
    if (wd.state === 'paused_config') {
      return `<span class="badge badge-danger" title="${esc(wd.lastError || '')}">${esc(t('watchdogPausedConfigBadge'))}</span>`;
    }
    return '';
  }

  function renderHostBadge(srv, key) {
    const hs = srv.hostStatus;
    if (!hs || srv.disabled || srv.pluginDisabled || (srv.scope === 'plugin' && hs.disabled)) return '';
    if (hs.ready) {
      const count = Array.isArray(hs.tools) ? hs.tools.length : 0;
      return `<button type="button" class="badge badge-success" data-action="host-tools" data-key="${esc(key)}" title="${esc(t('hostReadyTip'))}">${esc(t('hostReadyBadge', { count }))}</button>`;
    }
    if (hs.pending) {
      return `<span class="badge badge-warn">${esc(t('hostPendingBadge'))}</span>`;
    }
    if (hs.disabledByAdmin) {
      return `<span class="badge badge-warn">${esc(t('hostAdminDisabledBadge'))}</span>`;
    }
    if (hs.needsPluginSignIn) {
      return `<span class="badge badge-warn" title="${esc(hs.error || '')}">${esc(t('hostSignInBadge'))}</span>`;
    }
    const shortSt = String(hs.status || '').replace(/^MCP_SERVER_STATUS_/, '') || 'ERROR';
    return `<span class="badge badge-danger" title="${esc(hs.error || '')}">${esc(t('hostErrorBadge', { status: shortSt }))}</span>`;
  }

  function renderPromptBadge(srv, key) {
    const pc = srv.promptConfig;
    if (!pc?.prompt) return '';
    if (pc.enabled === false) {
      return `<button type="button" class="badge badge-prompt-paused" data-action="prompt" data-key="${esc(key)}" title="${esc(t('promptBadgeTip'))}">${esc(t('promptBadgePaused'))}</button>`;
    }
    const modeKey = pc.mode === 'strict'
      ? 'promptModeShortStrict'
      : (pc.mode === 'session_start' ? 'promptModeShortSession' : 'promptModeShortOnDemand');
    return `<button type="button" class="badge badge-prompt" data-action="prompt" data-key="${esc(key)}" title="${esc(t('promptBadgeTip'))}">${esc(t('promptBadgeActive', { mode: t(modeKey) }))}</button>`;
  }

  function renderCardHtml(srv) {
    const key = serverKey(srv);
    const isPlugin = srv.scope === 'plugin';
    const canHostTogglePlugin = isPlugin && !srv.pluginDisabled && Boolean(srv.hostStatus || state.data?.hostSummary?.connected);
    const isOff = Boolean(srv.disabled || srv.pluginDisabled || (isPlugin && srv.hostStatus?.disabled));
    const hasErr = (srv.warnings || []).some((w) => w.level === 'error')
      || Boolean(srv.hostStatus && !srv.hostStatus.ready && !srv.hostStatus.pending && !isOff);
    const hasWarn = (srv.warnings || []).length > 0 || Boolean(srv.hostStatus?.hasToolErrors);
    const dotClass = isOff ? 'off' : (hasErr ? 'err' : (hasWarn ? 'warn' : ''));
    const scopeLabel = srv.scope === 'global'
      ? t('scopeTagGlobal')
      : (srv.scope === 'workspace' ? t('scopeTagWs', { name: srv.workspaceName }) : t('scopeTagPlugin', { name: srv.pluginName }));
    const transportLabel = srv.transport === 'stdio' ? 'Stdio' : (srv.transport === 'http' ? 'Streamable HTTP' : t('unknownProto'));
    const hasConflict = Boolean(state.data.conflicts?.[srv.name]);
    const probe = state.probes.get(key);
    const isProbing = state.probing.has(key);

    const enabledTools = Array.isArray(srv.config?.enabledTools) ? srv.config.enabledTools : [];
    const disabledTools = Array.isArray(srv.config?.disabledTools) ? srv.config.disabledTools : [];
    const envCount = srv.config?.env && typeof srv.config.env === 'object' ? Object.keys(srv.config.env).length : 0;
    const hdrCount = srv.config?.headers && typeof srv.config.headers === 'object' ? Object.keys(srv.config.headers).length : 0;

    const metaBits = [];
    if (envCount) metaBits.push(t('envMeta', { n: envCount }));
    if (hdrCount) metaBits.push(t('headersMeta', { n: hdrCount }));
    if (enabledTools.length) metaBits.push(t('allowToolsMeta', { n: enabledTools.length }));
    else if (disabledTools.length) metaBits.push(t('denyToolsMeta', { n: disabledTools.length }));
    if (typeof srv.timeoutSeconds === 'number' && srv.timeoutSeconds !== 0) {
      metaBits.push(t('timeoutMeta', { val: srv.timeoutSeconds < 0 ? t('timeoutUnlimited') : `${srv.timeoutSeconds}s` }));
    }
    if (srv.eagerToolsCount > 0) metaBits.push(t('eagerToolsMeta', { n: srv.eagerToolsCount }));
    if (srv.backgroundToolsCount > 0) metaBits.push(t('bgToolsMeta', { n: srv.backgroundToolsCount }));
    if (srv.declaredVariablesCount > 0) metaBits.push(t('varsMeta', { n: srv.declaredVariablesCount }));
    if (srv.resolvedCommand) metaBits.push(t('cmdReadyMeta'));
    if (srv.usesPluginVars) metaBits.push(t('pluginVarsMeta'));
    if (srv.hasPluginAuthJson) metaBits.push(t('pluginAuthJsonMeta'));
    if (srv.hostStatus?.instructions) metaBits.push(t('hostInstructionsMeta'));
    if (isPlugin && srv.namespacedName) metaBits.push(t('hostIdMeta', { id: srv.namespacedName }));

    const mcpAppTotal = probe?.ok ? (probe.mcpAppCount || 0) : (srv.mcpAppCount || 0);
    const hasAuthProblem = Boolean(
      srv.hostStatus
      && (srv.hostStatus.needsPluginSignIn
        || srv.hostStatus.authUrl
        || (!srv.hostStatus.ready && /AUTH|TOKEN|CREDENTIAL|UNAUTH/i.test(`${srv.hostStatus.status || ''} ${srv.hostStatus.error || ''}`))),
    );

    const warningsList = [...(srv.warnings || [])];
    if (srv.hostStatus?.error && !isOff) {
      warningsList.unshift({
        code: 'host_error',
        level: 'error',
        message: srv.hostStatus.error,
      });
    }
    const warningsHtml = warningsList.map((w) => `
      <div class="warn-item ${w.level === 'error' ? 'error' : ''}">
        <span>${esc(w.message)}</span>
        ${w.canBridgeSse && !isPlugin ? `<button type="button" class="btn btn-secondary btn-xs" data-action="bridge-sse" data-key="${esc(key)}">${esc(t('bridgeSseBtn'))}</button>` : ''}
      </div>
    `).join('');

    const probeHtml = probe ? renderProbeDrawer(key, srv, probe) : '';
    const confirmDelete = state.confirmDeleteKey === key;
    const toggleDisabled = isPlugin && !canHostTogglePlugin;
    const toggleTitle = isPlugin
      ? (canHostTogglePlugin ? t('togglePluginLiveTip') : t('togglePluginTip'))
      : (isOff ? t('toggleOffTip') : t('toggleOnTip'));

    return `
      <article class="server-card ${isOff ? 'is-disabled' : ''}" data-key="${esc(key)}">
        <div class="card-head">
          <div class="card-title-group">
            <div class="card-title-row">
              <span class="status-dot ${dotClass}"></span>
              <span class="server-name">${esc(srv.name)}</span>
              <span class="badge ${srv.scope === 'global' ? 'badge-accent' : ''}">${esc(scopeLabel)}</span>
              <span class="badge">${esc(transportLabel)}</span>
              ${mcpAppTotal > 0 ? `<span class="badge badge-app">${esc(t('mcpAppBadge', { n: mcpAppTotal }))}</span>` : ''}
              ${renderHostBadge(srv, key)}
              ${renderWatchdogBadge(srv)}
              ${renderPromptBadge(srv, key)}
              ${hasConflict ? `<span class="badge badge-warn">${esc(t('conflictBadge'))}</span>` : ''}
              ${srv.pluginDisabled ? `<span class="badge badge-warn">${esc(t('pluginDisabledBadge'))}</span>` : ''}
            </div>
          </div>
          <label class="switch-wrap" title="${esc(toggleTitle)}">
            <input type="checkbox" data-action="toggle" data-key="${esc(key)}" ${isOff ? '' : 'checked'} ${toggleDisabled ? 'disabled' : ''}>
            <span class="switch-track"></span>
          </label>
        </div>

        <div class="card-endpoint" title="${esc(endpointSummary(srv))}">${esc(endpointSummary(srv))}</div>

        ${metaBits.length ? `<div class="card-meta-row">${metaBits.map((b) => `<span>· ${esc(b)}</span>`).join('')}</div>` : ''}
        ${warningsHtml}
        ${probeHtml}

        <div class="card-actions">
          <button type="button" class="btn btn-secondary btn-xs" data-action="probe" data-key="${esc(key)}" ${isProbing ? 'disabled' : ''}>
            ${esc(isProbing ? t('probingBtn') : (probe ? t('reprobeBtn') : t('probeBtn')))}
          </button>
          <button type="button" class="btn btn-secondary btn-xs" data-action="prompt" data-key="${esc(key)}">${esc(t('promptBtn'))}</button>
          ${!isOff && (srv.hostStatus || state.data?.hostSummary?.connected) ? `<button type="button" class="btn btn-ghost btn-xs" data-action="host-refresh" data-key="${esc(key)}">${esc(t('cardReloadBtn'))}</button>` : ''}
          ${(() => { const wd = getWatchdogEntry(srv); return wd && (wd.state === 'circuit_open' || wd.state === 'paused_config') ? `<button type="button" class="btn btn-secondary btn-xs" data-action="watchdog-reset" data-key="${esc(key)}">${esc(t('watchdogResetBtn'))}</button>` : ''; })()}
          ${hasAuthProblem || srv.config?.authProviderType || srv.config?.oauth ? `<button type="button" class="btn btn-ghost btn-xs" data-action="refresh-auth" data-key="${esc(key)}">${esc(t('refreshAuthBtn'))}</button>` : ''}
          ${!isPlugin ? `<button type="button" class="btn btn-secondary btn-xs" data-action="edit" data-key="${esc(key)}">${esc(t('editBtn'))}</button>` : ''}
          ${!isPlugin ? `<button type="button" class="btn btn-ghost btn-xs" data-action="clone" data-key="${esc(key)}">${esc(t('cloneBtn'))}</button>` : ''}
          ${srv.filePath ? `<button type="button" class="btn btn-ghost btn-xs" data-action="open-file" data-key="${esc(key)}">${esc(t('openFileBtn'))}</button>` : ''}
          <button type="button" class="btn btn-ghost btn-xs" data-action="copy" data-key="${esc(key)}">${esc(t('copyBtn'))}</button>
          ${!isPlugin ? `<button type="button" class="btn btn-ghost btn-xs" data-action="export" data-key="${esc(key)}">${esc(t('exportBtn'))}</button>` : ''}
          ${(hasErr || (probe && !probe.ok)) ? `<button type="button" class="btn btn-ghost btn-xs" data-action="ask-agent" data-key="${esc(key)}">${esc(t('askAgentBtn'))}</button>` : ''}
          <div class="spacer"></div>
          ${!isPlugin ? (confirmDelete
            ? `<button type="button" class="btn btn-danger-ghost btn-xs" data-action="delete-confirm" data-key="${esc(key)}">${esc(t('deleteConfirmBtn'))}</button>
               <button type="button" class="btn btn-ghost btn-xs" data-action="delete-cancel">${esc(t('cancelBtn'))}</button>`
            : `<button type="button" class="btn btn-danger-ghost btn-xs" data-action="delete-ask" data-key="${esc(key)}">${esc(t('deleteBtn'))}</button>`) : ''}
        </div>
      </article>
    `;
  }

  function isToolCheckedByConfig(srv, toolName) {
    if (Array.isArray(srv.config?.enabledTools)) {
      return srv.config.enabledTools.includes(toolName);
    }
    if (Array.isArray(srv.config?.disabledTools)) {
      return !srv.config.disabledTools.includes(toolName);
    }
    return true;
  }

  function updateApplyToolsState(key) {
    const srv = findServerByKey(key);
    const grid = document.querySelector(`[data-probe-grid="${CSS.escape(key)}"]`);
    const btn = document.querySelector(`[data-action="apply-tools"][data-key="${CSS.escape(key)}"]`);
    if (!srv || !grid || !btn) return;
    let dirty = false;
    grid.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
      const chip = cb.closest('.tool-chip');
      if (chip) chip.classList.toggle('is-excluded', !cb.checked);
      if (cb.checked !== isToolCheckedByConfig(srv, cb.value)) dirty = true;
    });
    btn.disabled = !dirty;
    btn.classList.toggle('btn-primary', dirty);
    btn.classList.toggle('btn-secondary', !dirty);
    btn.textContent = dirty ? t('toolsSaveChangesBtn') : t('toolsSyncedBtn');
  }

  function renderProbeDrawer(key, srv, probe) {
    if (!probe.ok) {
      return `
        <div class="probe-box">
          <div class="probe-head">
            <span style="color:var(--danger);font-weight:600">${esc(t('probeFailed', { ms: probe.latencyMs }))}</span>
            <button type="button" class="link-btn" data-action="probe-close" data-key="${esc(key)}">${esc(t('collapseBtn'))}</button>
          </div>
          <div style="font-size:11.5px;color:var(--fg)">${esc(probe.error)}</div>
          ${probe.stderr ? `<pre class="mono" style="margin:0;font-size:10.5px;overflow:auto;max-height:90px">${esc(probe.stderr)}</pre>` : ''}
        </div>
      `;
    }

    const tools = probe.tools || [];
    const uiResources = probe.uiResources || [];
    const prompts = probe.prompts || [];
    const appWarnings = probe.appWarnings || [];
    const instructions = probe.instructions || srv.hostStatus?.instructions || '';
    const toolErrors = Array.isArray(probe.toolErrors) && probe.toolErrors.length
      ? probe.toolErrors
      : (Array.isArray(srv.hostStatus?.toolErrors) ? srv.hostStatus.toolErrors : []);
    const canUseHostLs = Boolean(srv.hostStatus || state.data?.hostSummary?.connected);
    const srvInfo = probe.serverInfo?.name ? `${probe.serverInfo.name}${probe.serverInfo.version ? ' v' + probe.serverInfo.version : ''}` : t('probeSuccess');
    const timingOrHost = probe.fromHost ? t('hostLoadedLabel') : `${probe.latencyMs}ms`;
    const filterQ = (state.probeFilters.get(key) || '').toLowerCase();
    const runner = state.toolRunner && state.toolRunner.key === key ? state.toolRunner : null;
    const uiInspector = state.uiResourceInspector && state.uiResourceInspector.key === key ? state.uiResourceInspector : null;

    const renderToolBadges = (tool) => {
      const tags = [];
      if (tool.isMcpApp) tags.push('<span class="badge badge-app badge-mini">UI</span>');
      if (tool.hasAuxPane) tags.push('<span class="badge badge-app badge-mini">Aux Pane</span>');
      if (tool.hasGlobal) tags.push('<span class="badge badge-app badge-mini">Global</span>');
      if (tool.hasFile) {
        const extTitle = Array.isArray(tool.fileExtensions) && tool.fileExtensions.length
          ? ` title="${esc(tool.fileExtensions.join(', '))}"`
          : '';
        tags.push(`<span class="badge badge-app badge-mini"${extTitle}>File</span>`);
      }
      if (tool.isAppOnly) tags.push('<span class="badge badge-warn badge-mini">App-Only</span>');
      if (tool.autoApproveReadOnly || (tool.annotations?.readOnlyHint === true && tool.annotations?.destructiveHint !== true)) {
        tags.push(`<span class="badge badge-success badge-mini">${esc(t('autoApproveRoBadge'))}</span>`);
      } else if (tool.annotations?.readOnlyHint) {
        tags.push('<span class="badge badge-mini">ReadOnly</span>');
      }
      if (tool.annotations?.destructiveHint) tags.push('<span class="badge badge-danger badge-mini">Destructive</span>');
      return tags.length ? `<div class="tool-chip-badges">${tags.join('')}</div>` : '';
    };

    const formatSchemaSummary = (schema) => {
      if (!schema || typeof schema !== 'object' || !schema.properties || typeof schema.properties !== 'object') return '';
      const req = new Set(Array.isArray(schema.required) ? schema.required : []);
      const parts = Object.entries(schema.properties).slice(0, 8).map(([k, v]) => {
        const typeStr = typeof v?.type === 'string' ? `:${v.type}` : '';
        return `${k}${req.has(k) ? '*' : ''}${typeStr}`;
      });
      return parts.join(', ');
    };

    const runnerSchemaSummary = runner?.toolMeta?.inputSchema ? formatSchemaSummary(runner.toolMeta.inputSchema) : '';
    const canHostLaunch = Boolean(runner?.toolMeta?.isMcpApp && srv.hostStatus?.ready);

    const runnerHtml = runner ? `
      <div class="tool-runner">
        <div class="tool-runner-head">
          <strong>${esc(t('toolRunnerTitle', { tool: runner.toolName }))}</strong>
          <div style="display:flex;gap:6px;align-items:center">
            <button type="button" class="btn btn-primary btn-xs" data-action="run-tool-call" data-key="${esc(key)}" ${runner.running ? 'disabled' : ''}>
              ${esc(runner.running ? t('runningToolBtn') : t('runToolBtn'))}
            </button>
            ${canHostLaunch ? `<button type="button" class="btn btn-secondary btn-xs" data-action="launch-host-app" data-key="${esc(key)}" ${runner.running ? 'disabled' : ''}>${esc(t('launchHostAppBtn'))}</button>` : ''}
            <button type="button" class="link-btn" data-action="close-tool-runner">${esc(t('collapseBtn'))}</button>
          </div>
        </div>
        <div class="field-hint">${esc(runnerSchemaSummary ? t('toolSchemaHint', { summary: runnerSchemaSummary }) : t('toolArgsLabel'))}</div>
        <textarea rows="3" data-tool-args="${esc(key)}" spellcheck="false">${esc(runner.argsText)}</textarea>
        ${runner.result ? (runner.result.ok
          ? `
            <div class="field-hint">
              ${runner.result.exceedsTrajectoryCap
                ? `<span style="color:var(--warning)">${esc(t('trajectoryCapWarn', { kb: (runner.result.resultBytes / 1024).toFixed(1) }))}</span>`
                : `<span style="color:var(--success)">${esc(t('trajectoryOkMeta', { kb: (runner.result.resultBytes / 1024).toFixed(1), ms: runner.result.latencyMs }))}</span>`}
            </div>
            <pre class="tool-runner-out">${esc(JSON.stringify(runner.result.structuredContent ?? runner.result.content, null, 2))}</pre>
          `
          : `<div style="color:var(--danger);font-size:11px">${esc(runner.result.error || 'Call failed')}</div>`) : ''}
      </div>
    ` : '';

    const uiInspectorHtml = uiInspector ? `
      <div class="ui-resource-inspector">
        <div class="tool-runner-head">
          <strong>${esc(t('uiResourceInspectTitle', { uri: uiInspector.uri }))}</strong>
          <button type="button" class="link-btn" data-action="close-ui-inspector">${esc(t('collapseBtn'))}</button>
        </div>
        ${uiInspector.loading
          ? `<div class="field-hint">${esc(t('uiResourceInspectLoading', { uri: uiInspector.uri }))}</div>`
          : (uiInspector.result?.ok
            ? `
              <div style="color:${uiInspector.result.exceedsHtmlCap || uiInspector.result.emptyHtml ? 'var(--warning)' : 'var(--success)'}">
                ${esc(t('uiResourceInspectOk', {
                  mime: uiInspector.result.mimeType || '(empty)',
                  kb: (uiInspector.result.htmlBytes / 1024).toFixed(1),
                  maxH: uiInspector.result.inlineMaxHeightPx || 800,
                  ms: uiInspector.result.latencyMs,
                }))}
              </div>
              ${(uiInspector.result.warnings || []).map((w) => `<div class="warn-item"><span>${esc(w.message)}</span></div>`).join('')}
              ${uiInspector.result.meta ? `<pre class="tool-runner-out">${esc(JSON.stringify(uiInspector.result.meta, null, 2))}</pre>` : ''}
            `
            : `<div style="color:var(--danger)">${esc(uiInspector.result?.error || 'GetMcpAppResource failed')}</div>`)}
      </div>
    ` : '';

    return `
      <div class="probe-box">
        <div class="probe-head">
          <span>
            <strong style="color:var(--success)">${esc(t('probeSuccess'))}</strong> · ${esc(srvInfo)} · ${esc(timingOrHost)} · <strong>${esc(t('discoveredTools', { n: tools.length }))}</strong>
            ${prompts.length ? ` · ${esc(t('promptsCountMeta', { n: prompts.length }))}` : ''}
          </span>
          <div style="display:flex;gap:8px;align-items:center">
            ${!srv.readOnly && tools.length ? `<button type="button" class="btn btn-secondary btn-xs" data-action="apply-tools" data-key="${esc(key)}" disabled>${esc(t('toolsSyncedBtn'))}</button>` : ''}
            <button type="button" class="link-btn" data-action="probe-close" data-key="${esc(key)}">${esc(t('collapseBtn'))}</button>
          </div>
        </div>
        ${probe.note ? `<div class="field-hint">${esc(probe.note)}</div>` : ''}
        ${instructions ? `
          <details class="host-instructions-box">
            <summary>${esc(t('drawerInstructionsSummary', { n: instructions.length }))}</summary>
            <pre class="host-instructions-pre">${esc(instructions)}</pre>
          </details>
        ` : ''}
        ${toolErrors.length ? `
          <div class="warn-item error">
            <span><strong>${esc(t('drawerToolErrorsTitle', { n: toolErrors.length }))}</strong> ${esc(toolErrors.slice(0, 3).join(' · '))}</span>
          </div>
        ` : ''}
        ${uiResources.length ? `
          <div class="probe-resources-row">
            <span>${esc(t('resourcesLabel', { n: uiResources.length }))}</span>
            ${uiResources.map((r) => (canUseHostLs
              ? `<button type="button" class="badge badge-app badge-mini resource-inspect-btn" data-action="inspect-ui-resource" data-key="${esc(key)}" data-uri="${esc(r.uri)}" title="${esc(t('inspectUiResourceTip'))}">${esc(r.uri)}</button>`
              : `<code class="badge badge-app badge-mini" title="${esc(r.mimeType || '')}">${esc(r.uri)}</code>`)).join('')}
          </div>
        ` : ''}
        ${uiInspectorHtml}
        ${appWarnings.map((w) => `<div class="warn-item"><span>${esc(w.message)}</span></div>`).join('')}
        ${tools.length && !srv.readOnly ? `
          <div class="probe-toolbar">
            ${tools.length > 6 ? `<input type="search" class="probe-filter-input" data-probe-search="${esc(key)}" value="${esc(state.probeFilters.get(key) || '')}" placeholder="${esc(t('filterToolsPlaceholder'))}">` : '<span class="spacer"></span>'}
            <div class="probe-bulk-actions">
              <button type="button" class="link-btn" data-action="tools-all" data-key="${esc(key)}">${esc(t('selectAllBtn'))}</button>
              <button type="button" class="link-btn" data-action="tools-none" data-key="${esc(key)}">${esc(t('selectNoneBtn'))}</button>
            </div>
          </div>
        ` : ''}
        ${tools.length ? `
          <div class="probe-tools-grid" data-probe-grid="${esc(key)}">
            ${tools.map((tool) => {
              const checked = isToolCheckedByConfig(srv, tool.name);
              const hiddenByFilter = filterQ && !`${tool.name} ${tool.title || ''} ${tool.description || ''}`.toLowerCase().includes(filterQ);
              return `
                <label class="tool-chip ${checked ? '' : 'is-excluded'} ${hiddenByFilter ? 'hidden' : ''}" title="${esc(tool.description || tool.name)}">
                  <input type="checkbox" value="${esc(tool.name)}" data-app-only="${tool.isAppOnly ? '1' : '0'}" ${checked ? 'checked' : ''} ${srv.readOnly ? 'disabled' : ''}>
                  <div class="tool-chip-body">
                    <div class="tool-chip-head">
                      <div class="tool-chip-name">${esc(tool.name)}</div>
                      <button type="button" class="tool-test-btn" data-action="open-tool-runner" data-key="${esc(key)}" data-tool="${esc(tool.name)}">${esc(t('testToolBtn'))}</button>
                    </div>
                    ${renderToolBadges(tool)}
                    ${tool.description ? `<div class="tool-chip-desc">${esc(tool.description)}</div>` : ''}
                  </div>
                </label>
              `;
            }).join('')}
          </div>
        ` : `<div class="field-hint">${esc(t('noToolsReturned'))}</div>`}
        ${runnerHtml}
      </div>
    `;
  }

  function findServerByKey(key) {
    return allServers().find((s) => serverKey(s) === key);
  }

  function bindCardEvents() {
    $('server-list').querySelectorAll('[data-probe-grid]').forEach((grid) => {
      const key = grid.dataset.probeGrid;
      grid.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
        cb.addEventListener('change', () => {
          if (!cb.checked && cb.dataset.appOnly === '1') {
            toast(t('appOnlyDisableWarn', { tool: cb.value }));
          }
          updateApplyToolsState(key);
        });
      });
    });

    $('server-list').querySelectorAll('[data-tool-args]').forEach((ta) => {
      ta.addEventListener('input', () => {
        if (state.toolRunner && state.toolRunner.key === ta.dataset.toolArgs) {
          state.toolRunner.argsText = ta.value;
        }
      });
    });

    $('server-list').querySelectorAll('[data-probe-search]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const key = inp.dataset.probeSearch;
        state.probeFilters.set(key, inp.value);
        const q = inp.value.trim().toLowerCase();
        const grid = document.querySelector(`[data-probe-grid="${CSS.escape(key)}"]`);
        if (!grid) return;
        grid.querySelectorAll('.tool-chip').forEach((chip) => {
          const text = chip.textContent.toLowerCase();
          chip.classList.toggle('hidden', Boolean(q && !text.includes(q)));
        });
      });
    });

    $('server-list').querySelectorAll('[data-action]').forEach((el) => {
      const action = el.dataset.action;
      const key = el.dataset.key;
      if (action === 'toggle') {
        el.addEventListener('change', async () => {
          const srv = findServerByKey(key);
          if (!srv) return;
          try {
            await api('/api/server/toggle', {
              scope: srv.scope,
              workspacePath: srv.workspacePath,
              name: srv.name,
              namespacedName: srv.namespacedName || '',
              disabled: !el.checked,
            });
            toast(t(el.checked ? 'toggledOn' : 'toggledOff', { name: srv.name }), 'success');
            await refresh();
          } catch (err) {
            toast(err.message, 'error');
            await refresh();
          }
        });
        return;
      }

      el.addEventListener('click', async () => {
        const srv = findServerByKey(key);
        if (action === 'delete-ask') {
          state.confirmDeleteKey = key;
          render();
        } else if (action === 'delete-cancel') {
          state.confirmDeleteKey = '';
          render();
        } else if (action === 'delete-confirm' && srv) {
          try {
            await api('/api/server/delete', {
              scope: srv.scope,
              workspacePath: srv.workspacePath,
              name: srv.name,
            });
            state.confirmDeleteKey = '';
            toast(t('deletedToast', { name: srv.name }), 'success');
            await refresh();
          } catch (err) {
            toast(err.message, 'error');
          }
        } else if (action === 'edit' && srv) {
          openEditorModal(srv, false);
        } else if (action === 'clone' && srv) {
          openEditorModal(srv, true);
        } else if (action === 'copy' && srv) {
          const snippet = JSON.stringify({ mcpServers: { [srv.name]: srv.config } }, null, 2);
          const copied = await copyTextToClipboard(snippet);
          toast(t(copied ? 'copiedToast' : 'copyFailedToast'), copied ? 'success' : 'error');
        } else if (action === 'host-tools' && srv?.hostStatus?.ready) {
          if (state.probes.has(key)) {
            state.probes.delete(key);
            if (state.uiResourceInspector?.key === key) state.uiResourceInspector = null;
          } else {
            const hostUiResources = (srv.hostStatus.uiResourceUris || []).map((uri) => ({
              uri,
              mimeType: 'text/html;profile=mcp-app',
              isUiResource: true,
            }));
            state.probes.set(key, {
              ok: true,
              fromHost: true,
              latencyMs: 0,
              serverInfo: srv.hostStatus.serverInfo || null,
              instructions: srv.hostStatus.instructions || '',
              toolErrors: srv.hostStatus.toolErrors || [],
              uiResources: hostUiResources,
              tools: srv.hostStatus.tools || [],
              mcpAppCount: srv.mcpAppCount || 0,
            });
          }
          render();
        } else if (action === 'probe' && srv) {
          await probeSingleServer(srv);
        } else if (action === 'probe-close') {
          state.probes.delete(key);
          if (state.toolRunner?.key === key) state.toolRunner = null;
          if (state.uiResourceInspector?.key === key) state.uiResourceInspector = null;
          render();
        } else if (action === 'inspect-ui-resource' && srv) {
          const uri = el.dataset.uri || '';
          if (!uri) return;
          state.uiResourceInspector = { key, uri, loading: true, result: null };
          render();
          try {
            const res = await api('/api/host/mcp-app/resource', {
              serverName: srv.namespacedName || srv.name,
              uri,
            });
            if (state.uiResourceInspector?.key === key && state.uiResourceInspector?.uri === uri) {
              state.uiResourceInspector.result = res.resource;
            }
          } catch (err) {
            if (state.uiResourceInspector?.key === key && state.uiResourceInspector?.uri === uri) {
              state.uiResourceInspector.result = { ok: false, error: err.message };
            }
          } finally {
            if (state.uiResourceInspector?.key === key && state.uiResourceInspector?.uri === uri) {
              state.uiResourceInspector.loading = false;
            }
            render();
          }
        } else if (action === 'close-ui-inspector') {
          state.uiResourceInspector = null;
          render();
        } else if (action === 'host-refresh' && srv) {
          await triggerHostRefresh(srv.namespacedName || srv.name);
        } else if (action === 'watchdog-reset' && srv) {
          const targetName = srv.namespacedName || srv.name;
          try {
            await api('/api/watchdog/reset', { serverName: targetName });
            toast(t('watchdogResetToast', { name: srv.name }), 'success');
            await refresh();
          } catch (err) {
            toast(err.message, 'error');
          }
        } else if (action === 'open-file' && srv?.filePath) {
          await openPathInAuxPane(srv.filePath);
        } else if (action === 'refresh-auth') {
          if (window.sidecar?.auth?.requestCredentialRefresh) {
            try {
              await window.sidecar.auth.requestCredentialRefresh();
              toast(t('authRefreshTriggered'), 'success');
            } catch (err) {
              toast(err?.message || String(err), 'error');
            }
          } else {
            await triggerHostRefresh(srv?.namespacedName || srv?.name || '');
          }
        } else if (action === 'ask-agent' && srv) {
          const probeErr = state.probes.get(key);
          const warnSummary = (srv.warnings || []).map((w) => `- ${w.message}`).join('\n');
          const toolErrSummary = (srv.hostStatus?.toolErrors || []).map((e) => `- 工具错误: ${e}`).join('\n');
          const diagPrompt = [
            `请帮我排查 MCP 服务 \`${srv.name}\` (${srv.scope}${srv.filePath ? ` · ${srv.filePath}` : ''}) 的异常：`,
            srv.hostStatus && !srv.hostStatus.ready ? `- 宿主状态: ${srv.hostStatus.status}` : '',
            srv.hostStatus?.error ? `- 宿主报错: ${srv.hostStatus.error}` : '',
            toolErrSummary,
            probeErr && !probeErr.ok ? `- 探测报错: ${probeErr.error}` : '',
            warnSummary,
          ].filter(Boolean).join('\n');
          await sendDiagnosticToAgent(diagPrompt);
        } else if (action === 'open-tool-runner') {
          const toolName = el.dataset.tool || '';
          const probeEntry = state.probes.get(key);
          const toolMeta = (probeEntry?.tools || []).find((item) => item.name === toolName) || null;
          const defaultArgs = {};
          const schema = toolMeta?.inputSchema;
          if (
            schema?.properties
            && Array.isArray(schema.required)
            && schema.required.length > 0
            && !toolMeta?.hasAuxPane
            && !toolMeta?.hasGlobal
          ) {
            for (const reqKey of schema.required) {
              const prop = schema.properties[reqKey];
              if (prop?.type === 'number' || prop?.type === 'integer') defaultArgs[reqKey] = 0;
              else if (prop?.type === 'boolean') defaultArgs[reqKey] = false;
              else if (prop?.type === 'array') defaultArgs[reqKey] = [];
              else if (prop?.type === 'object') defaultArgs[reqKey] = {};
              else defaultArgs[reqKey] = '';
            }
          }
          state.toolRunner = {
            key,
            toolName,
            toolMeta,
            argsText: Object.keys(defaultArgs).length ? JSON.stringify(defaultArgs, null, 2) : '{}',
            running: false,
            result: null,
          };
          render();
        } else if (action === 'close-tool-runner') {
          state.toolRunner = null;
          render();
        } else if ((action === 'run-tool-call' || action === 'launch-host-app') && srv && state.toolRunner?.key === key) {
          let parsedArgs = {};
          try {
            parsedArgs = state.toolRunner.argsText.trim() ? JSON.parse(state.toolRunner.argsText) : {};
          } catch (err) {
            toast(t('jsonErr', { err: err.message }), 'error');
            return;
          }
          state.toolRunner.running = true;
          render();
          try {
            if (action === 'launch-host-app') {
              const res = await api('/api/host/mcp-app/launch', {
                serverName: srv.namespacedName || srv.name,
                toolName: state.toolRunner.toolMeta?.originalName || state.toolRunner.toolName,
                args: parsedArgs,
                cascadeId: window.sidecar?.conversationId || '',
              });
              state.toolRunner.result = res.call;
            } else {
              const res = await api('/api/probe/call-tool', {
                config: srv.config,
                toolName: state.toolRunner.toolMeta?.originalName || state.toolRunner.toolName,
                args: parsedArgs,
                pluginRoot: srv.pluginRoot || '',
                pluginData: srv.pluginData || '',
              });
              state.toolRunner.result = res.call;
            }
          } catch (err) {
            state.toolRunner.result = { ok: false, error: err.message };
          } finally {
            if (state.toolRunner) state.toolRunner.running = false;
            render();
          }
        } else if ((action === 'tools-all' || action === 'tools-none')) {
          const grid = document.querySelector(`[data-probe-grid="${CSS.escape(key)}"]`);
          if (!grid) return;
          const targetState = action === 'tools-all';
          grid.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
            cb.checked = targetState;
          });
          updateApplyToolsState(key);
        } else if (action === 'apply-tools' && srv) {
          const grid = document.querySelector(`[data-probe-grid="${CSS.escape(key)}"]`);
          if (!grid) return;
          const boxes = [...grid.querySelectorAll('input[type="checkbox"]')];
          const checked = boxes.filter((b) => b.checked).map((b) => b.value);
          const unchecked = boxes.filter((b) => !b.checked).map((b) => b.value);
          const nextCfg = { ...srv.config };

          if (Array.isArray(srv.config?.enabledTools)) {
            // Preserve allowlist mode when enabledTools was originally active
            nextCfg.enabledTools = checked;
            delete nextCfg.disabledTools;
          } else {
            delete nextCfg.enabledTools;
            if (unchecked.length > 0) nextCfg.disabledTools = unchecked;
            else delete nextCfg.disabledTools;
          }
          try {
            await api('/api/server/save', {
              scope: srv.scope,
              workspacePath: srv.workspacePath,
              originalScope: srv.scope,
              originalWorkspacePath: srv.workspacePath,
              originalName: srv.name,
              name: srv.name,
              config: nextCfg,
            });
            toast(t('toolsUpdatedToast', { name: srv.name }), 'success');
            await refresh();
          } catch (err) {
            toast(err.message, 'error');
          }
        } else if (action === 'bridge-sse' && srv) {
          const nextCfg = {
            command: 'npx',
            args: ['-y', 'mcp-remote', srv.endpointUrl],
            ...(srv.config?.disabled ? { disabled: true } : {}),
          };
          try {
            await api('/api/server/save', {
              scope: srv.scope,
              workspacePath: srv.workspacePath,
              originalScope: srv.scope,
              originalWorkspacePath: srv.workspacePath,
              originalName: srv.name,
              name: srv.name,
              config: nextCfg,
            });
            toast(t('bridgedToast', { name: srv.name }), 'success');
            await refresh();
          } catch (err) {
            toast(err.message, 'error');
          }
        } else if (action === 'export' && srv) {
          openExportModal(srv);
        } else if (action === 'prompt' && srv) {
          openPromptModal(srv);
        }
      });
    });
  }

  async function probeSingleServer(srv, skipRender = false) {
    const key = serverKey(srv);
    state.probing.add(key);
    if (!skipRender) render();
    try {
      const res = await api('/api/probe', {
        config: srv.config,
        pluginRoot: srv.pluginRoot || '',
        pluginData: srv.pluginData || '',
      });
      state.probes.set(key, res.probe);
    } catch (err) {
      state.probes.set(key, { ok: false, latencyMs: 0, error: err.message, tools: [] });
    } finally {
      state.probing.delete(key);
      if (!skipRender) render();
    }
  }

  async function probeAllVisible() {
    if (state.batchProbing || !state.data) return;
    const targets = filterServers(allServers()).filter((s) => !s.disabled && !s.pluginDisabled);
    if (!targets.length) {
      toast(t('batchProbeNone'));
      return;
    }
    state.batchProbing = true;
    const btn = $('btn-probe-all');
    const span = btn.querySelector('[data-i18n="probeAll"]');
    btn.disabled = true;
    let done = 0;
    const updateLabel = () => {
      if (span) span.textContent = t('probingProgress', { done, total: targets.length });
    };
    updateLabel();

    const queue = [...targets];
    const worker = async () => {
      while (queue.length) {
        const srv = queue.shift();
        await probeSingleServer(srv, true);
        done += 1;
        updateLabel();
        render();
      }
    };
    await Promise.all(Array.from({ length: Math.min(3, targets.length) }, worker));

    state.batchProbing = false;
    btn.disabled = false;
    if (span) span.textContent = t('probeAll');
    toast(t('batchProbeDone', { n: targets.length }), 'success');
  }

  // ---------- KV Rows (Env / Headers) ----------
  function addKvRow(containerId, k = '', v = '', isSecret = false) {
    const row = document.createElement('div');
    row.className = 'kv-row';
    row.innerHTML = `
      <input type="text" class="kv-k" placeholder="KEY" value="${esc(k)}">
      <input type="${isSecret ? 'password' : 'text'}" class="kv-v" placeholder="VALUE" value="${esc(v)}">
      <button type="button" class="icon-btn sm kv-eye" aria-label="Toggle visibility">${isSecret ? SVG_EYE : SVG_EYE_OFF}</button>
      <button type="button" class="icon-btn sm kv-del" aria-label="Remove">${SVG_CLOSE}</button>
    `;
    const valInput = row.querySelector('.kv-v');
    const eyeBtn = row.querySelector('.kv-eye');
    eyeBtn.addEventListener('click', () => {
      const nextSecret = valInput.type !== 'password';
      valInput.type = nextSecret ? 'password' : 'text';
      eyeBtn.innerHTML = nextSecret ? SVG_EYE : SVG_EYE_OFF;
    });
    row.querySelector('.kv-del').addEventListener('click', () => row.remove());
    $(containerId).appendChild(row);
  }

  function readKvRows(containerId) {
    const obj = {};
    $(containerId).querySelectorAll('.kv-row').forEach((row) => {
      const k = row.querySelector('.kv-k').value.trim();
      const v = row.querySelector('.kv-v').value;
      if (k) obj[k] = v;
    });
    return obj;
  }

  // ---------- Editor Modal ----------
  function populateWorkspaceSelect(selectEl, currentPath) {
    const wsList = state.data?.workspaces || [];
    selectEl.innerHTML = wsList.length
      ? wsList.map((w) => `<option value="${esc(w.path)}"${w.path === currentPath ? ' selected' : ''}>${esc(w.name)} (${esc(w.path)})</option>`).join('')
      : `<option value="">${esc(t('wsSelectPrompt'))}</option>`;
  }

  function setEditorTransport(tr) {
    state.editor.transport = tr;
    document.querySelectorAll('.seg-btn[data-transport]').forEach((b) => {
      b.classList.toggle('active', b.dataset.transport === tr);
    });
    $('pane-stdio').classList.toggle('hidden', tr !== 'stdio');
    $('pane-http').classList.toggle('hidden', tr !== 'http');
  }

  function setEditorMode(mode) {
    if (mode === 'json' && state.editor.mode === 'form') {
      const cfg = buildConfigFromForm();
      $('ed-raw-json').value = JSON.stringify(cfg, null, 2);
    } else if (mode === 'form' && state.editor.mode === 'json') {
      try {
        const parsed = JSON.parse($('ed-raw-json').value);
        fillFormFromConfig(parsed);
      } catch (err) {
        toast(t('jsonBackErr', { err: err.message }), 'error');
        return;
      }
    }
    state.editor.mode = mode;
    document.querySelectorAll('.mode-btn[data-mode]').forEach((b) => {
      b.classList.toggle('active', b.dataset.mode === mode);
    });
    $('editor-form-pane').classList.toggle('hidden', mode !== 'form');
    $('editor-json-pane').classList.toggle('hidden', mode !== 'json');
  }

  function fillFormFromConfig(cfg) {
    const c = cfg && typeof cfg === 'object' ? cfg : {};
    state.editor.extraConfig = { ...c };
    const isHttp = Boolean(!c.command && (c.url || c.serverUrl));
    setEditorTransport(isHttp ? 'http' : 'stdio');

    $('ed-command').value = c.command || '';
    $('ed-cwd').value = c.cwd || '';
    $('ed-args').value = Array.isArray(c.args) ? c.args.join('\n') : '';
    $('ed-env-rows').innerHTML = '';
    if (c.env && typeof c.env === 'object') {
      for (const [k, v] of Object.entries(c.env)) {
        addKvRow('ed-env-rows', k, String(v ?? ''), /token|key|secret|pass/i.test(k));
      }
    }

    $('ed-url').value = c.url || c.serverUrl || '';
    $('ed-header-rows').innerHTML = '';
    if (c.headers && typeof c.headers === 'object') {
      for (const [k, v] of Object.entries(c.headers)) {
        addKvRow('ed-header-rows', k, String(v ?? ''), /auth|token|key|secret/i.test(k));
      }
    }
    $('ed-auth-type').value = c.authProviderType || '';
    $('ed-oauth-id').value = c.oauth?.clientId || '';
    $('ed-oauth-secret').value = c.oauth?.clientSecret || '';

    $('ed-enabled').checked = !c.disabled;
    $('ed-enabled-label').textContent = !c.disabled ? t('saveEnableNow') : t('saveDisableNow');
    if ($('ed-timeout-seconds')) {
      $('ed-timeout-seconds').value = typeof c.timeoutSeconds === 'number' && Number.isInteger(c.timeoutSeconds)
        ? String(c.timeoutSeconds)
        : '';
    }

    if (Array.isArray(c.enabledTools)) {
      $('ed-tool-mode').value = 'allow';
      $('ed-tools-wrap').classList.remove('hidden');
      $('ed-tools-list').value = c.enabledTools.join('\n');
    } else if (Array.isArray(c.disabledTools)) {
      $('ed-tool-mode').value = 'deny';
      $('ed-tools-wrap').classList.remove('hidden');
      $('ed-tools-list').value = c.disabledTools.join('\n');
    } else {
      $('ed-tool-mode').value = 'all';
      $('ed-tools-wrap').classList.add('hidden');
      $('ed-tools-list').value = '';
    }
  }

  function buildConfigFromForm() {
    const cfg = { ...(state.editor.extraConfig || {}) };
    delete cfg.command;
    delete cfg.args;
    delete cfg.cwd;
    delete cfg.env;
    delete cfg.url;
    delete cfg.serverUrl;
    delete cfg.headers;
    delete cfg.authProviderType;
    delete cfg.oauth;
    delete cfg.enabledTools;
    delete cfg.disabledTools;
    delete cfg.timeoutSeconds;
    delete cfg.disabled;

    if (state.editor.transport === 'stdio') {
      const cmd = $('ed-command').value.trim();
      if (cmd) cfg.command = cmd;
      const args = $('ed-args').value.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      if (args.length) cfg.args = args;
      const cwd = $('ed-cwd').value.trim();
      if (cwd) cfg.cwd = cwd;
      const env = readKvRows('ed-env-rows');
      if (Object.keys(env).length) cfg.env = env;
    } else {
      const url = $('ed-url').value.trim();
      if (url) cfg.url = url;
      const headers = readKvRows('ed-header-rows');
      if (Object.keys(headers).length) cfg.headers = headers;
      const auth = $('ed-auth-type').value;
      if (auth) cfg.authProviderType = auth;
      const oauthId = $('ed-oauth-id').value.trim();
      const oauthSecret = $('ed-oauth-secret').value.trim();
      if (oauthId || oauthSecret) {
        cfg.oauth = { ...(state.editor.extraConfig?.oauth || {}) };
        if (oauthId) cfg.oauth.clientId = oauthId;
        else delete cfg.oauth.clientId;
        if (oauthSecret) cfg.oauth.clientSecret = oauthSecret;
        else delete cfg.oauth.clientSecret;
      }
    }

    const toolMode = $('ed-tool-mode').value;
    const tools = $('ed-tools-list').value.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);
    if (toolMode === 'allow' && tools.length) cfg.enabledTools = tools;
    if (toolMode === 'deny' && tools.length) cfg.disabledTools = tools;

    const rawTimeout = $('ed-timeout-seconds')?.value?.trim() || '';
    if (rawTimeout !== '') {
      const parsedTimeout = Number.parseInt(rawTimeout, 10);
      if (Number.isInteger(parsedTimeout)) cfg.timeoutSeconds = parsedTimeout;
    }

    if (!$('ed-enabled').checked) cfg.disabled = true;
    return cfg;
  }

  function syncEditorScopeUi() {
    const isWs = $('ed-scope').value === 'workspace';
    $('ed-ws-wrap').classList.toggle('hidden', !isWs);
    $('ed-ws-trust-hint')?.classList.toggle('hidden', !isWs);
  }

  function openEditorModal(srv = null, isClone = false) {
    const isEdit = Boolean(srv && !isClone);
    state.editor.isEdit = isEdit;
    state.editor.originalScope = srv?.scope || (state.scope === 'workspace' ? 'workspace' : 'global');
    state.editor.originalWorkspace = srv?.workspacePath || state.selectedWorkspace || '';
    state.editor.originalName = isEdit ? (srv?.name || '') : '';
    state.editor.mode = 'form';

    $('editor-title').textContent = isEdit
      ? t('editorEditTitle', { name: srv.name })
      : (isClone && srv ? t('editorCloneTitle', { name: srv.name }) : t('editorAddTitle'));
    $('template-strip').classList.toggle('hidden', isEdit);
    $('editor-probe-box').classList.add('hidden');
    $('editor-probe-box').innerHTML = '';
    $('ed-cmd-quick').value = '';

    populateWorkspaceSelect($('ed-workspace'), state.editor.originalWorkspace);
    $('ed-scope').value = state.editor.originalScope;
    // Allow moving across scopes while editing
    $('ed-scope').disabled = false;
    $('ed-workspace').disabled = false;
    syncEditorScopeUi();

    $('ed-name').value = isClone && srv ? `${srv.name}-copy` : (srv?.name || '');
    fillFormFromConfig(srv?.config || {});
    setEditorMode('form');
    $('modal-editor').classList.remove('hidden');
    $('ed-name').focus();
  }

  async function loadBackupsIntoSelect() {
    const sel = $('raw-backup-select');
    const restoreBtn = $('btn-raw-restore');
    try {
      const res = await api('/api/backups');
      const list = res.backups || [];
      if (!list.length) {
        sel.innerHTML = `<option value="">${esc(t('noBackupsOpt'))}</option>`;
        restoreBtn.disabled = true;
      } else {
        sel.innerHTML = list.map((b) => {
          const ts = new Date(b.createdAt).toLocaleString();
          return `<option value="${esc(b.id)}">${esc(ts)} · ${esc(b.label)} (${b.sizeBytes}B)</option>`;
        }).join('');
        restoreBtn.disabled = false;
      }
    } catch {
      sel.innerHTML = `<option value="">${esc(t('noBackupsOpt'))}</option>`;
      restoreBtn.disabled = true;
    }
  }

  async function openRawModal(scope = 'global', wsPath = '') {
    const targetScope = scope === 'workspace' ? 'workspace' : 'global';
    populateWorkspaceSelect($('raw-workspace'), wsPath || state.selectedWorkspace);
    $('raw-scope').value = targetScope;
    syncRawContent();
    $('modal-raw').classList.remove('hidden');
    await loadBackupsIntoSelect();
  }

  function syncRawContent() {
    const scope = $('raw-scope').value;
    const isWs = scope === 'workspace';
    $('raw-ws-wrap').classList.toggle('hidden', !isWs);
    if (!isWs) {
      $('raw-filepath').textContent = state.data?.global?.filePath || '~/.gemini/config/mcp_config.json';
      $('raw-text').value = state.data?.global?.raw || '{\n  "mcpServers": {}\n}\n';
    } else {
      const wsPath = $('raw-workspace').value;
      const ws = (state.data?.workspaces || []).find((w) => w.path === wsPath);
      $('raw-filepath').textContent = ws?.filePath || '';
      $('raw-text').value = ws?.raw || '{\n  "mcpServers": {}\n}\n';
    }
  }

  function openExportModal(srv) {
    state.exportTarget = srv;
    const slug = srv.name.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '') || 'custom-mcp';
    $('exp-slug').value = slug.endsWith('-mcp') ? slug : `${slug}-mcp`;
    $('exp-display').value = `${srv.name} MCP`;
    $('exp-desc').value = `Standalone Antigravity plugin bundling the ${srv.name} MCP server.`;
    $('modal-export').classList.remove('hidden');
  }

  function syncPromptEnabledLabel() {
    $('pr-enabled-label').textContent = $('pr-enabled').checked ? t('promptEnabledText') : t('promptDisabledText');
  }

  function syncPromptModeHint() {
    const mode = $('pr-mode').value;
    const key = mode === 'strict'
      ? 'promptHintStrict'
      : (mode === 'session_start' ? 'promptHintSessionStart' : 'promptHintOnDemand');
    $('pr-mode-hint').textContent = t(key);
  }

  function syncPromptCharCount() {
    $('pr-char-count').textContent = `${$('pr-text').value.length} / 16000`;
  }

  function openPromptModal(srv) {
    state.promptTarget = srv;
    const pc = srv.promptConfig || null;
    $('prompt-modal-title').textContent = t('promptModalTitle', { name: srv.name });
    $('pr-enabled').checked = pc ? pc.enabled !== false : true;
    $('pr-mode').value = pc?.mode || 'on_demand';
    $('pr-keywords').value = Array.isArray(pc?.keywords) ? pc.keywords.join(', ') : '';
    $('pr-text').value = pc?.prompt || '';
    $('pr-storage-path').textContent = state.data?.paths?.promptsFile
      ? t('promptStorageLabel', { path: state.data.paths.promptsFile })
      : '';
    const hostInstrBox = $('pr-host-instructions');
    const hostInstrText = $('pr-host-instructions-text');
    const nativeInstr = srv.hostStatus?.instructions || '';
    if (hostInstrBox && hostInstrText) {
      hostInstrBox.classList.toggle('hidden', !nativeInstr);
      hostInstrBox.open = false;
      hostInstrText.textContent = nativeInstr;
    }
    $('btn-prompt-delete').classList.toggle('hidden', !pc?.prompt);
    syncPromptEnabledLabel();
    syncPromptModeHint();
    syncPromptCharCount();
    $('modal-prompt').classList.remove('hidden');
    $('pr-text').focus();
  }

  async function savePromptModal() {
    if (!state.promptTarget) return;
    const serverName = state.promptTarget.name;
    try {
      const res = await api('/api/prompt/save', {
        serverName,
        enabled: $('pr-enabled').checked,
        mode: $('pr-mode').value,
        keywords: $('pr-keywords').value,
        prompt: $('pr-text').value,
      });
      $('modal-prompt').classList.add('hidden');
      toast(t(res.deleted ? 'promptClearedToast' : 'promptSavedToast', { name: serverName }), 'success');
      await refresh();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  async function deletePromptModal() {
    if (!state.promptTarget) return;
    const serverName = state.promptTarget.name;
    try {
      await api('/api/prompt/delete', { serverName });
      $('modal-prompt').classList.add('hidden');
      toast(t('promptDeletedToast', { name: serverName }), 'success');
      await refresh();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  async function saveEditorModal() {
    const scope = $('ed-scope').value;
    const workspacePath = scope === 'workspace' ? $('ed-workspace').value : undefined;
    const name = $('ed-name').value.trim();
    let cfg;
    try {
      cfg = state.editor.mode === 'json' ? JSON.parse($('ed-raw-json').value) : buildConfigFromForm();
    } catch (err) {
      toast(t('jsonErr', { err: err.message }), 'error');
      return;
    }
    try {
      await api('/api/server/save', {
        scope,
        workspacePath,
        originalScope: state.editor.isEdit ? state.editor.originalScope : undefined,
        originalWorkspacePath: state.editor.isEdit ? state.editor.originalWorkspace : undefined,
        originalName: state.editor.isEdit ? state.editor.originalName : undefined,
        name,
        config: cfg,
      });
      $('modal-editor').classList.add('hidden');
      toast(t('savedToast', { name }), 'success');
      await refresh();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  async function saveRawModal() {
    const scope = $('raw-scope').value;
    const workspacePath = scope === 'workspace' ? $('raw-workspace').value : undefined;
    try {
      await api('/api/raw/save', {
        scope,
        workspacePath,
        rawJson: $('raw-text').value,
      });
      $('modal-raw').classList.add('hidden');
      toast(t('rawSavedToast'), 'success');
      await refresh();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  // ---------- Global Event Bindings ----------
  $('btn-lang').addEventListener('click', () => {
    lang = lang === 'zh' ? 'en' : 'zh';
    localStorage.setItem('mcp_mgr_lang', lang);
    render();
  });
  $('btn-refresh').addEventListener('click', refresh);
  $('btn-host-refresh')?.addEventListener('click', () => triggerHostRefresh(''));
  $('btn-open-config-pane')?.addEventListener('click', () => {
    const activeWs = state.scope === 'workspace' && state.selectedWorkspace
      ? (state.data?.workspaces || []).find((w) => w.path === state.selectedWorkspace)
      : null;
    const targetFile = activeWs?.filePath || state.data?.global?.filePath || '';
    if (targetFile) openPathInAuxPane(targetFile);
  });
  $('btn-probe-all').addEventListener('click', probeAllVisible);
  $('btn-add').addEventListener('click', () => openEditorModal());
  $('btn-import').addEventListener('click', () => {
    populateWorkspaceSelect($('imp-workspace'), state.selectedWorkspace);
    $('imp-scope').value = state.scope === 'workspace' ? 'workspace' : 'global';
    $('imp-ws-wrap').classList.toggle('hidden', $('imp-scope').value !== 'workspace');
    $('imp-text').value = '';
    $('modal-import').classList.remove('hidden');
  });
  $('btn-raw').addEventListener('click', () => openRawModal(state.scope === 'workspace' ? 'workspace' : 'global', state.selectedWorkspace));

  document.querySelectorAll('.scope-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.scope = btn.dataset.scope;
      render();
    });
  });

  $('search-input').addEventListener('input', (e) => {
    state.search = e.target.value;
    render();
  });
  $('status-filter').addEventListener('change', (e) => {
    state.statusFilter = e.target.value;
    render();
  });

  $('workspace-select').addEventListener('change', (e) => {
    state.selectedWorkspace = e.target.value;
    render();
  });

  $('btn-ws-add').addEventListener('click', async () => {
    const p = $('ws-path-input').value.trim();
    if (!p) return;
    try {
      await api('/api/workspaces/add', { path: p });
      $('ws-path-input').value = '';
      toast(t('wsAddedToast'), 'success');
      await refresh();
    } catch (err) {
      toast(err.message, 'error');
    }
  });

  $('btn-ws-remove').addEventListener('click', async () => {
    if (!state.selectedWorkspace) return;
    try {
      await api('/api/workspaces/remove', { path: state.selectedWorkspace });
      state.selectedWorkspace = '';
      toast(t('wsRemovedToast'), 'success');
      await refresh();
    } catch (err) {
      toast(err.message, 'error');
    }
  });

  // Modal close buttons & backdrop/keyboard shortcuts
  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => $(btn.dataset.close).classList.add('hidden'));
  });
  document.querySelectorAll('.modal-backdrop').forEach((bg) => {
    bg.addEventListener('click', (e) => {
      if (e.target === bg) bg.classList.add('hidden');
    });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-backdrop').forEach((m) => m.classList.add('hidden'));
      return;
    }
    const isMetaS = (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's';
    if (isMetaS) {
      if (!$('modal-editor').classList.contains('hidden')) {
        e.preventDefault();
        saveEditorModal();
        return;
      }
      if (!$('modal-raw').classList.contains('hidden')) {
        e.preventDefault();
        saveRawModal();
        return;
      }
      if (!$('modal-prompt').classList.contains('hidden')) {
        e.preventDefault();
        savePromptModal();
        return;
      }
    }
    const anyModalOpen = [...document.querySelectorAll('.modal-backdrop')].some((m) => !m.classList.contains('hidden'));
    if (anyModalOpen) return;
    const tag = (document.activeElement?.tagName || '').toLowerCase();
    const inField = tag === 'input' || tag === 'textarea' || tag === 'select';
    if ((e.key === '/' && !inField) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) {
      e.preventDefault();
      $('search-input').focus();
    }
  });

  // Editor modal internal events
  $('ed-scope').addEventListener('change', syncEditorScopeUi);
  document.querySelectorAll('.mode-btn[data-mode]').forEach((b) => {
    b.addEventListener('click', () => setEditorMode(b.dataset.mode));
  });
  document.querySelectorAll('.seg-btn[data-transport]').forEach((b) => {
    b.addEventListener('click', () => setEditorTransport(b.dataset.transport));
  });
  $('btn-add-env').addEventListener('click', () => addKvRow('ed-env-rows'));
  $('btn-add-header').addEventListener('click', () => addKvRow('ed-header-rows'));
  $('ed-tool-mode').addEventListener('change', () => {
    $('ed-tools-wrap').classList.toggle('hidden', $('ed-tool-mode').value === 'all');
  });
  $('ed-enabled').addEventListener('change', () => {
    $('ed-enabled-label').textContent = $('ed-enabled').checked ? t('saveEnableNow') : t('saveDisableNow');
  });

  $('btn-split-cmd').addEventListener('click', () => {
    const parts = splitShellArgs($('ed-cmd-quick').value.trim());
    if (!parts.length) return;
    $('ed-command').value = parts[0];
    $('ed-args').value = parts.slice(1).join('\n');
    toast(t('splitCmdToast'), 'success');
  });

  document.querySelectorAll('.tpl-chip[data-tpl]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const tpl = TEMPLATES[chip.dataset.tpl];
      if (!tpl) return;
      if (!$('ed-name').value.trim()) $('ed-name').value = tpl.name;
      fillFormFromConfig(tpl.config);
      if (state.editor.mode === 'json') $('ed-raw-json').value = JSON.stringify(tpl.config, null, 2);
    });
  });

  $('btn-editor-probe').addEventListener('click', async () => {
    let cfg;
    try {
      cfg = state.editor.mode === 'json' ? JSON.parse($('ed-raw-json').value) : buildConfigFromForm();
    } catch (err) {
      toast(t('jsonErr', { err: err.message }), 'error');
      return;
    }
    const box = $('editor-probe-box');
    box.classList.remove('hidden');
    box.innerHTML = `<div class="field-hint">${esc(t('probingNotice'))}</div>`;
    try {
      const res = await api('/api/probe', { config: cfg });
      const p = res.probe;
      if (!p.ok) {
        box.innerHTML = `<div style="color:var(--danger);font-size:12px"><strong>${esc(t('probeFailed', { ms: p.latencyMs }))}:</strong> ${esc(p.error)}</div>`;
        return;
      }
      const tools = p.tools || [];
      box.innerHTML = `
        <div class="probe-head">
          <span><strong style="color:var(--success)">${esc(t('probeSuccess'))}</strong> (${p.latencyMs}ms) · ${esc(t('discoveredTools', { n: tools.length }))}</span>
        </div>
        <div style="font-size:11px;color:var(--fg-muted);word-break:break-all">
          ${tools.length ? tools.map((item) => `<code>${esc(item.name)}</code>`).join(' ') : esc(t('noToolsReturned'))}
        </div>
      `;
    } catch (err) {
      box.innerHTML = `<div style="color:var(--danger);font-size:12px">${esc(err.message)}</div>`;
    }
  });

  $('btn-editor-save').addEventListener('click', saveEditorModal);

  // Import modal
  $('imp-scope').addEventListener('change', () => {
    $('imp-ws-wrap').classList.toggle('hidden', $('imp-scope').value !== 'workspace');
  });
  $('btn-import-run').addEventListener('click', async () => {
    const scope = $('imp-scope').value;
    const workspacePath = scope === 'workspace' ? $('imp-workspace').value : undefined;
    try {
      const res = await api('/api/import', {
        scope,
        workspacePath,
        snippet: $('imp-text').value,
        overwrite: $('imp-overwrite').checked,
      });
      $('modal-import').classList.add('hidden');
      toast(t('importDoneToast', { imported: res.imported.length, skipped: res.skipped.length }), 'success');
      await refresh();
    } catch (err) {
      toast(err.message, 'error');
    }
  });

  // Raw modal
  $('raw-scope').addEventListener('change', syncRawContent);
  $('raw-workspace').addEventListener('change', syncRawContent);
  $('btn-raw-format').addEventListener('click', () => {
    try {
      const obj = JSON.parse($('raw-text').value);
      $('raw-text').value = JSON.stringify(obj, null, 2) + '\n';
    } catch (err) {
      toast(t('jsonErr', { err: err.message }), 'error');
    }
  });
  $('btn-raw-restore').addEventListener('click', async () => {
    const id = $('raw-backup-select').value;
    if (!id) return;
    const scope = $('raw-scope').value;
    const workspacePath = scope === 'workspace' ? $('raw-workspace').value : undefined;
    try {
      await api('/api/backups/restore', { id, scope, workspacePath });
      toast(t('backupRestoredToast'), 'success');
      await refresh();
      syncRawContent();
      await loadBackupsIntoSelect();
    } catch (err) {
      toast(err.message, 'error');
    }
  });
  $('btn-raw-save').addEventListener('click', saveRawModal);

  // Export plugin modal
  $('btn-export-run').addEventListener('click', async () => {
    if (!state.exportTarget) return;
    try {
      const res = await api('/api/export-plugin', {
        serverName: state.exportTarget.name,
        config: state.exportTarget.config,
        pluginSlug: $('exp-slug').value,
        displayName: $('exp-display').value,
        description: $('exp-desc').value,
        includePromptRule: $('exp-include-prompt') ? $('exp-include-prompt').checked : true,
      });
      $('modal-export').classList.add('hidden');
      toast(t('exportDoneToast', { slug: res.pluginSlug }), 'success');
      await refresh();
    } catch (err) {
      toast(err.message, 'error');
    }
  });

  // Per-MCP Prompt modal
  $('pr-enabled').addEventListener('change', syncPromptEnabledLabel);
  $('pr-mode').addEventListener('change', syncPromptModeHint);
  $('pr-text').addEventListener('input', syncPromptCharCount);
  $('btn-prompt-save').addEventListener('click', savePromptModal);
  $('btn-prompt-delete').addEventListener('click', deletePromptModal);

  $('chk-watchdog-enabled')?.addEventListener('change', async (ev) => {
    const enabled = Boolean(ev.target.checked);
    try {
      const res = await api('/api/watchdog/config', { enabled });
      if (state.data) state.data.watchdog = res.watchdog;
      syncWatchdogUiPoll();
      toast(t(enabled ? 'watchdogOnToast' : 'watchdogOffToast'), 'success');
      render();
    } catch (err) {
      ev.target.checked = !enabled;
      toast(err.message, 'error');
    }
  });

  $('chk-show-in-sidebar')?.addEventListener('change', async (ev) => {
    const enabled = Boolean(ev.target.checked);
    try {
      const res = await api('/api/sidebar-setting', { showInLeftSidebar: enabled });
      if (state.data) state.data.sidebarSetting = res;
      try {
        window.parent?.postMessage?.({ type: 'ag-plugins-sidebar-changed', pluginId: 'mcp-manager', showInLeftSidebar: enabled }, '*');
      } catch { /* ignore */ }
      toast(t(enabled ? 'sidebarToggleOnToast' : 'sidebarToggleOffToast'), 'success');
    } catch (err) {
      ev.target.checked = !enabled;
      toast(err.message, 'error');
    }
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
