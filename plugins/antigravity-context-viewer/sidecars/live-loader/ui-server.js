'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { EventEmitter } = require('events');
const { spawn, spawnSync } = require('child_process');
const { pathToFileURL } = require('url');

const MAX_CLIPBOARD_BYTES = 2 * 1024 * 1024;

function buildMacClipboardEnv(baseEnv = process.env) {
  const env = { ...baseEnv };
  if (!/utf-?8/i.test(env.LC_ALL || '')) delete env.LC_ALL;
  if (!/utf-?8/i.test(env.LC_CTYPE || '')) env.LC_CTYPE = 'UTF-8';
  if (!/utf-?8/i.test(env.LANG || '')) env.LANG = 'en_US.UTF-8';
  return env;
}

function getClipboardCommands(platform = process.platform, env = process.env) {
  if (platform === 'darwin') {
    return [{ cmd: 'pbcopy', args: [], env: buildMacClipboardEnv(env) }];
  }
  if (platform === 'win32') {
    return [
      {
        cmd: 'powershell.exe',
        args: [
          '-NoProfile',
          '-NonInteractive',
          '-Command',
          '[Console]::InputEncoding = [System.Text.Encoding]::UTF8; Set-Clipboard -Value ([Console]::In.ReadToEnd())'
        ],
        env
      },
      { cmd: 'clip.exe', args: [], env }
    ];
  }
  const cmds = [];
  if (env?.WAYLAND_DISPLAY) {
    cmds.push({ cmd: 'wl-copy', args: [], env });
  }
  cmds.push(
    { cmd: 'xclip', args: ['-selection', 'clipboard'], env },
    { cmd: 'xsel', args: ['--clipboard', '--input'], env }
  );
  if (!env?.WAYLAND_DISPLAY) {
    cmds.push({ cmd: 'wl-copy', args: [], env });
  }
  return cmds;
}

function writeSystemClipboard(text, {
  platform = process.platform,
  env = process.env,
  spawnSyncImpl = spawnSync,
  timeoutMs = 3000
} = {}) {
  if (typeof text !== 'string') {
    throw new Error('Clipboard text must be a string');
  }
  if (text.length === 0) {
    return { ok: true, method: 'noop' };
  }
  if (Buffer.byteLength(text, 'utf8') > MAX_CLIPBOARD_BYTES) {
    throw new Error('Clipboard payload exceeds 2 MiB limit');
  }
  const commands = getClipboardCommands(platform, env);
  let lastError = 'No system clipboard utility available';
  for (const spec of commands) {
    const res = spawnSyncImpl(spec.cmd, spec.args, {
      input: text,
      encoding: 'utf8',
      env: spec.env,
      stdio: ['pipe', 'ignore', 'ignore'],
      timeout: timeoutMs,
      windowsHide: true
    });
    if (res && !res.error && res.status === 0) {
      return { ok: true, method: spec.cmd };
    }
    if (res?.error) {
      lastError = res.error.message || String(res.error);
    } else {
      lastError = `${spec.cmd} exited with status ${res?.status ?? 'unknown'}`;
    }
  }
  throw new Error(lastError);
}

const PLUGIN_ROOT = path.resolve(__dirname, '..', '..');
const LOADER_DIR = __dirname;
const UUID_RE = /^[a-f\d-]{36}$/i;
const LS_RPC_ALLOWLIST = new Set([
  'GetCascadeTrajectoryGeneratorMetadata',
  'GetCascadeTrajectorySteps',
  'GetUserStatus',
  'GetAvailableModels',
  'GetAllCascadeTrajectories',
  'RetrieveUserQuotaSummary',
  'CheckDevToolsActivePort'
]);

async function loadSidecarSdk() {
  try {
    return await import('sidecar_sdk');
  } catch (err) {
    const fallbackPath = path.join(
      os.homedir(),
      '.gemini',
      'antigravity',
      'lib',
      'node_modules',
      'sidecar_sdk',
      'index.mjs'
    );
    if (fs.existsSync(fallbackPath)) {
      return await import(pathToFileURL(fallbackPath).href);
    }
    throw err;
  }
}

function readPackageVersion() {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, 'package.json'), 'utf8'));
    return pkg.version || '0.9.20';
  } catch {
    return '0.9.20';
  }
}

function listRecentConversations(agDir, limit = 12) {
  const dir = path.resolve(agDir || path.join(os.homedir(), '.gemini', 'antigravity'));
  const convDir = path.join(dir, 'conversations');
  if (!fs.existsSync(convDir)) return [];
  try {
    const byId = new Map();
    for (const name of fs.readdirSync(convDir)) {
      const m = name.match(/^([a-f\d-]{36})\.(pb|db)$/i);
      if (!m) continue;
      const full = path.join(convDir, name);
      try {
        const st = fs.statSync(full);
        if (!st.isFile()) continue;
        const key = m[1].toLowerCase();
        const prev = byId.get(key);
        if (!prev || st.mtimeMs > prev.mtimeMs) {
          byId.set(key, {
            id: m[1],
            mtimeMs: st.mtimeMs,
            sizeBytes: st.size,
            title: null
          });
        }
      } catch { }
    }
    const rows = Array.from(byId.values());
    rows.sort((a, b) => b.mtimeMs - a.mtimeMs);
    return rows.slice(0, limit);
  } catch {
    return [];
  }
}

function sanitizePlanMeta(plan) {
  if (!plan || typeof plan !== 'object') return null;
  const copy = { ...plan };
  delete copy.email;
  delete copy.cascadeModelConfigs;
  delete copy.availableModelDetails;
  return copy;
}

function sanitizeTokensPayload(tokens) {
  if (!tokens || typeof tokens !== 'object') return null;
  return {
    version: tokens.version || null,
    updatedAt: tokens.updatedAt || null,
    firstUseDate: tokens.firstUseDate || null,
    summary: tokens.summary || null,
    sources: tokens.sources || null,
    planStatus: sanitizePlanMeta(tokens.planStatus),
    speedRecords: Array.isArray(tokens.speedRecords) ? tokens.speedRecords.slice(-12) : [],
    recentModelUsageCount: Array.isArray(tokens.recentModelUsage) ? tokens.recentModelUsage.length : 0
  };
}

function sanitizeUnlockPayload(unlock) {
  if (!unlock || typeof unlock !== 'object') return null;
  return {
    status: unlock.status || 'unknown',
    mode: unlock.configuredMode || unlock.mode || null,
    configuredMode: unlock.configuredMode || null,
    limit: unlock.configuredLimitTokens ?? unlock.limit ?? unlock.gate3a?.limit ?? null,
    configuredLimitTokens: unlock.configuredLimitTokens ?? null,
    dynamicExpr: unlock.dynamicExpr || null,
    arch: unlock.arch || null,
    format: unlock.format || null,
    reason: unlock.reason || null,
    targetPath: unlock.targetPath || null,
    isPlatformSupported: unlock.isPlatformSupported !== false
  };
}

function sanitizeSettingsPayload(settings) {
  if (!settings || typeof settings !== 'object') return null;
  return {
    panelLanguage: settings.panelLanguage || 'zh-CN',
    panelLanguageExplicit: settings.panelLanguageExplicit === true,
    themeMode: settings.themeMode || null,
    uiPalette: settings.uiPalette === 'cobalt' ? 'cobalt' : 'native',
    customColors: settings.customColors || null,
    heatPreset: settings.heatPreset || null,
    sidecarAutoRefresh: settings.sidecarAutoRefresh !== false,
    showCliButton: settings.showCliButton === true,
    topbarItemsConfig: settings.topbarItemsConfig || { order: ['quota', 'context', 'speed', 'tokens', 'cli'], hidden: ['cli'] },
    showComposerQuotaSummary: settings.showComposerQuotaSummary !== false,
    progressBarSemantics: settings.progressBarSemantics === 'remaining' ? 'remaining' : 'used',
    showInLeftSidebar: settings.showInLeftSidebar !== false,
    composerBarPosition: (settings.composerBarPosition === 'below' || settings.composerBarPosition === 'inline') ? settings.composerBarPosition : 'inline',
    composerBarFontSize: Number.isFinite(Number(settings.composerBarFontSize)) ? Math.round(Math.max(9, Math.min(16, Number(settings.composerBarFontSize))) * 2) / 2 : 12,
    composerBarItemsConfig: settings.composerBarItemsConfig || { order: ['status', 'speed', 'tokens', 'context', 'quota'], hidden: [] },
    autoQuotaRefreshEnabled: settings.autoQuotaRefreshEnabled === true,
    autoQuotaRefreshIntervalMin: [15, 30, 60].includes(Number(settings.autoQuotaRefreshIntervalMin)) ? Number(settings.autoQuotaRefreshIntervalMin) : 30,
    directBackupAccountQuotaQueryEnabled: settings.directBackupAccountQuotaQueryEnabled === true,
    showTurnFooterStats: settings.showTurnFooterStats !== false,
    nextPromptEnabled: settings.nextPromptEnabled === true,
    topbarMode: settings.topbarMode || 'full',
    quotaBadgeWindowMode: ['auto', '5h', 'weekly', 'both'].includes(settings.quotaBadgeWindowMode) ? settings.quotaBadgeWindowMode : 'auto',
    panelDockMode: settings.panelDockMode || 'popover',
    contextScopeMode: settings.contextScopeMode || 'unified',
    contextUnifiedPreference: settings.contextUnifiedPreference || { mode: 'default', limitTokens: null },
    updatedAt: settings.updatedAt || ''
  };
}

function sanitizeAutostartPayload(status) {
  if (!status || typeof status !== 'object') return null;
  return {
    supported: status.supported !== false,
    enabled: Boolean(status.enabled),
    platform: status.platform || process.platform,
    kind: status.kind || null,
    method: status.method || status.kind || null,
    reason: status.reason || null
  };
}

function sanitizeSidecarStatus(status) {
  if (!status || typeof status !== 'object') return null;
  return {
    installed: Boolean(status.installed),
    scriptExists: Boolean(status.scriptExists),
    sidecarDir: status.sidecarDir || null,
    logsDir: status.logsDir || null,
    runtimeLog: status.runtimeLog
      ? {
          path: status.runtimeLog.path || null,
          tail: Array.isArray(status.runtimeLog.tail) ? status.runtimeLog.tail.slice(-20) : []
        }
      : null
  };
}

function createDefaultDeps() {
  const localApi = require(path.join(PLUGIN_ROOT, 'local-api'));
  const collector = require(path.join(PLUGIN_ROOT, 'meter-collector'));
  const cli = require(path.join(PLUGIN_ROOT, 'cli'));
  const sidecarLive = require(path.join(PLUGIN_ROOT, 'sidecar-live'));
  const asarEngine = require(path.join(PLUGIN_ROOT, 'asar-engine'));
  const liveHost = require(path.join(PLUGIN_ROOT, 'live-host'));
  const modulesConfig = require(path.join(PLUGIN_ROOT, 'modules-config'));
  let autostart = null;
  try {
    autostart = require(path.join(PLUGIN_ROOT, 'autostart'));
  } catch { }
  return {
    localApi,
    collector,
    cli,
    sidecarLive,
    asarEngine,
    liveHost,
    modulesConfig,
    autostart
  };
}

function createUiHandlers(options = {}) {
  const deps = options.deps || createDefaultDeps();
  const originCache = { origin: null, origins: [], checkedAt: 0 };
  const liveWindowCache = { value: null, checkedAt: 0 };
  const internalSecret = crypto.randomBytes(16).toString('hex');
  const liveAllowedOrigins = new Set(['https://127.0.0.1:0']);
  let livePrimaryOrigin = 'https://127.0.0.1:0';
  let cachedLiveHandler = null;

  async function getLiveWindowSnapshot(force = false) {
    if (!force && liveWindowCache.value && (Date.now() - liveWindowCache.checkedAt) < 15000) {
      return liveWindowCache.value;
    }
    const snapshot = await deps.cli.queryLiveWindow().catch(err => ({
      running: false,
      cdpEnabled: false,
      error: err?.message || String(err)
    }));
    liveWindowCache.value = snapshot;
    liveWindowCache.checkedAt = Date.now();
    return snapshot;
  }

  async function resolveLiveOrigin(requestedOrigin, liveWindow, force = false) {
    const normalize = deps.localApi.normalizeLoopbackOrigin;
    const explicit = normalize(requestedOrigin);
    if (explicit) return { origin: explicit, origins: [explicit], connectionError: null };

    const fromWindow = normalize(liveWindow?.origin);
    if (fromWindow) {
      originCache.origin = fromWindow;
      originCache.origins = Array.isArray(liveWindow?.origins) && liveWindow.origins.length
        ? liveWindow.origins
        : [fromWindow];
      originCache.checkedAt = Date.now();
      return { origin: originCache.origin, origins: originCache.origins, connectionError: null };
    }

    if (!force && originCache.origin && Date.now() - originCache.checkedAt < 15000) {
      return { origin: originCache.origin, origins: originCache.origins, connectionError: null };
    }

    try {
      const connectOpts = {
        ...(options.agDir ? { agDir: options.agDir } : {}),
        ...(!liveWindow?.cdpEnabled ? { preferEnvLs: true } : {})
      };
      const api = await deps.localApi.connect(connectOpts);
      const connectedOrigin = normalize(api?.origin);
      const origins = Array.isArray(api?.origins) && api.origins.length
        ? api.origins
        : (connectedOrigin ? [connectedOrigin] : []);
      originCache.origin = connectedOrigin;
      originCache.origins = origins;
      originCache.checkedAt = Date.now();
      return { origin: connectedOrigin, origins, connectionError: null, api };
    } catch (err) {
      originCache.origin = null;
      originCache.origins = [];
      originCache.checkedAt = 0;
      return {
        origin: null,
        origins: [],
        connectionError: err?.message || String(err)
      };
    }
  }

  async function resolveConversations(api, agDir) {
    const list = listRecentConversations(agDir, 15);
    if (api && typeof api.call === 'function') {
      try {
        const res = await Promise.race([
          api.call('GetAllCascadeTrajectories', {}),
          new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 1500))
        ]);
        const summaries = res?.trajectorySummaries;
        if (summaries && typeof summaries === 'object') {
          const byId = new Map(list.map(item => [item.id.toLowerCase(), item]));
          for (const [id, info] of Object.entries(summaries)) {
            if (!UUID_RE.test(id)) continue;
            const key = id.toLowerCase();
            const title = typeof info?.summary === 'string' ? info.summary.trim() : null;
            const modTs = info?.lastModifiedTime ? new Date(info.lastModifiedTime).getTime() : NaN;
            if (byId.has(key)) {
              const row = byId.get(key);
              if (title) row.title = title;
              if (Number.isFinite(modTs) && modTs > row.mtimeMs) row.mtimeMs = modTs;
            } else {
              const row = {
                id,
                mtimeMs: Number.isFinite(modTs) ? modTs : 0,
                sizeBytes: 0,
                title: title || null
              };
              list.push(row);
              byId.set(key, row);
            }
          }
          list.sort((a, b) => b.mtimeMs - a.mtimeMs);
        }
      } catch { }
    }
    return list.slice(0, 15);
  }

  function readInstallMarker() {
    try {
      const stateDir = deps.asarEngine?.getStateDir?.();
      if (!stateDir) return null;
      const instPath = path.join(stateDir, 'installation.json');
      if (!fs.existsSync(instPath)) return null;
      const raw = JSON.parse(fs.readFileSync(instPath, 'utf8'));
      return {
        meterVersion: raw.meterVersion || null,
        antigravityVersion: raw.version || null,
        installedAt: raw.installedAt || null
      };
    } catch {
      return null;
    }
  }

  async function buildOverview(data = {}) {
    const force = Boolean(data?.force);
    const lightweight = Boolean(data?.lightweight) && !force;
    const agDir = options.agDir || process.env.AG_DIR || path.join(os.homedir(), '.gemini', 'antigravity');
    const liveWindow = await getLiveWindowSnapshot(force);
    const conn = await resolveLiveOrigin(data?.origin, liveWindow, force);
    const origin = conn.origin;
    const apiClient = conn.api || (origin ? await deps.localApi.connect({ origin }).catch(() => null) : null);
    const conversations = await resolveConversations(apiClient, agDir);
    const requestedConvId = typeof data?.conversationId === 'string' && UUID_RE.test(data.conversationId.trim())
      ? data.conversationId.trim()
      : null;
    const liveRouteHint = typeof liveWindow?.route === 'string' && UUID_RE.test(liveWindow.route.trim())
      ? liveWindow.route.trim()
      : null;
    const sidecarCfg = typeof options.getSidecarConfig === 'function' ? options.getSidecarConfig() : null;
    const sidecarConvHint = typeof sidecarCfg?.conversationId === 'string' && UUID_RE.test(sidecarCfg.conversationId.trim())
      ? sidecarCfg.conversationId.trim()
      : null;
    const selectedConversationId = requestedConvId || liveRouteHint || sidecarConvHint || conversations[0]?.id || null;

    const errors = {};
    if (conn.connectionError) errors.connection = conn.connectionError;

    const portFileMeta = typeof deps.localApi?.resolveDevToolsActivePortPath === 'function'
      ? deps.localApi.resolveDevToolsActivePortPath()
      : null;

    const meta = {
      pluginVersion: readPackageVersion(),
      generatedAt: new Date().toISOString(),
      origin,
      origins: conn.origins,
      antigravityRunning: Boolean(liveWindow?.running || origin),
      cdpEnabled: Boolean(liveWindow?.cdpEnabled),
      cdpPort: liveWindow?.cdpPort || null,
      cdpPortFileSource: portFileMeta?.source || null,
      cdpReason: liveWindow?.reason || (liveWindow?.cdpEnabled ? 'connected' : (liveWindow?.running ? 'cdp_disabled' : 'not_running')),
      pageFound: Boolean(liveWindow?.pageFound),
      topbarActive: Boolean(liveWindow?.active),
      topbarVersion: liveWindow?.version || null,
      activeHostRoute: liveRouteHint || sidecarConvHint || null,
      capabilities: deps.liveHost?.LIVE_CAPABILITIES || null
    };

    if (lightweight) {
      return {
        ok: true,
        lightweight: true,
        meta,
        conversations,
        selectedConversationId,
        errors
      };
    }

    const [sessionRes, quotaRes, tokensRes, unlockRes] = await Promise.allSettled([
      origin && selectedConversationId
        ? deps.collector.collect(origin, selectedConversationId, { force })
        : Promise.resolve(null),
      origin
        ? deps.collector.fetchQuotaSnapshotFromHost({ origin, force })
        : Promise.resolve(null),
      deps.collector.collectTokenHistoryAsync({ force }),
      deps.collector.getContextUnlockStatus
        ? deps.collector.getContextUnlockStatus(undefined, { skipSha256: true, forceRefresh: force })
        : Promise.resolve(null)
    ]);

    let session = null;
    if (sessionRes.status === 'fulfilled') {
      session = sessionRes.value;
    } else {
      errors.session = sessionRes.reason?.message || String(sessionRes.reason);
    }

    let quota = null;
    if (quotaRes.status === 'fulfilled') {
      const qv = quotaRes.value;
      quota = qv
        ? {
            ok: Boolean(qv.ok),
            error: qv.error || null,
            planTierSummary: sanitizePlanMeta(qv.planTierSummary),
            snapshot: qv.snapshot || null
          }
        : null;
      if (quota && !quota.ok && quota.error) errors.quota = quota.error;
    } else {
      errors.quota = quotaRes.reason?.message || String(quotaRes.reason);
    }

    let tokens = null;
    if (tokensRes.status === 'fulfilled') {
      tokens = sanitizeTokensPayload(tokensRes.value);
    } else {
      errors.tokens = tokensRes.reason?.message || String(tokensRes.reason);
    }

    let unlock = null;
    if (unlockRes.status === 'fulfilled') {
      unlock = sanitizeUnlockPayload(unlockRes.value);
    } else {
      errors.unlock = unlockRes.reason?.message || String(unlockRes.reason);
    }

    let settings = null;
    try {
      settings = sanitizeSettingsPayload(deps.collector.getPluginSettings({ agDir: options.agDir }));
    } catch (err) {
      errors.settings = err?.message || String(err);
    }

    let sidecar = null;
    try {
      sidecar = sanitizeSidecarStatus(deps.sidecarLive.getSidecarPluginStatus());
    } catch (err) {
      errors.sidecar = err?.message || String(err);
    }

    let autostart = null;
    try {
      autostart = deps.autostart?.getAutostartStatus
        ? sanitizeAutostartPayload(deps.autostart.getAutostartStatus())
        : null;
    } catch (err) {
      errors.autostart = err?.message || String(err);
    }

    const installMarker = readInstallMarker();

    return {
      ok: true,
      meta: {
        ...meta,
        installMarker
      },
      conversations,
      selectedConversationId,
      session,
      quota,
      tokens,
      unlock,
      settings,
      sidecar,
      autostart,
      errors
    };
  }

  async function handleHotInject() {
    const res = await deps.sidecarLive.tickSidecarLive({
      forceInject: true
    });
    liveWindowCache.checkedAt = 0;
    return {
      ok: true,
      result: res
    };
  }

  function handleSaveSettings(data = {}) {
    const patch = {};
    if (typeof data.topbarMode === 'string' && ['full', 'compact', 'hidden'].includes(data.topbarMode)) {
      patch.topbarMode = data.topbarMode;
      patch.hideTopbar = data.topbarMode === 'hidden';
    }
    if (typeof data.quotaBadgeWindowMode === 'string' && ['auto', '5h', 'weekly', 'both'].includes(data.quotaBadgeWindowMode)) {
      patch.quotaBadgeWindowMode = data.quotaBadgeWindowMode;
    }
    if (typeof data.showCliButton === 'boolean') patch.showCliButton = data.showCliButton;
    if (typeof data.showComposerQuotaSummary === 'boolean') patch.showComposerQuotaSummary = data.showComposerQuotaSummary;
    if (typeof data.showInLeftSidebar === 'boolean') patch.showInLeftSidebar = data.showInLeftSidebar;
    if (typeof data.composerBarPosition === 'string' && ['inline', 'below'].includes(data.composerBarPosition)) {
      patch.composerBarPosition = data.composerBarPosition;
    }
    if (typeof data.progressBarSemantics === 'string' && ['used', 'remaining'].includes(data.progressBarSemantics)) {
      patch.progressBarSemantics = data.progressBarSemantics;
    }
    if (data.composerBarFontSize !== undefined && Number.isFinite(Number(data.composerBarFontSize))) {
      patch.composerBarFontSize = Math.round(Math.max(9, Math.min(16, Number(data.composerBarFontSize))) * 2) / 2;
    }
    if (data.topbarItemsConfig && typeof data.topbarItemsConfig === 'object' && !Array.isArray(data.topbarItemsConfig)) {
      patch.topbarItemsConfig = data.topbarItemsConfig;
    }
    if (data.composerBarItemsConfig && typeof data.composerBarItemsConfig === 'object' && !Array.isArray(data.composerBarItemsConfig)) {
      patch.composerBarItemsConfig = data.composerBarItemsConfig;
    }
    if (typeof data.autoQuotaRefreshEnabled === 'boolean') {
      patch.autoQuotaRefreshEnabled = data.autoQuotaRefreshEnabled;
    }
    if (data.autoQuotaRefreshIntervalMin !== undefined && [15, 30, 60].includes(Number(data.autoQuotaRefreshIntervalMin))) {
      patch.autoQuotaRefreshIntervalMin = Number(data.autoQuotaRefreshIntervalMin);
    }
    if (typeof data.directBackupAccountQuotaQueryEnabled === 'boolean') {
      patch.directBackupAccountQuotaQueryEnabled = data.directBackupAccountQuotaQueryEnabled;
    }
    if (typeof data.showTurnFooterStats === 'boolean') patch.showTurnFooterStats = data.showTurnFooterStats;
    if (typeof data.nextPromptEnabled === 'boolean') patch.nextPromptEnabled = data.nextPromptEnabled;
    if (typeof data.sidecarAutoRefresh === 'boolean') patch.sidecarAutoRefresh = data.sidecarAutoRefresh;
    if (typeof data.themeMode === 'string' && ['auto', 'light', 'dark'].includes(data.themeMode)) {
      patch.themeMode = data.themeMode;
    }
    if (typeof data.uiPalette === 'string' && ['native', 'cobalt'].includes(data.uiPalette)) {
      patch.uiPalette = data.uiPalette;
    }
    if (typeof data.panelLanguage === 'string' && ['zh-CN', 'zh-TW', 'en'].includes(data.panelLanguage)) {
      patch.panelLanguage = data.panelLanguage;
    }
    if (Object.keys(patch).length === 0) {
      throw new Error('缺少有效的设置字段');
    }
    const res = deps.collector.savePluginSettings(patch, { agDir: options.agDir });
    if (res && res.ok === false) {
      throw new Error(res.error || '保存设置失败');
    }
    return {
      ok: true,
      settings: sanitizeSettingsPayload(deps.collector.getPluginSettings({ agDir: options.agDir }))
    };
  }

  function ensureLiveHandler(originCandidates = []) {
    const normalize = deps.localApi?.normalizeLoopbackOrigin || (v => v);
    for (const raw of originCandidates) {
      const norm = normalize(raw);
      if (norm) {
        liveAllowedOrigins.add(norm);
        if (livePrimaryOrigin === 'https://127.0.0.1:0') {
          livePrimaryOrigin = norm;
          cachedLiveHandler = null;
        }
      }
    }
    if (!cachedLiveHandler) {
      const liveHostMod = deps.liveHost || require(path.join(PLUGIN_ROOT, 'live-host'));
      cachedLiveHandler = liveHostMod.createLiveRequestHandler({
        api: { origin: livePrimaryOrigin, origins: Array.from(liveAllowedOrigins) },
        secret: internalSecret,
        agDir: options.agDir || null,
        getAllowedOrigins: () => Array.from(liveAllowedOrigins),
        managed: true
      });
    }
    return cachedLiveHandler;
  }

  async function handleLiveRoute(data = {}) {
    const liveHostMod = deps.liveHost || require(path.join(PLUGIN_ROOT, 'live-host'));
    const routePath = typeof data?.route === 'string' ? data.route.trim() : '';
    const allowed = Array.isArray(liveHostMod.ALLOWED_ROUTES) ? liveHostMod.ALLOWED_ROUTES : [];
    if (!routePath.startsWith('/') || routePath === '/shutdown' || !allowed.includes(routePath)) {
      throw new Error(`不允许的 live-host 路由: ${routePath || '(empty)'}`);
    }

    const conn = await resolveLiveOrigin(data?.origin, null, false);
    const callOrigin = conn.origin || livePrimaryOrigin || 'https://127.0.0.1:0';
    const handler = ensureLiveHandler([callOrigin, ...(conn.origins || [])]);

    const payloadJson = JSON.stringify(data?.body && typeof data.body === 'object' ? data.body : {});
    const req = new EventEmitter();
    req.method = 'POST';
    req.url = routePath;
    req.headers = {
      origin: callOrigin,
      'x-ag-context-token': internalSecret,
      'content-type': 'application/json'
    };
    req.destroy = () => {};

    let settled = false;
    const chunks = [];
    const headersMap = {};
    let resolveResponse;
    const responsePromise = new Promise(resolve => { resolveResponse = resolve; });
    const res = {
      statusCode: 200,
      setHeader(k, v) { headersMap[String(k).toLowerCase()] = v; },
      writeHead(code, hdrs) {
        this.statusCode = code;
        if (hdrs && typeof hdrs === 'object') {
          for (const [k, v] of Object.entries(hdrs)) this.setHeader(k, v);
        }
      },
      end(chunk) {
        if (chunk !== undefined && chunk !== null) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk), 'utf8'));
        if (!settled) {
          settled = true;
          resolveResponse(Buffer.concat(chunks).toString('utf8'));
        }
      }
    };

    const handlerPromise = Promise.resolve(handler(req, res));
    req.emit('data', Buffer.from(payloadJson, 'utf8'));
    req.emit('end');
    const [rawText] = await Promise.all([responsePromise, handlerPromise]);

    let parsed = null;
    if (rawText) {
      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = { ok: res.statusCode < 400, raw: rawText };
      }
    }
    if (res.statusCode >= 400) {
      throw new Error(parsed?.error || `HTTP ${res.statusCode}`);
    }
    return parsed || { ok: true };
  }

  async function handleLsRpc(data = {}) {
    const method = typeof data?.method === 'string' ? data.method.trim() : '';
    if (!LS_RPC_ALLOWLIST.has(method)) {
      throw new Error(`不允许的 Language Server RPC 方法: ${method || '(empty)'}`);
    }
    const conn = await resolveLiveOrigin(data?.origin, null, false);
    const apiClient = conn.api || (conn.origin
      ? await deps.localApi.connect({ origin: conn.origin })
      : await deps.localApi.connect(options.agDir ? { agDir: options.agDir } : undefined));
    const rpcBody = data?.body && typeof data.body === 'object' ? data.body : {};
    const result = await apiClient.call(method, rpcBody);
    return {
      ok: true,
      origin: apiClient?.origin || conn.origin || null,
      data: result
    };
  }

  function handleOpenExternal(data = {}) {
    const targetUrl = typeof data?.url === 'string' ? data.url.trim() : '';
    if (!/^(?:https:\/\/|http:\/\/127\.0\.0\.1(?::\d+)?(?:\/|$))/i.test(targetUrl)) {
      throw new Error('仅允许打开受信任的 https:// 或本地回环 URL');
    }
    try {
      if (process.platform === 'win32') {
        spawn('cmd.exe', ['/c', 'start', '', targetUrl], { detached: true, stdio: 'ignore' }).unref();
      } else if (process.platform === 'darwin') {
        spawn('open', [targetUrl], { detached: true, stdio: 'ignore' }).unref();
      } else {
        spawn('xdg-open', [targetUrl], { detached: true, stdio: 'ignore' }).unref();
      }
    } catch (err) {
      throw new Error(err?.message || '无法启动外部浏览器');
    }
    return { ok: true, url: targetUrl };
  }

  function handleClipboardWrite(data = {}) {
    return writeSystemClipboard(data?.text, {
      spawnSyncImpl: typeof options.deps?.spawnSync === 'function' ? options.deps.spawnSync : spawnSync
    });
  }

  return {
    buildOverview,
    handleHotInject,
    handleSaveSettings,
    handleLiveRoute,
    handleLsRpc,
    handleOpenExternal,
    handleClipboardWrite
  };
}

function jsonErrorResponse(ResponseCtor, err, status = 400) {
  return new ResponseCtor(
    JSON.stringify({ ok: false, error: err?.message || String(err) }),
    { status, contentType: 'application/json; charset=utf-8' }
  );
}

async function startSidecarUiServer(options = {}) {
  const sdk = typeof options.importSidecarSdk === 'function'
    ? await options.importSidecarSdk()
    : await loadSidecarSdk();
  const { SidecarApp, Response } = sdk;
  if (!SidecarApp || !Response) {
    throw new Error('sidecar_sdk 未导出 SidecarApp 或 Response');
  }

  const app = typeof options.createSidecarApp === 'function'
    ? options.createSidecarApp()
    : new SidecarApp();
  const handlers = createUiHandlers({
    ...options,
    getSidecarConfig: () => app?.config || options.sidecarConfig || null
  });
  const uiDir = options.uiDir || LOADER_DIR;

  app.page('/', () => fs.readFileSync(path.join(uiDir, 'index.html'), 'utf8'));
  app.page('/sidebar', () => fs.readFileSync(path.join(uiDir, 'index.html'), 'utf8'));
  app.api('/styles.css', () => new Response(
    fs.readFileSync(path.join(uiDir, 'styles.css'), 'utf8'),
    { contentType: 'text/css; charset=utf-8' }
  ), 'GET');
  app.api('/app.js', () => new Response(
    fs.readFileSync(path.join(uiDir, 'app.js'), 'utf8'),
    { contentType: 'application/javascript; charset=utf-8' }
  ), 'GET');
  app.api('/meter-core.js', () => new Response(
    fs.readFileSync(path.join(PLUGIN_ROOT, 'meter-core.js'), 'utf8'),
    { contentType: 'application/javascript; charset=utf-8' }
  ), 'GET');
  app.api('/meter-renderer.js', () => new Response(
    fs.readFileSync(path.join(PLUGIN_ROOT, 'meter-renderer.js'), 'utf8'),
    { contentType: 'application/javascript; charset=utf-8' }
  ), 'GET');

  const wrap = (fn) => async (data) => {
    try {
      return await fn(data || {});
    } catch (err) {
      return jsonErrorResponse(Response, err);
    }
  };

  app.api('/api/overview', wrap((data) => handlers.buildOverview(data)), 'POST');
  app.api('/api/refresh', wrap((data) => handlers.buildOverview({ ...data, force: true })), 'POST');
  app.api('/api/hot-inject', wrap(() => handlers.handleHotInject()), 'POST');
  app.api('/api/settings', wrap((data) => handlers.handleSaveSettings(data)), 'POST');
  app.api('/api/live', wrap((data) => handlers.handleLiveRoute(data)), 'POST');
  app.api('/api/ls-rpc', wrap((data) => handlers.handleLsRpc(data)), 'POST');
  app.api('/api/open-external', wrap((data) => handlers.handleOpenExternal(data)), 'POST');
  app.api('/api/clipboard', wrap((data) => handlers.handleClipboardWrite(data)), 'POST');

  const runResult = await Promise.resolve(app.run());
  const port = Number(options.webPort || process.env.ANTIGRAVITY_SIDECAR_WEB_PORT || runResult?.port || 0) || null;

  return {
    app,
    port,
    close: async () => {
      if (typeof runResult?.close === 'function') await runResult.close();
      else if (typeof app.close === 'function') await app.close();
      else if (typeof app.stop === 'function') await app.stop();
    }
  };
}

module.exports = {
  startSidecarUiServer,
  createUiHandlers,
  listRecentConversations,
  loadSidecarSdk,
  getClipboardCommands,
  writeSystemClipboard
};
