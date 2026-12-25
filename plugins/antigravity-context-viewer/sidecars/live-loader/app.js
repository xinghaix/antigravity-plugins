(() => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  const STR = {
    zh: {
      autoPick: '自动探测当前会话…',
      outOfFocus: '正在查看历史会话，已严格隔离当前焦点数据',
      followFocus: '返回跟随焦点',
      tabOverview: '总览',
      tabContext: '上下文',
      tabQuota: '额度',
      tabUsage: '用量',
      tabSettings: '设置',
      modeAuxPill: 'Aux 原生直连 (免 CDP)',
      modeCdpPill: 'CDP 已连接',
      modeWaitPill: '等待 Antigravity',
      compatDescNoCdp: 'Antigravity 2.33+ 默认关闭 DevToolsActivePort；本工作台已直连宿主 Language Server 与 live-host，无需 CDP 即可使用全量上下文、配额、用量与模型解锁能力。',
      compatSummary: '启用桌面端顶栏悬浮条 (CDP)',
      compatOptLaunch: '方案 1 (免改盘推荐): 带调试端口启动 Antigravity',
      compatOptInstall: '方案 2 (写入 app.asar): 持久化安装，无需调试端口',
      hotInjectBtn: '立即热注入',
      hotInjected: '已触发顶栏热注入',
      copied: '已复制命令到剪贴板',
      copyFail: '复制失败，请手动选中复制',
      copyBtn: '复制命令',
      embedLoading: '正在加载完整工作台…',
      embedLoadFail: '工作台脚本加载失败，请点击右上角刷新重试。',
      secAppearance: '外观与工作台',
      secBars: '常驻状态条定制',
      secSafety: '风控与增强策略',
      secDiag: '运行环境诊断',
      optPalette: '界面配色风格',
      optPaletteDesc: '默认贴合 Antigravity 原生中性灰，可切换钴蓝主题',
      palNative: '原生中性',
      palCobalt: '钴蓝仪盘',
      optTheme: '深浅外观',
      themeAuto: '跟随宿主',
      themeDark: '深色',
      themeLight: '浅色',
      optLang: '界面语言',
      optAutoSync: '每 25 秒自动同步会话与连接状态',
      optTopbarBar: '显示顶栏状态条',
      optLeftSidebar: '在左侧侧边栏显示快捷入口',
      optProgressSemantics: '进度条显示语义',
      optProgressSemanticsUsed: '已使用',
      optProgressSemanticsRemaining: '剩余',
      optComposerBar: '显示输入栏上下文与配额状态条',
      optComposerBarPos: '输入栏状态条位置',
      optComposerBarPosInline: '工具栏内',
      optComposerBarPosBelow: '输入框下方',
      optComposerBarFontSize: '输入栏字体大小',
      optTurnFooter: '在每条回复尾部显示统计微信息',
      optAutoQuotaRefresh: '自动定时刷新配额 (默认关闭，防高频风控)',
      optAutoQuotaInterval: '自动刷新间隔',
      optDirectGoogleApi: '允许直接请求 Google 接口 (默认关闭)',
      optTopbarBlocks: '顶栏区块显示与排序 (实时联动)',
      optComposerBlocks: '输入栏区块显示、粒度与排序 (实时联动)',
      optResetBlocks: '恢复默认',
      optAllHidden: '已隐藏全部区块',
      optNextPrompt: '启用下一句预测建议 (默认关闭)',
      optContextUnlock: '上下文窗口解锁 (Gate 3A/3B)',
      optContextUnlockDesc: '解除默认 256K 钳位，按统一或单模型配置上下文长度预算',
      openContextUnlockBtn: '配置预算与解锁',
      optAccountsSwitch: '多账号切换与自动切号',
      optAccountsSwitchDesc: '导入客户端凭据、切换账号或编辑阈值自动切号规则',
      openAccountsSwitchBtn: '打开账号切换',
      originLabel: 'Language Server Origin',
      cdpLabel: 'CDP 调试端口',
      topbarLabel: '顶栏注入状态',
      unlockLabel: '上下文解锁 (Gate 3A/3B)',
      autostartLabel: '开机自启守护',
      capsLabel: '全功能桥接路由',
      sidecarLabel: 'Sidecar 插件脚本',
      versionLabel: '当前版本',
      saveOk: '设置已保存',
      logTitle: 'Sidecar 最近日志'
    },
    'zh-TW': {
      autoPick: '自動偵測目前會話…',
      outOfFocus: '正在檢視歷史會話，已嚴格隔離目前焦點資料',
      followFocus: '返回跟隨焦點',
      tabOverview: '總覽',
      tabContext: '上下文',
      tabQuota: '額度',
      tabUsage: '用量',
      tabSettings: '設定',
      modeAuxPill: 'Aux 原生直連 (免 CDP)',
      modeCdpPill: 'CDP 已連線',
      modeWaitPill: '等待 Antigravity',
      compatDescNoCdp: 'Antigravity 2.33+ 預設關閉 DevToolsActivePort；本工作台已直連宿主 Language Server 與 live-host，無需 CDP 即可使用完整能力。',
      compatSummary: '啟用桌面端頂欄懸浮列 (CDP)',
      compatOptLaunch: '方案 1 (免改寫磁碟推薦): 帶除錯連接埠啟動 Antigravity',
      compatOptInstall: '方案 2 (寫入 app.asar): 持久化安裝，無需除錯連接埠',
      hotInjectBtn: '立即熱注入',
      hotInjected: '已觸發頂欄熱注入',
      copied: '已複製命令到剪貼簿',
      copyFail: '複製失敗，請手動選取複製',
      copyBtn: '複製命令',
      embedLoading: '正在載入完整工作台…',
      embedLoadFail: '工作台腳本載入失敗，請點擊右上角重新整理重試。',
      secAppearance: '外觀與工作台',
      secBars: '常駐狀態列自訂',
      secSafety: '風控與增強策略',
      secDiag: '執行環境診斷',
      optPalette: '介面配色風格',
      optPaletteDesc: '預設貼合 Antigravity 原生中性灰，可切換鈷藍主題',
      palNative: '原生中性',
      palCobalt: '鈷藍儀表',
      optTheme: '深淺外觀',
      themeAuto: '跟隨宿主',
      themeDark: '深色',
      themeLight: '淺色',
      optLang: '介面語言',
      optAutoSync: '每 25 秒自動同步會話與連線狀態',
      optTopbarBar: '顯示頂欄狀態列',
      optLeftSidebar: '在左側側邊欄顯示快捷入口',
      optProgressSemantics: '進度列顯示語義',
      optProgressSemanticsUsed: '已使用',
      optProgressSemanticsRemaining: '剩餘',
      optComposerBar: '顯示輸入列上下文與配額狀態列',
      optComposerBarPos: '輸入列狀態列位置',
      optComposerBarPosInline: '工具列內',
      optComposerBarPosBelow: '輸入框下方',
      optComposerBarFontSize: '輸入列字體大小',
      optTurnFooter: '在每則回覆尾部顯示統計微資訊',
      optAutoQuotaRefresh: '自動定時重新整理配額 (預設關閉，防高頻風控)',
      optAutoQuotaInterval: '自動重新整理間隔',
      optDirectGoogleApi: '允許直接請求 Google 介面 (預設關閉)',
      optTopbarBlocks: '頂欄區塊顯示與排序 (即時連動)',
      optComposerBlocks: '輸入列區塊顯示、粒度與排序 (即時連動)',
      optResetBlocks: '恢復預設',
      optAllHidden: '已隱藏全部區塊',
      optNextPrompt: '啟用下一句預測建議 (預設關閉)',
      optContextUnlock: '上下文視窗解鎖 (Gate 3A/3B)',
      optContextUnlockDesc: '解除預設 256K 鉗位，依統一或單模型設定上下文長度預算',
      openContextUnlockBtn: '設定預算與解鎖',
      optAccountsSwitch: '多帳號切換與自動切號',
      optAccountsSwitchDesc: '匯入用戶端憑證、切換帳號或編輯閾值自動切號規則',
      openAccountsSwitchBtn: '開啟帳號切換',
      originLabel: 'Language Server Origin',
      cdpLabel: 'CDP 除錯連接埠',
      topbarLabel: '頂欄注入狀態',
      unlockLabel: '上下文解鎖 (Gate 3A/3B)',
      autostartLabel: '開機自啟守護',
      capsLabel: '全功能橋接路由',
      sidecarLabel: 'Sidecar 外掛腳本',
      versionLabel: '目前版本',
      saveOk: '設定已儲存',
      logTitle: 'Sidecar 最近日誌'
    },
    en: {
      autoPick: 'Auto-detect active session…',
      outOfFocus: 'Viewing historical session, isolated from active focus',
      followFocus: 'Follow focus',
      tabOverview: 'Overview',
      tabContext: 'Context',
      tabQuota: 'Quota',
      tabUsage: 'Usage',
      tabSettings: 'Settings',
      modeAuxPill: 'Aux Native (No CDP)',
      modeCdpPill: 'CDP Connected',
      modeWaitPill: 'Waiting for Host',
      compatDescNoCdp: 'Antigravity 2.33+ disables DevToolsActivePort by default. This Aux workbench connects directly to the host Language Server and live-host backend without needing CDP.',
      compatSummary: 'Enable desktop topbar strip (CDP)',
      compatOptLaunch: 'Option 1 (No ASAR patch): Launch with CDP debug port',
      compatOptInstall: 'Option 2 (Patch app.asar): Persistent install without CDP',
      hotInjectBtn: 'Hot-inject now',
      hotInjected: 'Triggered topbar hot-injection',
      copied: 'Copied command to clipboard',
      copyFail: 'Copy failed; please copy manually',
      copyBtn: 'Copy cmd',
      embedLoading: 'Loading Context Viewer workbench…',
      embedLoadFail: 'Failed to load workbench bundle. Click Refresh to retry.',
      secAppearance: 'Appearance and shell',
      secBars: 'Ambient status bars',
      secSafety: 'Quota safety and enhancements',
      secDiag: 'Runtime diagnostics',
      optPalette: 'Color palette',
      optPaletteDesc: 'Matches Antigravity neutral charcoal/paper by default, with Cobalt optional',
      palNative: 'Native neutral',
      palCobalt: 'Cobalt',
      optTheme: 'Appearance',
      themeAuto: 'System',
      themeDark: 'Dark',
      themeLight: 'Light',
      optLang: 'Language',
      optAutoSync: 'Auto-sync session status every 25s',
      optTopbarBar: 'Show topbar status strip',
      optLeftSidebar: 'Show shortcut in left sidebar',
      optProgressSemantics: 'Progress bar display mode',
      optProgressSemanticsUsed: 'Used',
      optProgressSemanticsRemaining: 'Remaining',
      optComposerBar: 'Show composer context and quota strip',
      optComposerBarPos: 'Composer bar position',
      optComposerBarPosInline: 'Inside toolbar',
      optComposerBarPosBelow: 'Below composer',
      optComposerBarFontSize: 'Composer bar font size',
      optTurnFooter: 'Show mini stats footer on assistant replies',
      optAutoQuotaRefresh: 'Auto-refresh quota on timer (off by default)',
      optAutoQuotaInterval: 'Auto-refresh interval',
      optDirectGoogleApi: 'Allow direct Google API requests (off by default)',
      optTopbarBlocks: 'Topbar items and order (live sync)',
      optComposerBlocks: 'Composer items, density and order (live sync)',
      optResetBlocks: 'Reset',
      optAllHidden: 'All items hidden',
      optNextPrompt: 'Enable next-prompt suggestions (off by default)',
      optContextUnlock: 'Context Window Unlock (Gate 3A/3B)',
      optContextUnlockDesc: 'Unlock the default 256K client clamp and set unified or per-model context budgets',
      openContextUnlockBtn: 'Budget & Unlock',
      optAccountsSwitch: 'Multi-Account Switch & Rules',
      optAccountsSwitchDesc: 'Import credentials, switch accounts, or edit auto-switch threshold rules',
      openAccountsSwitchBtn: 'Manage Accounts',
      originLabel: 'Language Server Origin',
      cdpLabel: 'CDP Debug Port',
      topbarLabel: 'Topbar Injection',
      unlockLabel: 'Context Unlock (Gate 3A/3B)',
      autostartLabel: 'Autostart Daemon',
      capsLabel: 'Full-Feature Live Bridge',
      sidecarLabel: 'Sidecar Script',
      versionLabel: 'Version',
      saveOk: 'Settings saved',
      logTitle: 'Recent Sidecar Logs'
    }
  };

  const state = {
    lang: 'zh',
    langInitialized: false,
    palette: 'native',
    paletteInitialized: false,
    tab: 'overview', // overview | context | quota | usage | settings
    autoRefresh: true,
    autoRefreshInitialized: false,
    timerId: null,
    summaryTimerId: null,
    loading: false,
    manualConvId: null,
    data: null,
    embedReady: false,
    embedError: null,
    lastTheme: null,
    lastSummarySig: ''
  };

  const nativeFetch = typeof window.fetch === 'function' ? window.fetch.bind(window) : null;

  function t(key) {
    return (STR[state.lang] && STR[state.lang][key]) || STR.zh[key] || key;
  }

  function mapLegacyTabName(raw, subTab) {
    if (raw === 'diagnostics' || raw === 'settings') return 'settings';
    if (raw === 'quota' || raw === 'accounts') return 'quota';
    if (raw === 'tokens' || raw === 'usage') return 'usage';
    if (raw === 'overview') return 'overview';
    if (raw === 'context') {
      if (subTab === 'speed') return 'usage';
      if (subTab === 'accounts') return 'quota';
      if (subTab === 'models' || subTab === 'anatomy' || subTab === 'audit' || subTab === 'budget') return 'context';
      return 'overview';
    }
    return 'overview';
  }

  function detectHostTheme() {
    const probe = document.createElement('span');
    probe.style.cssText = 'position:absolute;visibility:hidden;color:var(--background, #f6f6f7)';
    document.documentElement.appendChild(probe);
    const c = getComputedStyle(probe).color;
    probe.remove();
    const nums = (c.match(/[\d.]+/g) || []).map(Number);
    if (nums.length < 3) return document.documentElement.dataset.theme || 'dark';
    const scale = c.startsWith('color(') ? 1 : 255;
    const [r, g, b] = nums.slice(0, 3).map((v) => v / scale);
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return lum < 0.5 ? 'dark' : 'light';
  }

  function applyPalette(nextPalette) {
    const clean = nextPalette === 'cobalt' ? 'cobalt' : 'native';
    state.palette = clean;
    if (document.documentElement?.dataset) {
      document.documentElement.dataset.palette = clean;
    }
    const palBtn = $('btn-palette-toggle');
    if (palBtn) {
      palBtn.classList?.toggle?.('is-active', clean === 'cobalt');
      palBtn.setAttribute?.('aria-pressed', clean === 'cobalt' ? 'true' : 'false');
    }
    try {
      if (typeof window.__AGContextMeter?.setUiPalette === 'function') {
        window.__AGContextMeter.setUiPalette(clean, { persist: false });
      }
    } catch { }
  }

  function syncTheme(explicitThemeType = null) {
    let nextTheme = null;
    if (typeof explicitThemeType === 'string') {
      const low = explicitThemeType.trim().toLowerCase();
      if (/dark|black/.test(low)) nextTheme = 'dark';
      else if (/light/.test(low)) nextTheme = 'light';
    }
    if (!nextTheme) {
      nextTheme = detectHostTheme();
    }
    const savedMode = typeof window.__AGContextMeter?.getThemeMode === 'function'
      ? window.__AGContextMeter.getThemeMode()
      : (state.data?.settings?.themeMode || 'auto');
    const effTheme = (savedMode === 'light' || savedMode === 'dark') ? savedMode : nextTheme;
    document.documentElement.dataset.theme = effTheme;
    if (state.lastTheme !== nextTheme) {
      state.lastTheme = nextTheme;
      try {
        const meter = window.__AGContextMeter;
        if (meter) {
          if (savedMode === 'light' || savedMode === 'dark') {
            // User locked explicit light/dark mode; host changes must not override
          } else if (typeof meter.syncHostTheme === 'function') {
            meter.syncHostTheme(nextTheme);
          } else if (typeof meter.setTheme === 'function') {
            meter.setTheme(nextTheme);
          }
        }
      } catch { }
    }
  }

  function fmtTokensCompact(n) {
    const v = Number(n);
    if (!Number.isFinite(v)) return '--';
    if (v >= 1000000) return `${(v / 1000000).toFixed(2)}M`;
    if (v >= 1000) return `${(v / 1000).toFixed(1)}K`;
    return String(Math.round(v));
  }

  function toast(msg, type = 'ok') {
    const root = $('toast-root');
    if (!root) return;
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = msg;
    root.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  async function api(url, body = {}, opts = {}) {
    const fetcher = window.sidecar?.fetch ? window.sidecar.fetch.bind(window.sidecar) : nativeFetch;
    if (!fetcher) throw new Error('fetch unavailable');
    const fetchOpts = {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {})
    };
    if (opts?.signal) fetchOpts.signal = opts.signal;
    const res = await fetcher(url, fetchOpts);
    const json = await res.json();
    if (!res.ok || (opts?.allowBusinessFalse !== true && json?.ok === false)) {
      throw new Error(json?.error || `HTTP ${res.status}`);
    }
    return json;
  }

  function installSidecarEmbedGlobals() {
    if (typeof globalThis !== 'undefined') {
      globalThis.__AGContextMeterSidecarEmbed = true;
      globalThis.__AGContextMeterSidecarRoute = '';
      globalThis.__AGContextMeterSidecarLiveFetch = (routePath, body = {}, opts = {}) =>
        api('/api/live', {
          route: routePath,
          body,
          origin: state.data?.meta?.origin || null
        }, { ...(opts || {}), allowBusinessFalse: true });
    }
    window.__APP_CONFIG__ = {
      ...(window.__APP_CONFIG__ || {}),
      csrfToken: 'sidecar-ls-proxy'
    };
    window.__AGContextMeterLive = {
      port: 1,
      token: 'sidecar-inproc',
      version: '0.9.16',
      capabilities: state.data?.meta?.capabilities || null,
      backendSource: 'sidecar-inproc'
    };
    window.contextMeterAPI = {
      ...(window.contextMeterAPI || {}),
      openExternal: (url) => api('/api/open-external', { url }),
      copyText: (text) => api('/api/clipboard', { text })
    };

    if (nativeFetch && !window.__AGContextMeterFetchWrapped) {
      window.__AGContextMeterFetchWrapped = true;
      window.fetch = async (input, init = {}) => {
        const rawUrl = typeof input === 'string'
          ? input
          : (input && typeof input.url === 'string' ? input.url : String(input || ''));
        const lsMatch = rawUrl.match(/\/exa\.language_server_pb\.LanguageServerService\/([A-Za-z0-9_]+)(?:[?#]|$)/);
        if (lsMatch) {
          let parsedBody = {};
          if (typeof init?.body === 'string' && init.body.trim()) {
            try { parsedBody = JSON.parse(init.body); } catch { parsedBody = {}; }
          }
          try {
            const rpcRes = await api('/api/ls-rpc', {
              method: lsMatch[1],
              body: parsedBody,
              origin: state.data?.meta?.origin || null
            }, { signal: init?.signal });
            return {
              ok: true,
              status: 200,
              json: async () => rpcRes?.data || {}
            };
          } catch (err) {
            return {
              ok: false,
              status: 502,
              json: async () => ({ error: err?.message || String(err) })
            };
          }
        }
        return nativeFetch(input, init);
      };
    }
  }

  function loadScriptOnce(src) {
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[data-ag-bundle="${src}"]`);
      if (existing) {
        if (existing.getAttribute('data-loaded') === 'true') {
          resolve();
          return;
        }
        existing.addEventListener('load', () => resolve(), { once: true });
        existing.addEventListener('error', () => reject(new Error(`Failed to load ${src}`)), { once: true });
        return;
      }
      const s = document.createElement('script');
      s.src = src;
      s.async = false;
      s.setAttribute('data-ag-bundle', src);
      s.addEventListener('load', () => {
        s.setAttribute('data-loaded', 'true');
        resolve();
      }, { once: true });
      s.addEventListener('error', () => reject(new Error(`Failed to load ${src}`)), { once: true });
      document.head.appendChild(s);
    });
  }

  function getDefaultHostConversationId() {
    try {
      const sp = new URLSearchParams(location.search || '');
      const fromQuery = sp.get('conversationId');
      if (fromQuery && fromQuery.trim()) return fromQuery.trim();
    } catch { }
    if (typeof window.sidecar?.conversationId === 'string' && window.sidecar.conversationId.trim()) {
      return window.sidecar.conversationId.trim();
    }
    return null;
  }

  function driveEmbeddedWorkbenchTab(nextTab, opts = {}) {
    const meter = window.__AGContextMeter;
    if (!meter) return;
    if (typeof meter.showV1Tab === 'function') {
      try { meter.showV1Tab(nextTab, opts); } catch { }
      return;
    }
    // Fallback for older meter API
    if (nextTab === 'quota') {
      try { meter.showPanel?.('quota'); } catch { }
    } else if (nextTab === 'usage') {
      try { meter.showPanel?.('tokens'); } catch { }
    } else if (nextTab === 'overview' || nextTab === 'context') {
      try { meter.showPanel?.('context'); } catch { }
    }
  }

  async function ensureEmbeddedMeterBooted() {
    if (state.embedReady && window.__AGContextMeter) return window.__AGContextMeter;
    installSidecarEmbedGlobals();

    const activeConv = state.manualConvId || state.data?.selectedConversationId || getDefaultHostConversationId() || '';
    if (activeConv) {
      globalThis.__AGContextMeterSidecarRoute = activeConv;
    }

    try {
      await loadScriptOnce('/meter-core.js');
      await loadScriptOnce('/meter-renderer.js');
    } catch (err) {
      state.embedError = err?.message || t('embedLoadFail');
      const loadEl = $('embed-loading');
      if (loadEl) loadEl.textContent = t('embedLoadFail');
      throw err;
    }

    const loadEl = $('embed-loading');
    state.embedReady = Boolean(window.__AGContextMeter);
    if (!state.embedReady) {
      state.embedError = t('embedLoadFail');
      if (loadEl) loadEl.textContent = t('embedLoadFail');
      return null;
    }
    if (loadEl) loadEl.remove();

    if (window.__AGContextMeter) {
      syncTheme();
      applyPalette(state.palette);
      if (activeConv) {
        try { window.__AGContextMeter.setSidecarRoute?.(activeConv); } catch { }
      }
      if (state.tab !== 'settings') {
        driveEmbeddedWorkbenchTab(state.tab);
      }
      syncTabSummaryPills();
    }
    return window.__AGContextMeter;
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
      try { ta.focus({ preventScroll: true }); } catch { try { ta.focus(); } catch { } }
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
        try { prevActive.focus({ preventScroll: true }); } catch { }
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

  async function copyCommand(text) {
    const copied = await writeClipboardText(text);
    toast(t(copied ? 'copied' : 'copyFail'), copied ? 'ok' : 'error');
  }

  function applyStaticLabels() {
    if ($('lbl-tab-overview')) $('lbl-tab-overview').textContent = t('tabOverview');
    if ($('lbl-tab-context')) $('lbl-tab-context').textContent = t('tabContext');
    if ($('lbl-tab-quota')) $('lbl-tab-quota').textContent = t('tabQuota');
    if ($('lbl-tab-usage')) $('lbl-tab-usage').textContent = t('tabUsage');
    if ($('lbl-tab-settings')) $('lbl-tab-settings').textContent = t('tabSettings');
    if ($('wb-scope-notice-text')) $('wb-scope-notice-text').textContent = t('outOfFocus');
    if ($('btn-follow-focus')) $('btn-follow-focus').textContent = t('followFocus');
    if ($('btn-lang')) $('btn-lang').textContent = state.lang === 'en' ? '中文' : 'EN';
    if ($('btn-auto')) {
      $('btn-auto').textContent = state.autoRefresh ? 'Auto 25s' : 'Paused';
      $('btn-auto').classList?.toggle?.('active', state.autoRefresh);
    }
  }

  function renderHeaderStatus() {
    const meta = state.data?.meta || {};
    const hotBtn = $('btn-hot-inject');
    if (hotBtn) {
      hotBtn.hidden = !meta.cdpEnabled;
    }
    const notice = $('wb-scope-notice');
    if (notice) {
      const hostRoute = meta.activeHostRoute || state.data?.conversations?.[0]?.id || null;
      const isOutOfFocus = Boolean(state.manualConvId && hostRoute && state.manualConvId.toLowerCase() !== hostRoute.toLowerCase());
      notice.hidden = !isOutOfFocus;
    }
  }

  function renderConversationSelect() {
    const sel = $('conv-select');
    if (!sel) return;
    const convs = state.data?.conversations || [];
    const selected = state.manualConvId || state.data?.selectedConversationId || '';
    const hostRoute = state.data?.meta?.activeHostRoute || convs[0]?.id || '';
    const opts = [`<option value="">${esc(t('autoPick'))}</option>`];
    for (const c of convs) {
      const shortId = String(c.id || '').slice(0, 8);
      const isFocus = hostRoute && c.id && c.id.toLowerCase() === hostRoute.toLowerCase();
      const focusTag = isFocus ? (state.lang === 'en' ? ' (Focus)' : ' (焦点)') : '';
      const label = c.title ? `${c.title.slice(0, 34)}${focusTag}` : `${shortId}${focusTag}`;
      const isSel = selected && c.id && c.id.toLowerCase() === selected.toLowerCase();
      opts.push(`<option value="${esc(c.id)}"${isSel ? ' selected' : ''}>${esc(label)}</option>`);
    }
    const nextHtml = opts.join('');
    if (sel._lastOptsHtml !== nextHtml) {
      sel._lastOptsHtml = nextHtml;
      sel.innerHTML = nextHtml;
    }
  }

  function setOuterTabHighlight(nextTab, opts = {}) {
    state.tab = nextTab;
    document.querySelectorAll('.wb-tab').forEach((b) => {
      const active = b.getAttribute('data-tab') === nextTab;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    const pEmbed = $('panel-embed');
    const pSettings = $('panel-settings');
    if (nextTab === 'settings' && !opts.keepEmbed) {
      pEmbed?.classList.remove('active');
      pSettings?.classList.add('active');
    } else {
      pSettings?.classList.remove('active');
      pEmbed?.classList.add('active');
    }
  }

  function syncTabSummaryPills() {
    let ctxText = '--%';
    let quotaText = '--';
    let tokenText = '--';

    if (window.__AGContextMeter?.getSidecarSummary) {
      const s = window.__AGContextMeter.getSidecarSummary();
      if (s.contextPct) ctxText = s.contextSubPct ? `${s.contextSubPct}` : s.contextPct;
      if (s.quotaVal) quotaText = s.quotaVal;
      if (s.tokenVal) tokenText = s.tokenVal;
      if (s.panelLanguage) {
        const mappedLang = s.panelLanguage === 'zh-TW' ? 'zh-TW' : (s.panelLanguage === 'en' ? 'en' : 'zh');
        if (mappedLang !== state.lang) {
          state.lang = mappedLang;
          applyStaticLabels();
          renderHeaderStatus();
          if (state.tab === 'settings') renderSettingsTab();
        }
      }
      if (s.uiPalette && s.uiPalette !== state.palette) {
        applyPalette(s.uiPalette);
        if (state.tab === 'settings') renderSettingsTab();
      }
      if (typeof window.__AGContextMeter?.theme === 'function') {
        const eff = window.__AGContextMeter.theme();
        if ((eff === 'dark' || eff === 'light') && document.documentElement.dataset.theme !== eff) {
          document.documentElement.dataset.theme = eff;
        }
      }
    } else if (state.data) {
      const pct = state.data.session?.latest?.percent;
      if (Number.isFinite(Number(pct))) ctxText = `${Number(pct).toFixed(0)}%`;
      const qBadge = state.data.quota?.snapshot?.badge;
      if (qBadge?.text) quotaText = qBadge.text;
      const gTotal = state.data.tokens?.summary?.grandTotalTokens;
      if (gTotal != null) tokenText = fmtTokensCompact(gTotal);
    }

    const sig = `${ctxText}|${quotaText}|${tokenText}`;
    if (sig === state.lastSummarySig) return;
    state.lastSummarySig = sig;
    if ($('pill-tab-context')) $('pill-tab-context').textContent = ctxText;
    if ($('pill-tab-quota')) $('pill-tab-quota').textContent = quotaText;
    if ($('pill-tab-tokens')) $('pill-tab-tokens').textContent = tokenText;
  }

  function renderSettingsTab() {
    const el = $('panel-settings');
    if (!el) return;
    const meta = state.data?.meta || {};
    const unlock = state.data?.unlock;
    const sidecar = state.data?.sidecar;
    const autostart = state.data?.autostart;
    const settings = state.data?.settings || {};
    const curThemeMode = settings.themeMode || 'auto';
    const curPalette = state.palette || settings.uiPalette || 'native';
    const curLangVal = state.lang === 'zh-TW' ? 'zh-TW' : (state.lang === 'en' ? 'en' : 'zh-CN');

    const unlockText = unlock
      ? `${unlock.status}${unlock.mode ? ` (${unlock.mode}${unlock.limit ? ` · ${fmtTokensCompact(unlock.limit)}` : ''})` : ''}${unlock.arch ? ` [${unlock.arch}]` : ''}`
      : (state.data?.errors?.unlock || '--');

    const cdpText = meta.cdpEnabled
      ? `ON (${meta.cdpPort || '?'}${meta.cdpPortFileSource === 'env:AGY_BROWSER_ACTIVE_PORT_FILE' ? ' · env' : ''})`
      : `OFF (${meta.cdpReason || 'cdp_disabled'})`;

    const topbarText = meta.topbarActive
      ? `Active v${meta.topbarVersion || ''}`
      : (meta.installMarker?.meterVersion ? `ASAR v${meta.installMarker.meterVersion}` : 'Aux Native Engine');

    const autostartText = autostart
      ? (autostart.supported === false
        ? `Unsupported (${autostart.platform || 'linux'})`
        : `${autostart.enabled ? 'ON' : 'OFF'}${autostart.kind || autostart.method ? ` (${autostart.kind || autostart.method})` : ''}`)
      : '--';

    const launchCmd = 'node plugins/antigravity-context-viewer/cli.js launch --restart';
    const installCmd = 'node plugins/antigravity-context-viewer/cli.js install';
    const noCdpBand = meta.cdpEnabled ? '' : `
      <div class="band">
        <div class="band-head"><h2 class="band-title">${esc(t('compatSummary'))}</h2></div>
        <div class="empty-note">${esc(t('compatDescNoCdp'))}</div>
        <div class="setting-desc" style="margin-top:8px">${esc(t('compatOptLaunch'))}</div>
        <div class="cmd-row">
          <code title="${esc(launchCmd)}">${esc(launchCmd)}</code>
          <button type="button" class="btn-subtle copy-cmd" data-cmd="${esc(launchCmd)}">${esc(t('copyBtn'))}</button>
        </div>
        <div class="setting-desc" style="margin-top:8px">${esc(t('compatOptInstall'))}</div>
        <div class="cmd-row">
          <code title="${esc(installCmd)}">${esc(installCmd)}</code>
          <button type="button" class="btn-subtle copy-cmd" data-cmd="${esc(installCmd)}">${esc(t('copyBtn'))}</button>
        </div>
      </div>
    `;

    el.innerHTML = `
      <div class="band">
        <div class="band-head"><h2 class="band-title">${esc(t('secAppearance'))}</h2></div>

        <div class="setting-row">
          <div class="setting-text">
            <span class="setting-label">${esc(t('optPalette'))}</span>
            <span class="setting-desc">${esc(t('optPaletteDesc'))}</span>
          </div>
          <div class="seg-control" id="seg-ui-palette" role="group">
            <button type="button" class="seg-btn${curPalette !== 'cobalt' ? ' is-active' : ''}" data-sc-palette="native">${esc(t('palNative'))}</button>
            <button type="button" class="seg-btn${curPalette === 'cobalt' ? ' is-active' : ''}" data-sc-palette="cobalt">${esc(t('palCobalt'))}</button>
          </div>
        </div>

        <div class="setting-row">
          <span class="setting-label">${esc(t('optTheme'))}</span>
          <div class="seg-control" id="seg-theme-mode" role="group">
            <button type="button" class="seg-btn${curThemeMode === 'auto' ? ' is-active' : ''}" data-sc-theme="auto">${esc(t('themeAuto'))}</button>
            <button type="button" class="seg-btn${curThemeMode === 'dark' ? ' is-active' : ''}" data-sc-theme="dark">${esc(t('themeDark'))}</button>
            <button type="button" class="seg-btn${curThemeMode === 'light' ? ' is-active' : ''}" data-sc-theme="light">${esc(t('themeLight'))}</button>
          </div>
        </div>

        <div class="setting-row">
          <span class="setting-label">${esc(t('optLang'))}</span>
          <div class="seg-control" id="seg-panel-lang" role="group">
            <button type="button" class="seg-btn${curLangVal === 'zh-CN' ? ' is-active' : ''}" data-sc-lang="zh-CN">简中</button>
            <button type="button" class="seg-btn${curLangVal === 'zh-TW' ? ' is-active' : ''}" data-sc-lang="zh-TW">繁中</button>
            <button type="button" class="seg-btn${curLangVal === 'en' ? ' is-active' : ''}" data-sc-lang="en">EN</button>
          </div>
        </div>

        <div class="setting-row">
          <span class="setting-label">${esc(t('optAutoSync'))}</span>
          <label class="switch">
            <input id="chk-sidecar-auto" type="checkbox"${state.autoRefresh ? ' checked' : ''}>
            <span class="switch-track"></span>
          </label>
        </div>
      </div>

      <div class="band">
        <div class="band-head"><h2 class="band-title">${esc(t('secBars'))}</h2></div>

        <div class="setting-row">
          <span class="setting-label">${esc(t('optLeftSidebar'))}</span>
          <label class="switch">
            <input id="chk-show-in-sidebar" type="checkbox"${settings.showInLeftSidebar !== false ? ' checked' : ''}>
            <span class="switch-track"></span>
          </label>
        </div>

        <div class="setting-row">
          <span class="setting-label">${esc(t('optProgressSemantics'))}</span>
          <div class="seg-control" id="seg-progress-semantics" role="group">
            <button type="button" class="seg-btn${settings.progressBarSemantics !== 'remaining' ? ' is-active' : ''}" data-sc-psem="used">${esc(t('optProgressSemanticsUsed'))}</button>
            <button type="button" class="seg-btn${settings.progressBarSemantics === 'remaining' ? ' is-active' : ''}" data-sc-psem="remaining">${esc(t('optProgressSemanticsRemaining'))}</button>
          </div>
        </div>

        <div class="setting-row">
          <span class="setting-label">${esc(t('optTopbarBar'))}</span>
          <label class="switch">
            <input id="chk-show-topbar" type="checkbox"${settings.topbarMode !== 'hidden' ? ' checked' : ''}>
            <span class="switch-track"></span>
          </label>
        </div>
        <div id="sidecar-bar-editor-topbar" class="bar-ed-block"></div>

        <div class="setting-row" style="margin-top:6px">
          <span class="setting-label">${esc(t('optComposerBar'))}</span>
          <label class="switch">
            <input id="chk-show-composer-bar" type="checkbox"${settings.showComposerQuotaSummary !== false ? ' checked' : ''}>
            <span class="switch-track"></span>
          </label>
        </div>

        <div class="setting-row">
          <span class="setting-label">${esc(t('optComposerBarPos'))}</span>
          <div class="seg-control" id="seg-composer-pos" role="group">
            <button type="button" class="seg-btn${settings.composerBarPosition !== 'below' ? ' is-active' : ''}" data-sc-cpos="inline">${esc(t('optComposerBarPosInline'))}</button>
            <button type="button" class="seg-btn${settings.composerBarPosition === 'below' ? ' is-active' : ''}" data-sc-cpos="below">${esc(t('optComposerBarPosBelow'))}</button>
          </div>
        </div>

        <div class="setting-row">
          <span class="setting-label">${esc(t('optComposerBarFontSize'))}</span>
          <div class="sc-font-stepper" id="sc-composer-font-stepper">
            <button type="button" class="sc-font-step-btn" id="btn-sc-csb-font-dec" data-sc-font-step="-0.5">−</button>
            <input type="number" id="inp-sc-csb-font-size" class="sc-font-input" min="9" max="16" step="0.5" value="${esc(Number.isInteger(Number(settings.composerBarFontSize ?? 12)) ? String(Number(settings.composerBarFontSize ?? 12)) : Number(settings.composerBarFontSize ?? 12).toFixed(1))}">
            <span class="sc-font-unit">px</span>
            <button type="button" class="sc-font-step-btn" id="btn-sc-csb-font-inc" data-sc-font-step="0.5">+</button>
          </div>
        </div>
        <div id="sidecar-bar-editor-composer" class="bar-ed-block"></div>

        <div class="setting-row" style="margin-top:6px">
          <span class="setting-label">${esc(t('optTurnFooter'))}</span>
          <label class="switch">
            <input id="chk-show-turn-footer" type="checkbox"${settings.showTurnFooterStats !== false ? ' checked' : ''}>
            <span class="switch-track"></span>
          </label>
        </div>
      </div>

      <div class="band">
        <div class="band-head"><h2 class="band-title">${esc(t('secSafety'))}</h2></div>
        <div class="setting-row">
          <div class="setting-text">
            <span class="setting-label">${esc(t('optContextUnlock'))}</span>
            <span class="setting-desc">${esc(unlockText && unlockText !== '--' ? `${unlockText} · ${t('optContextUnlockDesc')}` : t('optContextUnlockDesc'))}</span>
          </div>
          <button type="button" class="btn-subtle" id="btn-sc-open-unlock">${esc(t('openContextUnlockBtn'))} ›</button>
        </div>
        <div class="setting-row">
          <div class="setting-text">
            <span class="setting-label">${esc(t('optAccountsSwitch'))}</span>
            <span class="setting-desc">${esc(t('optAccountsSwitchDesc'))}</span>
          </div>
          <button type="button" class="btn-subtle" id="btn-sc-open-accounts">${esc(t('openAccountsSwitchBtn'))} ›</button>
        </div>
        <div class="setting-row">
          <span class="setting-label">${esc(t('optAutoQuotaRefresh'))}</span>
          <label class="switch">
            <input id="chk-auto-quota-refresh" type="checkbox"${settings.autoQuotaRefreshEnabled === true ? ' checked' : ''}>
            <span class="switch-track"></span>
          </label>
        </div>
        <div class="setting-row">
          <span class="setting-label">${esc(t('optAutoQuotaInterval'))}</span>
          <select id="sel-auto-quota-interval" class="field-select"${settings.autoQuotaRefreshEnabled === true ? '' : ' disabled'}>
            <option value="15"${Number(settings.autoQuotaRefreshIntervalMin) === 15 ? ' selected' : ''}>15 min</option>
            <option value="30"${Number(settings.autoQuotaRefreshIntervalMin || 30) === 30 ? ' selected' : ''}>30 min</option>
            <option value="60"${Number(settings.autoQuotaRefreshIntervalMin) === 60 ? ' selected' : ''}>60 min</option>
          </select>
        </div>
        <div class="setting-row">
          <span class="setting-label">${esc(t('optDirectGoogleApi'))}</span>
          <label class="switch">
            <input id="chk-direct-google-api" type="checkbox"${settings.directBackupAccountQuotaQueryEnabled === true ? ' checked' : ''}>
            <span class="switch-track"></span>
          </label>
        </div>
        <div class="setting-row">
          <span class="setting-label">${esc(t('optNextPrompt'))}</span>
          <label class="switch">
            <input id="chk-next-prompt" type="checkbox"${settings.nextPromptEnabled === true ? ' checked' : ''}>
            <span class="switch-track"></span>
          </label>
        </div>
      </div>

      ${noCdpBand}

      <div class="band">
        <div class="band-head">
          <h2 class="band-title">${esc(t('secDiag'))}</h2>
          ${meta.cdpEnabled ? `<button type="button" class="btn-subtle" id="btn-diag-hot-inject">${esc(t('hotInjectBtn'))}</button>` : ''}
        </div>
        <div class="kv-list">
          <div class="kv-row"><span class="kv-k">${esc(t('versionLabel'))}</span><span class="kv-v">v${esc(meta.pluginVersion || '0.9.20')}</span></div>
          <div class="kv-row"><span class="kv-k">${esc(t('originLabel'))}</span><span class="kv-v">${esc(meta.origin || '--')}</span></div>
          <div class="kv-row"><span class="kv-k">${esc(t('cdpLabel'))}</span><span class="kv-v">${esc(cdpText)}</span></div>
          <div class="kv-row"><span class="kv-k">${esc(t('topbarLabel'))}</span><span class="kv-v">${esc(topbarText)}</span></div>
          <div class="kv-row"><span class="kv-k">${esc(t('unlockLabel'))}</span><span class="kv-v">${esc(unlockText)}</span></div>
          <div class="kv-row"><span class="kv-k">${esc(t('autostartLabel'))}</span><span class="kv-v">${esc(autostartText)}</span></div>
          <div class="kv-row"><span class="kv-k">${esc(t('capsLabel'))}</span><span class="kv-v">${meta.capabilities ? `${Object.keys(meta.capabilities).length} routes ready` : 'active'}</span></div>
          <div class="kv-row"><span class="kv-k">${esc(t('sidecarLabel'))}</span><span class="kv-v">${sidecar?.installed ? 'installed' : 'workspace/linked'} · ${sidecar?.scriptExists ? 'script ok' : 'script missing'}</span></div>
        </div>
        <div class="setting-desc" style="margin-top:12px">${esc(t('logTitle'))}</div>
        <pre id="sidecar-log-tail" class="log-box"></pre>
      </div>
    `;

    const logBox = $('sidecar-log-tail');
    const tail = sidecar?.runtimeLog?.tail || [];
    if (logBox) logBox.textContent = tail.length ? tail.join('\n') : '(no logs yet)';

    // Bind segmented controls
    $('seg-ui-palette')?.addEventListener('click', (ev) => {
      const btn = ev.target?.closest?.('[data-sc-palette]');
      if (!btn) return;
      const nextPal = btn.getAttribute('data-sc-palette') === 'cobalt' ? 'cobalt' : 'native';
      const prevPal = state.palette;
      state.paletteInitialized = true;
      applyPalette(nextPal);
      renderSettingsTab();
      void saveSetting({ uiPalette: nextPal }, {
        syncEmbedded: false,
        revertFn: () => { applyPalette(prevPal); renderSettingsTab(); }
      });
    });

    $('seg-theme-mode')?.addEventListener('click', (ev) => {
      const btn = ev.target?.closest?.('[data-sc-theme]');
      if (!btn) return;
      const nextMode = btn.getAttribute('data-sc-theme');
      if (!['auto', 'light', 'dark'].includes(nextMode)) return;
      const prevMode = settings.themeMode || 'auto';
      if (state.data?.settings) state.data.settings.themeMode = nextMode;
      try { window.__AGContextMeter?.setTheme?.(nextMode, { persist: false }); } catch { }
      syncTheme(nextMode === 'auto' ? null : nextMode);
      renderSettingsTab();
      void saveSetting({ themeMode: nextMode }, {
        syncEmbedded: false,
        revertFn: () => {
          if (state.data?.settings) state.data.settings.themeMode = prevMode;
          syncTheme(prevMode === 'auto' ? null : prevMode);
          renderSettingsTab();
        }
      });
    });

    $('seg-panel-lang')?.addEventListener('click', (ev) => {
      const btn = ev.target?.closest?.('[data-sc-lang]');
      if (!btn) return;
      const mapped = btn.getAttribute('data-sc-lang');
      if (!['zh-CN', 'zh-TW', 'en'].includes(mapped)) return;
      const prevLang = state.lang;
      const prevMapped = prevLang === 'en' ? 'en' : (prevLang === 'zh-TW' ? 'zh-TW' : 'zh-CN');
      state.lang = mapped === 'en' ? 'en' : (mapped === 'zh-TW' ? 'zh-TW' : 'zh');
      state.langInitialized = true;
      try { void window.__AGContextMeter?.setPanelLanguage?.(mapped, { persist: false }); } catch { }
      render();
      void saveSetting({ panelLanguage: mapped }, {
        syncEmbedded: false,
        revertFn: () => {
          state.lang = prevLang;
          try { void window.__AGContextMeter?.setPanelLanguage?.(prevMapped, { persist: false }); } catch { }
          render();
        }
      });
    });

    $('chk-sidecar-auto')?.addEventListener('change', (ev) => {
      const prevAuto = state.autoRefresh;
      state.autoRefresh = Boolean(ev.target.checked);
      state.autoRefreshInitialized = true;
      resetAutoTimer();
      void saveSetting({ sidecarAutoRefresh: state.autoRefresh }, {
        syncEmbedded: false,
        revertFn: () => {
          state.autoRefresh = prevAuto;
          resetAutoTimer();
          renderSettingsTab();
        }
      });
    });

    $('seg-progress-semantics')?.addEventListener('click', (ev) => {
      const btn = ev.target?.closest?.('[data-sc-psem]');
      if (!btn) return;
      const nextSem = btn.getAttribute('data-sc-psem') === 'remaining' ? 'remaining' : 'used';
      const prevSem = settings.progressBarSemantics === 'remaining' ? 'remaining' : 'used';
      if (state.data?.settings) state.data.settings.progressBarSemantics = nextSem;
      try { window.__AGContextMeter?.setProgressBarSemantics?.(nextSem, { persist: false }); } catch { }
      renderSettingsTab();
      void saveSetting({ progressBarSemantics: nextSem }, {
        revertFn: () => {
          if (state.data?.settings) state.data.settings.progressBarSemantics = prevSem;
          try { window.__AGContextMeter?.setProgressBarSemantics?.(prevSem, { persist: false }); } catch { }
          renderSettingsTab();
        }
      });
    });

    $('seg-composer-pos')?.addEventListener('click', (ev) => {
      const btn = ev.target?.closest?.('[data-sc-cpos]');
      if (!btn) return;
      const nextPos = btn.getAttribute('data-sc-cpos') === 'below' ? 'below' : 'inline';
      const prevPos = settings.composerBarPosition === 'below' ? 'below' : 'inline';
      if (state.data?.settings) state.data.settings.composerBarPosition = nextPos;
      renderSettingsTab();
      void saveSetting({ composerBarPosition: nextPos }, {
        revertFn: () => {
          if (state.data?.settings) state.data.settings.composerBarPosition = prevPos;
          renderSettingsTab();
        }
      });
    });

    $('btn-sc-open-unlock')?.addEventListener('click', () => {
      applyActiveTabUi('context', { subTab: 'budget' });
    });

    $('btn-sc-open-accounts')?.addEventListener('click', () => {
      applyActiveTabUi('quota', { subTab: 'accounts' });
    });

    $('btn-diag-hot-inject')?.addEventListener('click', async () => {
      try {
        await api('/api/hot-inject', {});
        toast(t('hotInjected'), 'ok');
        await refresh(false);
      } catch (err) {
        toast(err.message, 'error');
      }
    });

    el.querySelectorAll('.copy-cmd').forEach((btn) => {
      btn.addEventListener('click', () => copyCommand(btn.getAttribute('data-cmd') || ''));
    });

    const bindSettingsCheckbox = (id, key) => {
      const node = $(id);
      node?.addEventListener('change', (ev) => {
        const nextVal = Boolean(ev.target.checked);
        const prevVal = !nextVal;
        void saveSetting({ [key]: nextVal }, {
          revertFn: () => { if (node) node.checked = prevVal; }
        });
      });
    };
    const sidebarChk = $('chk-show-in-sidebar');
    sidebarChk?.addEventListener('change', (ev) => {
      const nextChecked = Boolean(ev.target.checked);
      const prevChecked = !nextChecked;
      void saveSetting({ showInLeftSidebar: nextChecked }, {
        revertFn: () => { if (sidebarChk) sidebarChk.checked = prevChecked; }
      }).then((ok) => {
        if (ok) {
          try {
            window.parent?.postMessage?.({ type: 'ag-plugins-sidebar-changed', pluginId: 'antigravity-context-viewer', showInLeftSidebar: nextChecked }, '*');
          } catch { }
        }
      });
    });
    const topbarChk = $('chk-show-topbar');
    topbarChk?.addEventListener('change', (ev) => {
      const nextChecked = Boolean(ev.target.checked);
      const prevChecked = !nextChecked;
      void saveSetting({ topbarMode: nextChecked ? 'full' : 'hidden' }, {
        revertFn: () => { if (topbarChk) topbarChk.checked = prevChecked; }
      });
    });
    bindSettingsCheckbox('chk-show-composer-bar', 'showComposerQuotaSummary');
    const scFontStepper = $('sc-composer-font-stepper');
    const scFontInput = $('inp-sc-csb-font-size');
    let scFontSizeVal = Number.isFinite(Number(settings.composerBarFontSize)) ? Math.round(Math.max(9, Math.min(16, Number(settings.composerBarFontSize))) * 2) / 2 : 12;
    const commitScFontSize = (raw) => {
      const prev = scFontSizeVal;
      const n = Number(raw);
      const next = Number.isFinite(n) ? Math.round(Math.max(9, Math.min(16, n)) * 2) / 2 : 12;
      scFontSizeVal = next;
      if (scFontInput) scFontInput.value = Number.isInteger(next) ? String(next) : next.toFixed(1);
      void saveSetting({ composerBarFontSize: next }, {
        revertFn: () => {
          scFontSizeVal = prev;
          if (scFontInput) scFontInput.value = Number.isInteger(prev) ? String(prev) : prev.toFixed(1);
        }
      });
    };
    scFontStepper?.addEventListener('click', (ev) => {
      const btn = ev.target?.closest?.('[data-sc-font-step]');
      if (!btn) return;
      const delta = Number(btn.getAttribute('data-sc-font-step') || 0);
      if (Number.isFinite(delta) && delta !== 0) commitScFontSize(scFontSizeVal + delta);
    });
    scFontInput?.addEventListener('change', (ev) => commitScFontSize(ev.target.value));
    bindSettingsCheckbox('chk-show-turn-footer', 'showTurnFooterStats');
    bindSettingsCheckbox('chk-auto-quota-refresh', 'autoQuotaRefreshEnabled');
    const ivSelect = $('sel-auto-quota-interval');
    ivSelect?.addEventListener('change', (ev) => {
      const nextIv = Number(ev.target.value);
      const validIv = [15, 30, 60].includes(nextIv) ? nextIv : 30;
      void saveSetting({ autoQuotaRefreshIntervalMin: validIv });
    });
    bindSettingsCheckbox('chk-direct-google-api', 'directBackupAccountQuotaQueryEnabled');
    bindSettingsCheckbox('chk-next-prompt', 'nextPromptEnabled');

    const isRemSem = settings.progressBarSemantics === 'remaining';
    const q5Sample = isRemSem ? '84%' : '16%';
    const q7Sample = isRemSem ? '87%' : '13%';
    const ctxPctSample = isRemSem ? '48%' : '52%';
    const SIDECAR_BAR_SPECS = {
      topbar: {
        settingKey: 'topbarItemsConfig',
        titleKey: 'optTopbarBlocks',
        defaultOrder: ['quota', 'context', 'speed', 'tokens', 'cli'],
        defaultHidden: ['cli'],
        labels: {
          quota: { 'zh-CN': '模型额度', 'zh-TW': '模型額度', en: 'Quota', sample: `5h ${q5Sample} · 7d ${q7Sample}` },
          context: { 'zh-CN': '上下文占比', 'zh-TW': '上下文佔比', en: 'Context', sample: `133K · ${ctxPctSample}` },
          speed: { 'zh-CN': '生成速度', 'zh-TW': '生成速度', en: 'Speed', sample: '173 tok/s' },
          tokens: { 'zh-CN': '累计用量', 'zh-TW': '累計用量', en: 'Tokens', sample: '857K' },
          cli: { 'zh-CN': 'CLI 入口', 'zh-TW': 'CLI 入口', en: 'CLI', sample: 'CLI' }
        }
      },
      composer: {
        settingKey: 'composerBarItemsConfig',
        titleKey: 'optComposerBlocks',
        defaultOrder: ['status', 'speed', 'tokens', 'context', 'quota'],
        defaultHidden: [],
        modeKeys: ['speed', 'quota'],
        labels: {
          status: { 'zh-CN': '运行状态', 'zh-TW': '執行狀態', en: 'Status', sample: '就绪' },
          speed: { 'zh-CN': '轮步与速度', 'zh-TW': '輪步與速度', en: 'Speed', sample: '6轮77步 · 173 tok/s', compactSample: '173 tok/s' },
          tokens: { 'zh-CN': '用量与缓存', 'zh-TW': '用量與快取', en: 'Tokens', sample: '857K · 缓存 84%' },
          context: { 'zh-CN': '上下文占比', 'zh-TW': '上下文佔比', en: 'Context', sample: ctxPctSample },
          quota: { 'zh-CN': '模型额度', 'zh-TW': '模型額度', en: 'Quota', sample: `5h ${q5Sample} · 7d ${q7Sample} · 正常`, compactSample: `5h ${q5Sample} · 7d ${q7Sample}` }
        }
      }
    };

    const QUOTA_MODE_LABELS = {
      auto: { 'zh-CN': '自动', 'zh-TW': '自動', en: 'Auto' },
      '5h': { 'zh-CN': '5h', 'zh-TW': '5h', en: '5h' },
      weekly: { 'zh-CN': '7d', 'zh-TW': '7d', en: '7d' },
      both: { 'zh-CN': '5h+7d', 'zh-TW': '5h+7d', en: '5h+7d' }
    };
    const MODE_LABELS = {
      full: { 'zh-CN': '完整', 'zh-TW': '完整', en: 'Full' },
      compact: { 'zh-CN': '精简', 'zh-TW': '精簡', en: 'Compact' }
    };

    const renderSidecarBarEditor = (containerId, kind, initialCfg) => {
      const box = $(containerId);
      const spec = SIDECAR_BAR_SPECS[kind];
      if (!box || !spec) return;
      const norm = (raw) => {
        const order = [];
        for (const k of (Array.isArray(raw?.order) ? raw.order : [])) {
          if (spec.defaultOrder.includes(k) && !order.includes(k)) order.push(k);
        }
        for (const k of spec.defaultOrder) if (!order.includes(k)) order.push(k);
        const hidden = (Array.isArray(raw?.hidden) ? raw.hidden : spec.defaultHidden).filter((k) => spec.defaultOrder.includes(k));
        const modes = {};
        if (Array.isArray(spec.modeKeys) && raw?.modes && typeof raw.modes === 'object') {
          for (const mk of spec.modeKeys) {
            if (raw.modes[mk] === 'compact') modes[mk] = 'compact';
          }
        }
        return Object.keys(modes).length ? { order, hidden, modes } : { order, hidden };
      };
      let cur = norm(initialCfg);
      let quotaMode = ['auto', '5h', 'weekly', 'both'].includes(settings.quotaBadgeWindowMode) ? settings.quotaBadgeWindowMode : 'auto';
      const langKey = state.lang === 'zh' ? 'zh-CN' : state.lang;
      const sampleFor = (k) => {
        if (kind === 'topbar' && k === 'quota') {
          if (quotaMode === 'both') return `5h ${q5Sample} · 7d ${q7Sample}`;
          if (quotaMode === 'weekly') return `7d ${q7Sample}`;
          return `5h ${q5Sample}`;
        }
        if (kind === 'composer' && cur.modes?.[k] === 'compact' && spec.labels[k].compactSample) {
          return spec.labels[k].compactSample;
        }
        return spec.labels[k].sample;
      };
      const paint = () => {
        const visible = cur.order.filter((k) => !cur.hidden.includes(k));
        const previewHtml = visible.length
          ? visible.map((k) => `<button type="button" class="bar-ed-chip" data-sc-be="toggle" data-sc-key="${esc(k)}">${esc(sampleFor(k))}</button>`).join('')
          : `<span class="empty-note" style="padding:0">${esc(t('optAllHidden'))}</span>`;
        const fullLbl = MODE_LABELS.full[langKey] || MODE_LABELS.full['zh-CN'];
        const compactLbl = MODE_LABELS.compact[langKey] || MODE_LABELS.compact['zh-CN'];
        const rowsHtml = cur.order.map((k, idx) => {
          const hid = cur.hidden.includes(k);
          const lbl = spec.labels[k][langKey] || spec.labels[k]['zh-CN'];
          let extraCtl = '';
          if (kind === 'topbar' && k === 'quota') {
            extraCtl = `<select class="bar-ed-select" data-sc-be="quotaMode">${
              ['auto', '5h', 'weekly', 'both'].map((m) => `<option value="${m}"${quotaMode === m ? ' selected' : ''}>${esc(QUOTA_MODE_LABELS[m][langKey] || QUOTA_MODE_LABELS[m]['zh-CN'])}</option>`).join('')
            }</select>`;
          } else if (kind === 'composer' && Array.isArray(spec.modeKeys) && spec.modeKeys.includes(k)) {
            const isCompact = cur.modes?.[k] === 'compact';
            extraCtl = `<span class="bar-ed-mode-seg"><button type="button" class="bar-ed-mode-btn${!isCompact ? ' is-active' : ''}" data-sc-be="mode" data-sc-key="${esc(k)}" data-sc-mode="full">${esc(fullLbl)}</button><button type="button" class="bar-ed-mode-btn${isCompact ? ' is-active' : ''}" data-sc-be="mode" data-sc-key="${esc(k)}" data-sc-mode="compact">${esc(compactLbl)}</button></span>`;
          }
          return `
            <div class="bar-ed-row${hid ? ' is-hidden' : ''}">
              <div class="bar-ed-left">
                <span class="bar-ed-name">${esc(lbl)}</span>
                <span class="bar-ed-sample">${esc(sampleFor(k))}</span>
              </div>
              <div class="bar-ed-actions">
                ${extraCtl}
                <button type="button" class="bar-ed-btn" data-sc-be="up" data-sc-key="${esc(k)}"${idx === 0 ? ' disabled' : ''}>↑</button>
                <button type="button" class="bar-ed-btn" data-sc-be="down" data-sc-key="${esc(k)}"${idx === cur.order.length - 1 ? ' disabled' : ''}>↓</button>
                <label class="switch"><input type="checkbox" data-sc-be="toggle" data-sc-key="${esc(k)}"${hid ? '' : ' checked'}><span class="switch-track"></span></label>
              </div>
            </div>`;
        }).join('');
        box.innerHTML = `
          <div class="bar-ed-hdr">
            <span>${esc(t(spec.titleKey))}</span>
            <button type="button" class="wb-link-btn" data-sc-be="reset">${esc(t('optResetBlocks'))}</button>
          </div>
          <div class="bar-ed-preview">${previewHtml}</div>
          <div class="bar-ed-rows">${rowsHtml}</div>
        `;
      };
      const commit = (next) => {
        const prev = cur;
        cur = norm(next);
        paint();
        void saveSetting({ [spec.settingKey]: cur }, {
          revertFn: () => { cur = prev; paint(); }
        });
      };
      box.addEventListener('click', (ev) => {
        const actEl = ev.target?.closest?.('[data-sc-be]');
        if (!actEl || actEl.tagName === 'INPUT' || actEl.tagName === 'SELECT') return;
        const act = actEl.getAttribute('data-sc-be');
        const key = actEl.getAttribute('data-sc-key') || '';
        if (act === 'reset') { commit({ order: [...spec.defaultOrder], hidden: [...spec.defaultHidden] }); return; }
        if (act === 'mode' && key) {
          const nextMode = actEl.getAttribute('data-sc-mode') === 'compact' ? 'compact' : 'full';
          const nextModes = { ...(cur.modes || {}) };
          if (nextMode === 'compact') nextModes[key] = 'compact';
          else delete nextModes[key];
          commit({ order: [...cur.order], hidden: [...cur.hidden], modes: nextModes });
          return;
        }
        if (act === 'toggle' && key) {
          const nextHidden = cur.hidden.includes(key) ? cur.hidden.filter((x) => x !== key) : [...cur.hidden, key];
          commit({ order: [...cur.order], hidden: nextHidden, modes: cur.modes });
          return;
        }
        if ((act === 'up' || act === 'down') && key) {
          const ord = [...cur.order];
          const i = ord.indexOf(key);
          const j = act === 'up' ? i - 1 : i + 1;
          if (i >= 0 && j >= 0 && j < ord.length) {
            [ord[i], ord[j]] = [ord[j], ord[i]];
            commit({ order: ord, hidden: [...cur.hidden], modes: cur.modes });
          }
        }
      });
      box.addEventListener('change', (ev) => {
        const sel = ev.target?.closest?.('select[data-sc-be="quotaMode"]');
        if (sel) {
          const prevMode = quotaMode;
          quotaMode = ['auto', '5h', 'weekly', 'both'].includes(sel.value) ? sel.value : 'auto';
          paint();
          void saveSetting({ quotaBadgeWindowMode: quotaMode }, {
            revertFn: () => { quotaMode = prevMode; paint(); }
          });
          return;
        }
        const inp = ev.target?.closest?.('input[data-sc-be="toggle"]');
        if (!inp) return;
        const key = inp.getAttribute('data-sc-key') || '';
        const nextHidden = inp.checked ? cur.hidden.filter((x) => x !== key) : (cur.hidden.includes(key) ? [...cur.hidden] : [...cur.hidden, key]);
        commit({ order: [...cur.order], hidden: nextHidden, modes: cur.modes });
      });
      paint();
    };
    renderSidecarBarEditor('sidecar-bar-editor-topbar', 'topbar', settings.topbarItemsConfig);
    renderSidecarBarEditor('sidecar-bar-editor-composer', 'composer', settings.composerBarItemsConfig);
  }

  async function saveSetting(patch, opts = {}) {
    try {
      const res = await api('/api/settings', patch);
      if (state.data) state.data.settings = res.settings;
      if (opts.syncEmbedded !== false && window.__AGContextMeter?.restoreSettingsFromHost) {
        try { void window.__AGContextMeter.restoreSettingsFromHost({ preserveSessionView: true }); } catch { }
      }
      toast(t('saveOk'), 'ok');
      return true;
    } catch (err) {
      if (typeof opts.revertFn === 'function') {
        try { opts.revertFn(); } catch { }
      }
      toast(err.message, 'error');
      return false;
    }
  }

  function applyActiveTabUi(nextTab, opts = {}) {
    const normalized = ['overview', 'context', 'quota', 'usage', 'settings'].includes(nextTab)
      ? nextTab
      : mapLegacyTabName(nextTab, opts.subTab);
    setOuterTabHighlight(normalized);
    if (normalized === 'settings') {
      renderSettingsTab();
      if (!state.data || state.data.lightweight || !state.data.sidecar) {
        void refresh(false);
      }
    } else {
      driveEmbeddedWorkbenchTab(normalized, opts);
      if (window.__AGContextMeter?.relayoutForSidecar && typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => {
          try { window.__AGContextMeter?.relayoutForSidecar?.(); } catch { }
        });
      }
    }
  }

  function render() {
    if (state.data?.settings) {
      if (!state.langInitialized && typeof state.data.settings.panelLanguage === 'string') {
        const pl = state.data.settings.panelLanguage;
        state.lang = pl === 'zh-TW' ? 'zh-TW' : (pl === 'en' ? 'en' : 'zh');
        state.langInitialized = true;
      }
      if (!state.paletteInitialized && typeof state.data.settings.uiPalette === 'string') {
        applyPalette(state.data.settings.uiPalette);
        state.paletteInitialized = true;
      }
      if (!state.autoRefreshInitialized && typeof state.data.settings.sidecarAutoRefresh === 'boolean') {
        state.autoRefresh = state.data.settings.sidecarAutoRefresh;
        state.autoRefreshInitialized = true;
        resetAutoTimer();
      }
      if (state.data.settings.themeMode === 'dark' || state.data.settings.themeMode === 'light') {
        document.documentElement.dataset.theme = state.data.settings.themeMode;
      }
    }
    applyStaticLabels();
    if (!state.data) return;
    if (window.__AGContextMeterLive && state.data.meta?.capabilities) {
      window.__AGContextMeterLive.capabilities = state.data.meta.capabilities;
    }
    renderHeaderStatus();
    renderConversationSelect();
    if (state.tab === 'settings') renderSettingsTab();
    syncTabSummaryPills();
  }

  async function refresh(force = false) {
    if (state.loading) return;
    state.loading = true;
    const btn = $('btn-refresh');
    btn?.classList.add('spin');
    try {
      const convId = state.manualConvId || getDefaultHostConversationId();
      const endpoint = force ? '/api/refresh' : '/api/overview';
      const lightweight = Boolean(state.embedReady && state.tab !== 'settings' && !force);
      const data = await api(endpoint, { conversationId: convId, lightweight });
      if (data?.lightweight && state.data) {
        state.data = {
          ...state.data,
          meta: data.meta || state.data.meta,
          conversations: Array.isArray(data.conversations) ? data.conversations : state.data.conversations,
          selectedConversationId: data.selectedConversationId ?? state.data.selectedConversationId,
          errors: data.errors || state.data.errors,
          lightweight: true
        };
      } else {
        state.data = data;
      }
      render();
      if (!state.embedReady) {
        void ensureEmbeddedMeterBooted().catch(() => {});
      } else {
        const nextRoute = state.manualConvId || data?.selectedConversationId || '';
        if (nextRoute && globalThis.__AGContextMeterSidecarRoute !== nextRoute && window.__AGContextMeter?.setSidecarRoute) {
          window.__AGContextMeter.setSidecarRoute(nextRoute);
        }
        if (force && window.__AGContextMeter?.refreshAllForSidecar) {
          await window.__AGContextMeter.refreshAllForSidecar(true);
        }
        syncTabSummaryPills();
      }
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      state.loading = false;
      btn?.classList.remove('spin');
    }
  }

  function resetAutoTimer() {
    if (state.timerId) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
    if (state.autoRefresh) {
      state.timerId = setInterval(() => refresh(false), 25000);
    }
  }

  function bindEvents() {
    document.querySelectorAll('.wb-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextTab = btn.getAttribute('data-tab');
        if (!nextTab) return;
        applyActiveTabUi(nextTab);
      });
    });

    $('btn-palette-toggle')?.addEventListener('click', () => {
      const nextPal = state.palette === 'cobalt' ? 'native' : 'cobalt';
      const prevPal = state.palette;
      state.paletteInitialized = true;
      applyPalette(nextPal);
      if (state.tab === 'settings') renderSettingsTab();
      void saveSetting({ uiPalette: nextPal }, {
        syncEmbedded: false,
        revertFn: () => {
          applyPalette(prevPal);
          if (state.tab === 'settings') renderSettingsTab();
        }
      });
    });

    $('btn-hot-inject')?.addEventListener('click', async () => {
      try {
        await api('/api/hot-inject', {});
        toast(t('hotInjected'), 'ok');
        await refresh(false);
      } catch (err) {
        toast(err.message, 'error');
      }
    });

    $('btn-refresh')?.addEventListener('click', () => refresh(true));

    // Legacy compatibility bindings for Sidecar persistence hooks (#btn-lang, #btn-auto)
    $('btn-lang')?.addEventListener('click', () => {
      const prevLang = state.lang;
      const prevMapped = prevLang === 'en' ? 'en' : (prevLang === 'zh-TW' ? 'zh-TW' : 'zh-CN');
      state.lang = state.lang === 'en' ? 'zh' : 'en';
      state.langInitialized = true;
      const mapped = state.lang === 'en' ? 'en' : (state.lang === 'zh-TW' ? 'zh-TW' : 'zh-CN');
      try { void window.__AGContextMeter?.setPanelLanguage?.(mapped, { persist: false }); } catch { }
      render();
      void saveSetting({ panelLanguage: mapped }, {
        syncEmbedded: false,
        revertFn: () => {
          state.lang = prevLang;
          try { void window.__AGContextMeter?.setPanelLanguage?.(prevMapped, { persist: false }); } catch { }
          render();
        }
      });
    });

    $('btn-auto')?.addEventListener('click', () => {
      const prevAuto = state.autoRefresh;
      state.autoRefresh = !state.autoRefresh;
      state.autoRefreshInitialized = true;
      applyStaticLabels();
      resetAutoTimer();
      void saveSetting({ sidecarAutoRefresh: state.autoRefresh }, {
        syncEmbedded: false,
        revertFn: () => {
          state.autoRefresh = prevAuto;
          applyStaticLabels();
          resetAutoTimer();
        }
      });
    });

    $('btn-follow-focus')?.addEventListener('click', () => {
      state.manualConvId = null;
      const sel = $('conv-select');
      if (sel) sel.value = '';
      const hostRoute = state.data?.meta?.activeHostRoute || state.data?.conversations?.[0]?.id || '';
      if (hostRoute && window.__AGContextMeter?.setSidecarRoute) {
        try { window.__AGContextMeter.setSidecarRoute(hostRoute); } catch { }
      }
      renderHeaderStatus();
      refresh(false);
    });

    $('conv-select')?.addEventListener('change', (ev) => {
      const nextId = ev.target.value || null;
      state.manualConvId = nextId;
      const resolvedId = nextId || state.data?.selectedConversationId || '';
      if (window.__AGContextMeter?.setSidecarRoute) {
        try { window.__AGContextMeter.setSidecarRoute(resolvedId); } catch { }
      }
      renderHeaderStatus();
      refresh(false);
    });

    window.addEventListener('ag-sidecar-panel-change', (ev) => {
      const detail = ev?.detail || {};
      const mapped = detail.v1Tab || mapLegacyTabName(detail.panel, detail.contextSubTab);
      const keepEmbed = Boolean(detail.keepEmbed);
      if (mapped && ['overview', 'context', 'quota', 'usage', 'settings'].includes(mapped)) {
        if (state.tab !== mapped || keepEmbed) {
          setOuterTabHighlight(mapped, { keepEmbed });
          if (mapped === 'settings' && !keepEmbed) renderSettingsTab();
        }
      }
    });

    let resizeTimerId = null;
    const scheduleSidecarRelayout = () => {
      if (resizeTimerId) clearTimeout(resizeTimerId);
      resizeTimerId = setTimeout(() => {
        resizeTimerId = null;
        if (state.embedReady && state.tab !== 'settings' && window.__AGContextMeter?.relayoutForSidecar) {
          try { window.__AGContextMeter.relayoutForSidecar(); } catch { }
        }
      }, 60);
    };
    window.addEventListener('resize', scheduleSidecarRelayout);
    if (typeof ResizeObserver === 'function') {
      try {
        const ro = new ResizeObserver(scheduleSidecarRelayout);
        const appEl = $('app') || document.body;
        if (appEl) ro.observe(appEl);
      } catch { }
    }
  }

  syncTheme();
  applyPalette(state.palette);
  window.addEventListener('message', (ev) => {
    const msg = ev?.data;
    if (!msg || typeof msg !== 'object') return;
    if (msg.type === 'theme-change') {
      const themeType = msg.payload?.themeType || msg.themeType || null;
      syncTheme(themeType);
      return;
    }
    if (msg.type === 'ag-sidecar-sync-view') {
      const nextCid = typeof msg.conversationId === 'string' && msg.conversationId.trim() ? msg.conversationId.trim() : null;
      if (nextCid && nextCid !== state.manualConvId) {
        state.manualConvId = nextCid;
        const sel = $('conv-select');
        if (sel && Array.from(sel.options || []).some((o) => o.value === nextCid)) {
          sel.value = nextCid;
        }
        try { window.__AGContextMeter?.setSidecarRoute?.(nextCid); } catch { }
      }
      const nextTab = mapLegacyTabName(msg.tab, msg.contextSubTab);
      applyActiveTabUi(nextTab, { subTab: msg.contextSubTab || null });
      try { window.__AGContextMeter?.relayoutForSidecar?.(); } catch { }
    }
  });
  new MutationObserver(() => syncTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'class'] });
  try {
    window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change', () => syncTheme());
  } catch { }
  installSidecarEmbedGlobals();
  bindEvents();
  applyStaticLabels();
  refresh(false).then(() => ensureEmbeddedMeterBooted().catch(() => {}));
  resetAutoTimer();
  state.summaryTimerId = setInterval(() => {
    if (!document.hidden) syncTabSummaryPills();
  }, 2000);
})();
