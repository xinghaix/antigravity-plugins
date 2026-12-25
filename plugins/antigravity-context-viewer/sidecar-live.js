'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');

const DEFAULT_PLUGIN_ID = 'antigravity-context-viewer';
const DEFAULT_SIDECAR_ID = 'live-loader';
const BOOT_POLL_MS = 250;
const FAST_POLL_MS = 600;
const IDLE_POLL_MS = 5000;
const ACTIVE_POLL_MS = 20000;
const HOT_INJECT_LOCK_TTL_MS = 12000;

function readPackageVersion() {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, 'package.json'), 'utf8'));
    return pkg.version || '0.9.17';
  } catch {
    return '0.9.17';
  }
}

function resolveSidecarPaths(options = {}) {
  const home = os.homedir();
  const pluginId = options.pluginId || DEFAULT_PLUGIN_ID;
  const sidecarId = options.sidecarId || DEFAULT_SIDECAR_ID;
  const configRoot = path.resolve(options.configRoot || path.join(home, '.gemini', 'config'));
  const appDataDir = path.resolve(options.appDataDir || path.join(home, '.gemini', 'antigravity'));
  const pluginDir = path.join(configRoot, 'plugins', pluginId);
  const sidecarDir = path.join(pluginDir, 'sidecars', sidecarId);
  const dataRoot = path.join(appDataDir, 'sidecar_data', pluginId, sidecarId);

  return {
    pluginId,
    sidecarId,
    configRoot,
    appDataDir,
    pluginDir,
    pluginManifestPath: path.join(pluginDir, 'plugin.json'),
    sidecarsRoot: path.join(pluginDir, 'sidecars'),
    sidecarDir,
    sidecarManifestPath: path.join(sidecarDir, 'sidecar.json'),
    logsDir: path.join(dataRoot, 'logs')
  };
}

function buildPluginManifest(options = {}) {
  return {
    name: options.pluginId || DEFAULT_PLUGIN_ID,
    displayName: 'Context Viewer (Auto-Loader)',
    version: readPackageVersion(),
    description: 'Automatically attaches antigravity-context-viewer live UI via CDP without patching app.asar.'
  };
}

function buildSidecarManifest(options = {}) {
  const scriptPath = path.resolve(options.scriptPath || path.join(__dirname, 'sidecar-live.js'));
  const command = options.nodePath || process.execPath;
  return {
    command,
    args: [scriptPath],
    env: {
      AG_SIDECAR_REV: String(options.rev ?? Date.now())
    },
    restart_policy: 'always',
    display_name: 'Context Viewer Auto-Loader',
    description: 'Watches Antigravity DevToolsActivePort and injects the context meter live panel via CDP on startup or window reload.'
  };
}

function installSidecarPlugin(options = {}) {
  const paths = resolveSidecarPaths(options);
  const pluginManifest = buildPluginManifest(options);
  const sidecarManifest = buildSidecarManifest(options);

  fs.mkdirSync(paths.sidecarDir, { recursive: true });
  fs.writeFileSync(paths.pluginManifestPath, JSON.stringify(pluginManifest, null, 2) + '\n', 'utf8');
  fs.writeFileSync(paths.sidecarManifestPath, JSON.stringify(sidecarManifest, null, 2) + '\n', 'utf8');

  return {
    ok: true,
    ...paths,
    pluginManifest,
    sidecarManifest
  };
}

function uninstallSidecarPlugin(options = {}) {
  const paths = resolveSidecarPaths(options);
  const removed = [];

  if (fs.existsSync(paths.sidecarDir)) {
    fs.rmSync(paths.sidecarDir, { recursive: true, force: true });
    removed.push(paths.sidecarDir);
  }

  try {
    if (fs.existsSync(paths.sidecarsRoot) && fs.readdirSync(paths.sidecarsRoot).length === 0) {
      fs.rmdirSync(paths.sidecarsRoot);
    }
  } catch {}

  try {
    if (fs.existsSync(paths.pluginDir)) {
      const entries = fs.readdirSync(paths.pluginDir);
      if (entries.every(name => name === 'plugin.json')) {
        if (fs.existsSync(paths.pluginManifestPath)) {
          fs.unlinkSync(paths.pluginManifestPath);
          removed.push(paths.pluginManifestPath);
        }
        fs.rmdirSync(paths.pluginDir);
        removed.push(paths.pluginDir);
      }
    }
  } catch {}

  return {
    ok: true,
    removed,
    ...paths
  };
}

function findLatestSidecarLog(logsDir) {
  if (!logsDir || !fs.existsSync(logsDir)) return null;
  try {
    const entries = fs.readdirSync(logsDir)
      .filter(f => f.endsWith('.log'))
      .map(f => {
        const full = path.join(logsDir, f);
        return { path: full, mtimeMs: fs.statSync(full).mtimeMs };
      })
      .sort((a, b) => b.mtimeMs - a.mtimeMs);
    if (!entries.length) return null;
    const latest = entries[0].path;
    const content = fs.readFileSync(latest, 'utf8');
    const lines = content.trim().split(/\r?\n/).filter(Boolean);
    return {
      path: latest,
      tail: lines.slice(-10)
    };
  } catch {
    return null;
  }
}

function getSidecarPluginStatus(options = {}) {
  const paths = resolveSidecarPaths(options);
  const pluginExists = fs.existsSync(paths.pluginManifestPath);
  const sidecarExists = fs.existsSync(paths.sidecarManifestPath);
  let pluginManifest = null;
  let sidecarManifest = null;
  let scriptExists = false;

  if (pluginExists) {
    try {
      pluginManifest = JSON.parse(fs.readFileSync(paths.pluginManifestPath, 'utf8'));
    } catch {}
  }
  if (sidecarExists) {
    try {
      sidecarManifest = JSON.parse(fs.readFileSync(paths.sidecarManifestPath, 'utf8'));
      const entry = Array.isArray(sidecarManifest?.args) ? sidecarManifest.args[0] : null;
      const resolvedEntry = entry ? path.resolve(paths.sidecarDir, entry) : null;
      scriptExists = Boolean(resolvedEntry && fs.existsSync(resolvedEntry));
    } catch {}
  }

  const latestLog = findLatestSidecarLog(paths.logsDir);

  return {
    installed: Boolean(pluginExists && sidecarExists),
    scriptExists,
    ...paths,
    pluginManifest,
    sidecarManifest,
    runtimeLog: latestLog
  };
}

function getBundleStamp(repoDir = __dirname) {
  try {
    return ['meter-core.js', 'meter-renderer.js', 'meter-collector.js', 'live-host.js', 'macos-binary-utils.js', 'meter-enhance.js', 'meter-context-unlock.js'].map(file => {
      const st = fs.statSync(path.join(repoDir, file));
      return `${file}:${st.size}:${Math.trunc(st.mtimeMs)}`;
    }).join('|');
  } catch {
    return null;
  }
}

function getBundleStampPath(stateDirOverride) {
  try {
    const dir = stateDirOverride || require('./asar-engine').getStateDir();
    return path.join(dir, '.live-bundle-stamp.json');
  } catch {
    return null;
  }
}

function readInjectedBundleStamp(origin, stateDirOverride) {
  try {
    const p = getBundleStampPath(stateDirOverride);
    if (!p || !fs.existsSync(p)) return null;
    const data = JSON.parse(fs.readFileSync(p, 'utf8'));
    if (origin && data.origin !== origin) return null;
    return data.stamp || null;
  } catch {
    return null;
  }
}

function writeInjectedBundleStamp(origin, stamp, stateDirOverride) {
  try {
    const p = getBundleStampPath(stateDirOverride);
    if (!p || !stamp) return;
    fs.writeFileSync(p, JSON.stringify({ origin: origin || null, stamp, updatedAt: Date.now() }), 'utf8');
  } catch {}
}

function readLiveSessionInfo(stateDirOverride = null) {
  try {
    const stateDir = stateDirOverride || require('./asar-engine').getStateDir();
    const statePath = path.join(stateDir, '.live-session.json');
    const legacyPath = path.join(__dirname, '.live-session.json');
    const liveSessionPath = fs.existsSync(statePath) ? statePath : legacyPath;
    if (!fs.existsSync(liveSessionPath)) return null;
    const info = JSON.parse(fs.readFileSync(liveSessionPath, 'utf8'));
    return info && typeof info === 'object' ? info : null;
  } catch {
    return null;
  }
}

function shouldTakeOverExternalBridge(existingInfo, options = {}) {
  if (!existingInfo || !existingInfo.pid) return false;
  const selfPid = options.selfPid !== undefined ? options.selfPid : process.pid;
  if (Number(existingInfo.pid) === Number(selfPid)) return false;

  const currentVersion = options.currentVersion !== undefined ? options.currentVersion : readPackageVersion();
  if (currentVersion && existingInfo.version && existingInfo.version !== currentVersion) {
    return true;
  }

  let expectedHostBuildId = options.expectedHostBuildId;
  if (expectedHostBuildId === undefined) {
    try {
      expectedHostBuildId = require('./modules-config').getHostCoreBuildId(__dirname);
    } catch {
      expectedHostBuildId = null;
    }
  }
  if (expectedHostBuildId && (!existingInfo.hostBuildId || existingInfo.hostBuildId !== expectedHostBuildId)) {
    return true;
  }

  const platform = options.platform || process.platform;
  const isCurrentElectronHelper = options.isElectronHelper !== undefined
    ? Boolean(options.isElectronHelper)
    : Boolean(process.versions && process.versions.electron);
  // macOS: Antigravity 内置 Sidecar 运行于 Antigravity Helper (与 Antigravity.app 同 TeamIdentifier)，
  // 主动接管外部独立 node 进程可避免 macOS「应用程序管理」TCC 拦截修改 .app 内核文件。
  if (platform === 'darwin' && isCurrentElectronHelper && !existingInfo.managedBySidecar && !existingInfo.isElectronHelper) {
    return true;
  }

  return false;
}

const HOT_RELOAD_MODULES = [
  './live-host',
  './meter-collector',
  './meter-core',
  './modules-config',
  './macos-binary-utils',
  './meter-enhance',
  './meter-context-unlock',
  './meter-rehydrate'
];

function createManagedBridgeController(deps = {}) {
  let activeBridge = null;
  const checkExternalAlive = deps.isBridgeAlive || (origin => require('./cli').isLiveBridgeAlive(origin));
  const useCustomBridgeCheck = typeof deps.isBridgeAlive === 'function' && typeof deps.readLiveSessionInfo !== 'function';
  const readSession = deps.readLiveSessionInfo || (() => (deps.startManagedBridge ? null : readLiveSessionInfo(deps.stateDir)));
  const checkPidAlive = deps.isPidAlive || isPidAlive;
  const takeoverOpts = deps.takeoverOptions || {};
  const startServer = deps.startManagedBridge || (({ origin, origins } = {}) => require('./live-host').startLiveHostServer({ origin, origins, managed: true, quiet: true }));

  const clearBackendRequireCache = () => {
    if (deps.startManagedBridge) return;
    for (const modName of HOT_RELOAD_MODULES) {
      try {
        delete require.cache[require.resolve(modName)];
      } catch {}
    }
  };

  const isManagedAlive = (origin) => {
    if (!activeBridge) return false;
    if (!origin) return true;
    return activeBridge.origin === origin || (Array.isArray(activeBridge.origins) && activeBridge.origins.includes(origin));
  };

  const isExternalBridgeReusable = (origin) => {
    if (!checkExternalAlive(origin)) return false;
    if (useCustomBridgeCheck) return true;
    const existing = readSession();
    if (existing && shouldTakeOverExternalBridge(existing, takeoverOpts)) {
      return false;
    }
    return true;
  };

  return {
    isManagedAlive,
    isExternalBridgeReusable,
    async ensure(origin, opts = {}, liveSnap = null) {
      if (opts?.reload && activeBridge) {
        try { await activeBridge.close(); } catch {}
        activeBridge = null;
        clearBackendRequireCache();
      }
      if (activeBridge && isManagedAlive(origin)) {
        return activeBridge;
      }
      if (activeBridge) {
        try { await activeBridge.close(); } catch {}
        activeBridge = null;
      }
      if (!opts?.reload && isExternalBridgeReusable(origin)) {
        return null;
      }
      if (opts?.reload) {
        clearBackendRequireCache();
      }
      const prevRaw = readSession();
      const selfPid = takeoverOpts.selfPid !== undefined ? takeoverOpts.selfPid : process.pid;
      const previousLiveInfo = (prevRaw && prevRaw.pid && Number(prevRaw.pid) !== Number(selfPid) && checkPidAlive(prevRaw.pid))
        ? prevRaw
        : null;
      activeBridge = await startServer({ origin, origins: liveSnap?.origins });
      return previousLiveInfo ? { ...activeBridge, previousLiveInfo } : activeBridge;
    },
    async close() {
      if (!activeBridge) return;
      const closing = activeBridge;
      activeBridge = null;
      try { await closing.close(); } catch {}
    }
  };
}

function isPidAlive(pid) {
  const n = Number(pid);
  if (!Number.isInteger(n) || n <= 0) return false;
  try {
    process.kill(n, 0);
    return true;
  } catch (err) {
    return err?.code === 'EPERM';
  }
}

function getHotInjectLockPath(stateDirOverride) {
  try {
    const dir = stateDirOverride || require('./asar-engine').getStateDir();
    return path.join(dir, '.hot-inject.lock');
  } catch {
    return null;
  }
}

function tryAcquireHotInjectLock(lockPath, origin) {
  if (!lockPath) return { acquired: true, release: () => {} };
  const payload = JSON.stringify({ pid: process.pid, origin: origin || null, startedAt: Date.now() });
  const tryCreate = () => {
    fs.mkdirSync(path.dirname(lockPath), { recursive: true });
    const fd = fs.openSync(lockPath, 'wx');
    try {
      fs.writeFileSync(fd, payload, 'utf8');
    } finally {
      fs.closeSync(fd);
    }
    return {
      acquired: true,
      release: () => {
        try {
          if (fs.existsSync(lockPath)) {
            const cur = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
            if (cur && cur.pid === process.pid) fs.unlinkSync(lockPath);
          }
        } catch {}
      }
    };
  };
  try {
    return tryCreate();
  } catch (err) {
    if (err?.code !== 'EEXIST') return { acquired: true, release: () => {} };
    try {
      const existing = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
      const ageMs = Date.now() - Number(existing?.startedAt || 0);
      const stale = !existing || !existing.pid || ageMs > HOT_INJECT_LOCK_TTL_MS || !isPidAlive(existing.pid);
      if (stale) {
        try { fs.unlinkSync(lockPath); } catch {}
        return tryCreate();
      }
    } catch {
      try { fs.unlinkSync(lockPath); } catch {}
      try { return tryCreate(); } catch {}
    }
    return { acquired: false, release: () => {} };
  }
}

async function tickSidecarLive(deps = {}) {
  let cliModule;
  const getCli = () => (cliModule || (cliModule = require('./cli')));
  const queryWindow = deps.queryWindow || (() => getCli().queryLiveWindow({ lightProbe: true }));
  const isBridgeAlive = deps.isBridgeAlive || (origin => getCli().isLiveBridgeAlive(origin));
  const ensureBridge = deps.ensureBridge || ((_origin, _opts, liveSnap) => getCli().ensureLiveBridgeIfNeeded(liveSnap || null));
  const shutdownBridge = deps.shutdownBridge || (info => require('./install').shutdownLiveHostGracefully(info));
  const hotInject = deps.hotInject || (opts => require('./install').tryHotInject({ fastInject: true, source: 'sidecar', ...opts }));
  const readBundleStamp = deps.getBundleStamp || (() => getBundleStamp());
  const readSavedStamp = deps.readInjectedBundleStamp || (origin => readInjectedBundleStamp(origin));
  const writeSavedStamp = deps.writeInjectedBundleStamp || ((origin, stamp) => writeInjectedBundleStamp(origin, stamp));

  const live = await queryWindow();
  if (!live || !live.running) {
    if (deps.onInactive) await deps.onInactive();
    return { action: 'waiting', reason: 'client_not_running', live: live || { running: false } };
  }
  if (live.cdpEnabled === false) {
    if (deps.onInactive) await deps.onInactive();
    return { action: 'waiting', reason: 'cdp_disabled', live };
  }
  if (!live.pageFound) {
    return {
      action: 'waiting',
      reason: live.reason === 'cdp_eval_timeout' ? 'cdp_busy' : 'window_not_ready',
      live
    };
  }

  const currentStamp = readBundleStamp();
  const hasDomStampField = Object.prototype.hasOwnProperty.call(live, 'injectedStamp');
  const activeStamp = hasDomStampField
    ? live.injectedStamp
    : (currentStamp ? readSavedStamp(live.origin) : null);
  const bundleUpdated = Boolean(currentStamp && currentStamp !== activeStamp) || Boolean(deps.forceInject);

  if (live.hasIpcBridge) {
    if (!bundleUpdated) {
      return { action: 'noop', reason: 'asar_ipc_active', live };
    }
    const ok = await hotInject({ skipLiveSession: true, bundleStamp: currentStamp });
    if (ok && currentStamp) {
      writeSavedStamp(live.origin, currentStamp);
    }
    return {
      action: ok ? 'injected' : 'retry',
      reason: ok ? 'asar_bundle_synced' : 'inject_failed',
      live
    };
  }

  const bridgeAlive = Boolean(isBridgeAlive(live.origin));
  if (live.active && bridgeAlive && !bundleUpdated) {
    return { action: 'noop', reason: 'already_active', live };
  }

  const shouldUseLock = Boolean(deps.injectLockPath) || (!deps.hotInject && deps.useInjectLock !== false);
  const lockPath = shouldUseLock ? (deps.injectLockPath || getHotInjectLockPath(deps.stateDir)) : null;
  const lock = shouldUseLock ? tryAcquireHotInjectLock(lockPath, live.origin) : { acquired: true, release: () => {} };
  if (!lock.acquired) {
    return { action: 'waiting', reason: 'inject_in_progress', live };
  }

  try {
    const bridgeRes = await ensureBridge(live.origin, { reload: bundleUpdated }, live);
    if (bridgeRes && typeof bridgeRes === 'object' && bridgeRes.ready === false) {
      return { action: 'retry', reason: bridgeRes.reason || 'bridge_not_ready', live };
    }
    const ok = await hotInject({ skipLiveSession: false, bundleStamp: currentStamp });
    if (ok && currentStamp) {
      writeSavedStamp(live.origin, currentStamp);
    }
    if (ok && bridgeRes && typeof bridgeRes === 'object' && bridgeRes.previousLiveInfo) {
      try { await shutdownBridge(bridgeRes.previousLiveInfo); } catch {}
    }
    const injectReason = !ok
      ? 'inject_failed'
      : !live.active
        ? 'injected'
        : !bridgeAlive
          ? 'bridge_refreshed'
          : 'bundle_updated';
    return {
      action: ok ? 'injected' : 'retry',
      reason: injectReason,
      live
    };
  } finally {
    lock.release();
  }
}

function logStateChange(lastKeyRef, result, logger = console.log) {
  const key = `${result.action}:${result.reason}:${result.live?.origin || ''}`;
  if (lastKeyRef.current === key) return;
  lastKeyRef.current = key;
  const ts = new Date().toISOString();
  if (result.action === 'injected') {
    logger(`[${ts}] [context-viewer sidecar] CDP hot-injected live UI (${result.reason}) on ${result.live?.origin || 'unknown origin'}`);
  } else if (result.action === 'noop') {
    logger(`[${ts}] [context-viewer sidecar] Active cleanly (${result.reason})`);
  } else if (result.action === 'retry') {
    logger(`[${ts}] [context-viewer sidecar] Window detected (${result.live?.origin || 'pending'}), waiting to retry CDP injection`);
  } else if (result.action === 'waiting' && result.reason === 'cdp_disabled') {
    logger(`[${ts}] [context-viewer sidecar] Antigravity running without CDP (2.33+ default); Aux Pane UI ready (topbar auto-inject paused)`);
  } else if (result.action === 'waiting' && result.reason === 'cdp_busy') {
    logger(`[${ts}] [context-viewer sidecar] Antigravity CDP probe timed out (renderer busy); keeping live bridge active`);
  } else if (result.action === 'waiting' && result.reason === 'inject_in_progress') {
    logger(`[${ts}] [context-viewer sidecar] Another process is currently hot-injecting ${result.live?.origin || 'window'}; waiting`);
  } else {
    logger(`[${ts}] [context-viewer sidecar] Waiting for Antigravity window (${result.reason})`);
  }
}

async function runOnceWithTimeout(options = {}) {
  const timeoutMs = Number(options.timeoutMs) > 0 ? Number(options.timeoutMs) : 20000;
  const explicitPollMs = Number(options.pollMs) > 0 ? Number(options.pollMs) : null;
  const startedAt = Date.now();
  const deadline = startedAt + timeoutMs;
  const lastKey = { current: '' };

  while (true) {
    const res = await tickSidecarLive(options.deps);
    logStateChange(lastKey, res, options.logger);
    if (res.action === 'injected' || res.action === 'noop') {
      return res;
    }
    const now = Date.now();
    if (now >= deadline) {
      return res;
    }
    const elapsed = now - startedAt;
    const delayMs = explicitPollMs !== null
      ? explicitPollMs
      : (elapsed < 3000 ? BOOT_POLL_MS : (elapsed < 10000 ? FAST_POLL_MS : 1000));
    await new Promise(r => setTimeout(r, Math.min(delayMs, Math.max(10, deadline - now))));
  }
}

function startSidecarDaemon(options = {}) {
  const fastMs = Number(options.fastPollMs) > 0 ? Number(options.fastPollMs) : FAST_POLL_MS;
  const idleMs = Number(options.idlePollMs) > 0 ? Number(options.idlePollMs) : IDLE_POLL_MS;
  const activeMs = Number(options.activePollMs) > 0
    ? Number(options.activePollMs)
    : (Number(options.idlePollMs) > 0 ? idleMs : ACTIVE_POLL_MS);
  const lastKey = { current: '' };
  let stopped = false;
  let timer = null;
  let inFlight = false;

  const customDeps = options.deps || {};
  const useManagedBridge = !customDeps.ensureBridge;
  const bridgeCtrl = useManagedBridge ? createManagedBridgeController(customDeps) : null;
  const daemonDeps = bridgeCtrl ? {
    ...customDeps,
    isBridgeAlive: origin => bridgeCtrl.isManagedAlive(origin) || bridgeCtrl.isExternalBridgeReusable(origin),
    ensureBridge: (origin, opts, liveSnap) => bridgeCtrl.ensure(origin, opts, liveSnap),
    onInactive: () => bridgeCtrl.close()
  } : customDeps;

  const scheduleNext = delay => {
    if (stopped) return;
    timer = setTimeout(runStep, delay);
    if (typeof timer.unref === 'function' && options.unrefTimer) {
      timer.unref();
    }
  };

  const runStep = async () => {
    if (stopped || inFlight) return;
    inFlight = true;
    let nextDelay = idleMs;
    try {
      const res = await tickSidecarLive(daemonDeps);
      logStateChange(lastKey, res, options.logger);
      if (res.action === 'retry' || (res.action === 'waiting' && (res.reason === 'window_not_ready' || res.reason === 'inject_in_progress'))) {
        nextDelay = fastMs;
      } else if (res.action === 'noop') {
        nextDelay = activeMs;
      }
    } catch (err) {
      const ts = new Date().toISOString();
      (options.errorLogger || console.error)(`[${ts}] [context-viewer sidecar] tick error: ${err.message}`);
      nextDelay = idleMs;
    } finally {
      inFlight = false;
      scheduleNext(nextDelay);
    }
  };

  runStep();

  return {
    async stop() {
      stopped = true;
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      if (bridgeCtrl) {
        await bridgeCtrl.close();
      }
    }
  };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.includes('--once')) {
    const tIdx = args.indexOf('--timeout-ms');
    const timeoutMs = tIdx >= 0 ? Number(args[tIdx + 1]) : 20000;
    runOnceWithTimeout({ timeoutMs }).then(res => {
      if (res.action !== 'injected' && res.action !== 'noop') {
        process.exitCode = 1;
      }
    }).catch(err => {
      console.error('❌ Sidecar once error:', err.message);
      process.exitCode = 1;
    });
  } else {
    let uiServer = null;
    if (process.env.ANTIGRAVITY_SIDECAR_WEB_PORT) {
      try {
        const { startSidecarUiServer } = require('./sidecars/live-loader/ui-server');
        Promise.resolve(startSidecarUiServer()).then(srv => {
          uiServer = srv;
          const ts = new Date().toISOString();
          console.log(`[${ts}] [context-viewer sidecar] Aux Pane Web UI started (port ${srv?.port || process.env.ANTIGRAVITY_SIDECAR_WEB_PORT})`);
        }).catch(err => {
          const ts = new Date().toISOString();
          console.error(`[${ts}] [context-viewer sidecar] Aux Pane Web UI failed to start: ${err?.message || String(err)}`);
        });
      } catch (err) {
        const ts = new Date().toISOString();
        console.error(`[${ts}] [context-viewer sidecar] Aux Pane Web UI load failed: ${err?.message || String(err)}`);
      }
    }
    const daemon = startSidecarDaemon();
    const shutdown = () => {
      Promise.allSettled([
        Promise.resolve(daemon.stop()),
        uiServer && typeof uiServer.close === 'function' ? Promise.resolve(uiServer.close()) : Promise.resolve()
      ]).finally(() => process.exit(0));
    };
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  }
}

module.exports = {
  DEFAULT_PLUGIN_ID,
  DEFAULT_SIDECAR_ID,
  BOOT_POLL_MS,
  FAST_POLL_MS,
  ACTIVE_POLL_MS,
  resolveSidecarPaths,
  buildPluginManifest,
  buildSidecarManifest,
  installSidecarPlugin,
  uninstallSidecarPlugin,
  getSidecarPluginStatus,
  readLiveSessionInfo,
  shouldTakeOverExternalBridge,
  tryAcquireHotInjectLock,
  createManagedBridgeController,
  tickSidecarLive,
  logStateChange,
  runOnceWithTimeout,
  startSidecarDaemon
};
