import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fetchHostMcpStates, refreshHostMcpServers } from './host_bridge.mjs';

export const DEFAULT_WATCHDOG_CONFIG = Object.freeze({
  enabled: true,
  pollIntervalMs: 10_000,
  baseDelayMs: 2_000,
  maxDelayMs: 120_000,
  backoffFactor: 2,
  jitterRatio: 0.25,
  maxAttempts: 6,
  stableResetMs: 30_000,
});

const AUTH_FAULT_RE = /AUTH|TOKEN|CREDENTIAL|UNAUTH|401|403|INVALID_GRANT|SIGN[\s._-]?IN|LOGIN/i;
const CONFIG_FAULT_RE = /ENOENT|COMMAND NOT FOUND|EACCES|PERMISSION DENIED|INVALID_CONFIG|PARSE ERROR|UNSUPPORTED PROTOCOL|SPAWN .* ENOENT/i;
const LOADING_STATUS_RE = /PENDING|LOADING|CONNECTING|STARTING|INITIALIZING/i;
const RETRYABLE_STATUS_RE = /ERROR|FAIL|DISCONNECT|CLOSED|CRASH|TERMINAT|STOPPED|TIMEOUT|EOF|RESET|REFUSED|UNAVAILABLE|BROKEN PIPE/i;

function isPlainObject(v) {
  return Boolean(v) && typeof v === 'object' && !Array.isArray(v);
}

function clampNum(val, fallback, min, max, { integer = true } = {}) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  const clamped = Math.min(max, Math.max(min, n));
  return integer ? Math.round(clamped) : clamped;
}

export function resolveWatchdogConfigFile({ homeDir, configRoot, configFile } = {}) {
  if (configFile) return configFile;
  const root = configRoot || join(homeDir || homedir(), '.gemini', 'config');
  return join(root, 'sidecar_data', 'mcp_manager', 'watchdog.json');
}

export function normalizeWatchdogConfig(raw = {}) {
  const src = isPlainObject(raw) ? raw : {};
  const baseDelayMs = clampNum(src.baseDelayMs, DEFAULT_WATCHDOG_CONFIG.baseDelayMs, 500, 60_000);
  const maxDelayMs = clampNum(src.maxDelayMs, DEFAULT_WATCHDOG_CONFIG.maxDelayMs, baseDelayMs, 600_000);
  return {
    enabled: typeof src.enabled === 'boolean' ? src.enabled : DEFAULT_WATCHDOG_CONFIG.enabled,
    pollIntervalMs: clampNum(src.pollIntervalMs, DEFAULT_WATCHDOG_CONFIG.pollIntervalMs, 3_000, 300_000),
    baseDelayMs,
    maxDelayMs,
    backoffFactor: clampNum(src.backoffFactor, DEFAULT_WATCHDOG_CONFIG.backoffFactor, 1.2, 4, { integer: false }),
    jitterRatio: clampNum(src.jitterRatio, DEFAULT_WATCHDOG_CONFIG.jitterRatio, 0, 0.5, { integer: false }),
    maxAttempts: clampNum(src.maxAttempts, DEFAULT_WATCHDOG_CONFIG.maxAttempts, 1, 20),
    stableResetMs: clampNum(src.stableResetMs, DEFAULT_WATCHDOG_CONFIG.stableResetMs, 5_000, 300_000),
  };
}

/**
 * Exponential backoff with bounded equal jitter:
 *   delay = min(maxDelayMs, baseDelayMs * backoffFactor^(attempt - 1)) * (1 + [-jitter, +jitter])
 */
export function computeBackoffDelayMs(attempt, config = DEFAULT_WATCHDOG_CONFIG, { randomFn = Math.random } = {}) {
  const cfg = normalizeWatchdogConfig(config);
  const n = Math.max(1, Math.floor(Number(attempt) || 1));
  const raw = Math.min(cfg.maxDelayMs, cfg.baseDelayMs * Math.pow(cfg.backoffFactor, n - 1));
  const rand = Math.min(1, Math.max(0, Number(randomFn()) || 0));
  const spread = raw * cfg.jitterRatio;
  const jittered = raw + (rand * 2 - 1) * spread;
  const minBound = Math.max(500, Math.round(Math.min(cfg.baseDelayMs, raw) * (1 - cfg.jitterRatio)));
  return Math.min(cfg.maxDelayMs, Math.max(minBound, Math.round(jittered)));
}

/**
 * Classify a normalized Antigravity host MCP server state so the watchdog only
 * retries transient/disconnect faults and never hammers auth or missing-binary errors.
 */
export function classifyServerHealth(hostState) {
  if (!isPlainObject(hostState)) {
    return { kind: 'unknown', reason: '' };
  }
  if (hostState.disabled || hostState.disabledByAdmin) {
    return { kind: 'disabled', reason: '' };
  }
  const status = String(hostState.status || '').trim();
  const error = String(hostState.error || '').trim();
  const combined = `${status} ${error}`.trim();

  if (hostState.ready && !error) {
    return { kind: 'healthy', reason: '' };
  }
  if (hostState.pending || LOADING_STATUS_RE.test(status)) {
    return { kind: 'loading', reason: status };
  }
  if (hostState.needsPluginSignIn || Boolean(hostState.authUrl) || AUTH_FAULT_RE.test(combined)) {
    return { kind: 'paused_auth', reason: error || status || 'Authentication required' };
  }
  if (CONFIG_FAULT_RE.test(combined)) {
    return { kind: 'paused_config', reason: error || status || 'Configuration error' };
  }
  if (!hostState.ready && (Boolean(error) || RETRYABLE_STATUS_RE.test(combined))) {
    return { kind: 'retryable_fault', reason: error || status || 'Disconnected' };
  }
  return { kind: 'unknown', reason: combined };
}

function readConfigFileSafe(filePath) {
  if (!existsSync(filePath)) return normalizeWatchdogConfig({});
  try {
    const raw = readFileSync(filePath, 'utf-8').replace(/^\uFEFF/, '').trim();
    if (!raw) return normalizeWatchdogConfig({});
    return normalizeWatchdogConfig(JSON.parse(raw));
  } catch {
    return normalizeWatchdogConfig({});
  }
}

function writeConfigFileAtomic(filePath, config) {
  mkdirSync(dirname(filePath), { recursive: true });
  const tmp = `${filePath}.tmp-${process.pid}-${Date.now()}`;
  writeFileSync(tmp, `${JSON.stringify(config, null, 2)}\n`, { encoding: 'utf-8', mode: 0o600 });
  renameSync(tmp, filePath);
}

/**
 * Background supervisor for Antigravity MCP servers with exponential backoff,
 * equal jitter, wake-from-sleep grace, flap stability window, and circuit breaker.
 */
export function createReconnectWatchdog({
  homeDir,
  configRoot,
  configFile,
  initialConfig,
  fetchStates = fetchHostMcpStates,
  refreshServer = refreshHostMcpServers,
  nowFn = () => Date.now(),
  randomFn = Math.random,
  setIntervalImpl = setInterval,
  clearIntervalImpl = clearInterval,
} = {}) {
  const filePath = resolveWatchdogConfigFile({ homeDir, configRoot, configFile });
  let config = initialConfig
    ? normalizeWatchdogConfig(initialConfig)
    : readConfigFileSafe(filePath);

  /** @type {Map<string, any>} */
  const entries = new Map();
  let timer = null;
  let inFlight = false;
  let lastTickAt = 0;

  function ensureEntry(serverName) {
    let entry = entries.get(serverName);
    if (!entry) {
      entry = {
        serverName,
        state: 'healthy',
        attempts: 0,
        totalRecoveries: 0,
        nextRetryAt: null,
        lastError: '',
        lastAttemptAt: null,
        healthySince: null,
        lastRecoveredAt: null,
      };
      entries.set(serverName, entry);
    }
    return entry;
  }

  function rescheduleTimer() {
    if (timer !== null) {
      clearIntervalImpl(timer);
      timer = null;
    }
    if (!config.enabled) return;
    timer = setIntervalImpl(() => {
      void tick();
    }, config.pollIntervalMs);
    if (timer && typeof timer.unref === 'function') {
      timer.unref();
    }
  }

  function start() {
    rescheduleTimer();
  }

  function stop() {
    if (timer !== null) {
      clearIntervalImpl(timer);
      timer = null;
    }
  }

  function getConfig() {
    return { ...config };
  }

  function updateConfig(patch = {}) {
    const next = normalizeWatchdogConfig({ ...config, ...(isPlainObject(patch) ? patch : {}) });
    const prevEnabled = config.enabled;
    const prevInterval = config.pollIntervalMs;
    config = next;
    try {
      writeConfigFileAtomic(filePath, config);
    } catch { /* ignore non-fatal persistence errors */ }
    if (!config.enabled) {
      for (const entry of entries.values()) {
        entry.nextRetryAt = null;
        if (entry.state === 'scheduled' || entry.state === 'reconnecting') {
          entry.state = 'healthy';
        }
      }
      stop();
    } else if (timer !== null || (!prevEnabled && config.enabled) || prevInterval !== config.pollIntervalMs) {
      rescheduleTimer();
    }
    return getConfig();
  }

  function resetServer(serverName = '') {
    const clean = typeof serverName === 'string' ? serverName.trim() : '';
    if (!clean) {
      entries.clear();
      return { ok: true, reset: 'all' };
    }
    entries.delete(clean);
    return { ok: true, reset: clean };
  }

  function onManualAction(serverName = '') {
    return resetServer(serverName);
  }

  async function tick({ statesResult = null } = {}) {
    if (!config.enabled) {
      return { skipped: true, reason: 'disabled', actions: [] };
    }
    if (inFlight) {
      return { skipped: true, reason: 'in_flight', actions: [] };
    }
    inFlight = true;
    const actions = [];
    try {
      const hostRes = statesResult || await fetchStates();
      if (!hostRes?.connected) {
        return { skipped: true, reason: 'host_disconnected', actions };
      }

      const now = nowFn();
      const wokeFromSleep = lastTickAt > 0 && (now - lastTickAt) > (config.pollIntervalMs * 4);
      lastTickAt = now;

      const statesMap = isPlainObject(hostRes.states) ? hostRes.states : {};
      const seenNames = new Set(Object.keys(statesMap));

      for (const [serverName, hostState] of Object.entries(statesMap)) {
        const cls = classifyServerHealth(hostState);

        if (cls.kind === 'disabled' || cls.kind === 'unknown') {
          entries.delete(serverName);
          continue;
        }

        if (cls.kind === 'healthy') {
          const existing = entries.get(serverName);
          if (!existing) continue;
          const wasUnhealthy = existing.state !== 'healthy';
          if (wasUnhealthy) {
            existing.state = 'healthy';
            existing.nextRetryAt = null;
            existing.lastError = '';
            existing.healthySince = now;
            if (existing.attempts > 0) {
              existing.totalRecoveries += 1;
              existing.lastRecoveredAt = now;
            }
          } else if (existing.healthySince === null) {
            existing.healthySince = now;
          }
          if (existing.attempts > 0 && (now - existing.healthySince) >= config.stableResetMs) {
            existing.attempts = 0;
          }
          if (existing.attempts === 0 && existing.totalRecoveries === 0) {
            entries.delete(serverName);
          }
          continue;
        }

        if (cls.kind === 'loading') {
          const existing = entries.get(serverName);
          if (existing) {
            existing.healthySince = null;
            if (existing.attempts > 0) {
              existing.state = 'reconnecting';
            }
          }
          continue;
        }

        if (cls.kind === 'paused_auth' || cls.kind === 'paused_config') {
          const entry = ensureEntry(serverName);
          entry.state = cls.kind;
          entry.lastError = cls.reason;
          entry.nextRetryAt = null;
          entry.healthySince = null;
          continue;
        }

        // cls.kind === 'retryable_fault'
        const entry = ensureEntry(serverName);
        entry.healthySince = null;
        entry.lastError = cls.reason;

        if (entry.attempts >= config.maxAttempts) {
          entry.state = 'circuit_open';
          entry.nextRetryAt = null;
          continue;
        }

        if (entry.nextRetryAt === null) {
          const delayMs = computeBackoffDelayMs(entry.attempts + 1, config, { randomFn });
          entry.state = 'scheduled';
          entry.nextRetryAt = now + delayMs;
          actions.push({ serverName, action: 'scheduled', attempt: entry.attempts + 1, delayMs });
          continue;
        }

        if (wokeFromSleep && entry.nextRetryAt <= now) {
          const graceMs = computeBackoffDelayMs(1, config, { randomFn });
          entry.state = 'scheduled';
          entry.nextRetryAt = now + graceMs;
          actions.push({ serverName, action: 'rescheduled_after_wake', delayMs: graceMs });
          continue;
        }

        if (now >= entry.nextRetryAt) {
          entry.attempts += 1;
          entry.lastAttemptAt = now;
          entry.state = 'reconnecting';
          entry.nextRetryAt = null;

          let refreshRes = { refreshed: false, error: null };
          try {
            refreshRes = await refreshServer(serverName);
          } catch (err) {
            refreshRes = { refreshed: false, error: err?.message || String(err) };
          }

          if (entry.attempts >= config.maxAttempts) {
            if (!refreshRes?.refreshed) {
              entry.state = 'circuit_open';
              entry.nextRetryAt = null;
            }
          } else {
            const nextDelay = computeBackoffDelayMs(entry.attempts + 1, config, { randomFn });
            entry.nextRetryAt = now + nextDelay;
            if (!refreshRes?.refreshed) {
              entry.state = 'scheduled';
            }
          }

          actions.push({
            serverName,
            action: 'reconnected',
            attempt: entry.attempts,
            refreshed: Boolean(refreshRes?.refreshed),
            error: refreshRes?.error || null,
          });
        }
      }

      if (!hostRes.isLoading) {
        for (const name of [...entries.keys()]) {
          if (!seenNames.has(name)) {
            entries.delete(name);
          }
        }
      }

      return { skipped: false, actions, snapshot: getSnapshot(now) };
    } finally {
      inFlight = false;
    }
  }

  function getSnapshot(now = nowFn()) {
    const servers = {};
    let activeCount = 0;
    let trippedCount = 0;
    for (const [name, entry] of entries.entries()) {
      const retryInMs = typeof entry.nextRetryAt === 'number'
        ? Math.max(0, entry.nextRetryAt - now)
        : null;
      if (entry.state === 'scheduled' || entry.state === 'reconnecting') activeCount += 1;
      if (entry.state === 'circuit_open') trippedCount += 1;
      servers[name] = {
        ...entry,
        retryInMs,
        maxAttempts: config.maxAttempts,
      };
    }
    return {
      config: getConfig(),
      activeCount,
      trippedCount,
      lastTickAt,
      servers,
    };
  }

  return {
    start,
    stop,
    tick,
    getConfig,
    updateConfig,
    resetServer,
    onManualAction,
    getSnapshot,
  };
}
