'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');

const {
  installSidecarPlugin,
  uninstallSidecarPlugin,
  getSidecarPluginStatus,
  tickSidecarLive,
  runOnceWithTimeout,
  startSidecarDaemon,
  ACTIVE_POLL_MS
} = require('./sidecar-live');

test('sidecar plugin install, status, log inspection, and clean uninstall in temp dirs', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-sidecar-plugin-'));
  const configRoot = path.join(tmpDir, 'config');
  const appDataDir = path.join(tmpDir, 'appdata');
  try {
    const installed = installSidecarPlugin({ configRoot, appDataDir });
    assert.equal(installed.ok, true);
    assert.equal(fs.existsSync(installed.pluginManifestPath), true);
    assert.equal(fs.existsSync(installed.sidecarManifestPath), true);

    const pluginJson = JSON.parse(fs.readFileSync(installed.pluginManifestPath, 'utf8'));
    assert.deepEqual(Object.keys(pluginJson).sort(), ['description', 'displayName', 'name', 'version']);
    assert.equal(pluginJson.name, 'antigravity-context-viewer');

    const sidecarJson = JSON.parse(fs.readFileSync(installed.sidecarManifestPath, 'utf8'));
    assert.equal(sidecarJson.restart_policy, 'always');
    assert.equal(sidecarJson.args[0], path.resolve(__dirname, 'sidecar-live.js'));

    // Mock sidecar log output
    fs.mkdirSync(installed.logsDir, { recursive: true });
    fs.writeFileSync(path.join(installed.logsDir, 'sidecar.log'), 'line 1\nline 2\n', 'utf8');

    const st = getSidecarPluginStatus({ configRoot, appDataDir });
    assert.equal(st.installed, true);
    assert.equal(st.scriptExists, true);
    assert.deepEqual(st.runtimeLog.tail, ['line 1', 'line 2']);

    const uninstalled = uninstallSidecarPlugin({ configRoot, appDataDir });
    assert.equal(uninstalled.ok, true);
    assert.equal(fs.existsSync(installed.pluginDir), false);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('tickSidecarLive handles waiting, active, bridge refresh, ASAR noop, and cold injection', async () => {
  let ensureCount = 0;
  let injectCount = 0;

  // 1. Not running
  let res = await tickSidecarLive({
    queryWindow: async () => ({ running: false }),
    isBridgeAlive: () => false,
    ensureBridge: async () => { ensureCount++; },
    hotInject: async () => { injectCount++; return true; }
  });
  assert.equal(res.action, 'waiting');
  assert.equal(ensureCount, 0);

  // 2. ASAR IPC already active & bundle stamp matches -> noop without spawning bridge
  let asarSaved = 'asar-v1';
  res = await tickSidecarLive({
    queryWindow: async () => ({ running: true, pageFound: true, hasIpcBridge: true, origin: 'https://127.0.0.1:9000' }),
    isBridgeAlive: () => false,
    ensureBridge: async () => { ensureCount++; },
    hotInject: async () => { injectCount++; return true; },
    getBundleStamp: () => 'asar-v1',
    readInjectedBundleStamp: () => asarSaved,
    writeInjectedBundleStamp: (_o, s) => { asarSaved = s; }
  });
  assert.equal(res.action, 'noop');
  assert.equal(res.reason, 'asar_ipc_active');
  assert.equal(ensureCount, 0);

  // 2b. ASAR IPC active but repo bundle updated -> syncs UI with skipLiveSession and zero redundant bridge
  let lastInjectOpts = null;
  res = await tickSidecarLive({
    queryWindow: async () => ({ running: true, pageFound: true, hasIpcBridge: true, origin: 'https://127.0.0.1:9000' }),
    isBridgeAlive: () => false,
    ensureBridge: async () => { ensureCount++; },
    hotInject: async opts => { lastInjectOpts = opts; injectCount++; return true; },
    getBundleStamp: () => 'asar-v2',
    readInjectedBundleStamp: () => asarSaved,
    writeInjectedBundleStamp: (_o, s) => { asarSaved = s; }
  });
  assert.equal(res.action, 'injected');
  assert.equal(res.reason, 'asar_bundle_synced');
  assert.deepEqual(lastInjectOpts, { skipLiveSession: true, bundleStamp: 'asar-v2' });
  assert.equal(asarSaved, 'asar-v2');
  assert.equal(ensureCount, 0);
  assert.equal(injectCount, 1);

  // 2c. Old app.asar did-finish-load overwrites DOM (injectedStamp becomes null while disk stamp still matches) -> self-heals!
  res = await tickSidecarLive({
    queryWindow: async () => ({ running: true, pageFound: true, hasIpcBridge: true, injectedStamp: null, origin: 'https://127.0.0.1:9000' }),
    isBridgeAlive: () => false,
    ensureBridge: async () => { ensureCount++; },
    hotInject: async opts => { lastInjectOpts = opts; injectCount++; return true; },
    getBundleStamp: () => 'asar-v2',
    readInjectedBundleStamp: () => 'asar-v2',
    writeInjectedBundleStamp: () => {}
  });
  assert.equal(res.action, 'injected');
  assert.equal(res.reason, 'asar_bundle_synced');
  assert.equal(ensureCount, 0);
  assert.equal(injectCount, 2);

  // 3. Cold window -> injects once
  res = await tickSidecarLive({
    queryWindow: async () => ({ running: true, pageFound: true, active: false, hasIpcBridge: false, origin: 'https://127.0.0.1:9000' }),
    isBridgeAlive: () => false,
    ensureBridge: async () => { ensureCount++; },
    hotInject: async () => { injectCount++; return true; },
    getBundleStamp: () => null
  });
  assert.equal(res.action, 'injected');
  assert.equal(res.reason, 'injected');
  assert.equal(ensureCount, 1);
  assert.equal(injectCount, 3);

  // 4. Already active, bridge alive & matching bundle stamp -> noop
  let currentStamp = 'stamp-v1';
  let savedStamp = 'stamp-v1';
  res = await tickSidecarLive({
    queryWindow: async () => ({ running: true, pageFound: true, active: true, hasIpcBridge: false, origin: 'https://127.0.0.1:9000' }),
    isBridgeAlive: () => true,
    ensureBridge: async () => { ensureCount++; },
    hotInject: async () => { injectCount++; return true; },
    getBundleStamp: () => currentStamp,
    readInjectedBundleStamp: () => savedStamp,
    writeInjectedBundleStamp: (_o, s) => { savedStamp = s; }
  });
  assert.equal(res.action, 'noop');
  assert.equal(res.reason, 'already_active');
  assert.equal(ensureCount, 1);

  // 4b. Bundle changed on disk (e.g. after git pull / rebuild) -> hot-reloads UI cleanly
  currentStamp = 'stamp-v2';
  res = await tickSidecarLive({
    queryWindow: async () => ({ running: true, pageFound: true, active: true, hasIpcBridge: false, origin: 'https://127.0.0.1:9000' }),
    isBridgeAlive: () => true,
    ensureBridge: async () => { ensureCount++; },
    hotInject: async () => { injectCount++; return true; },
    getBundleStamp: () => currentStamp,
    readInjectedBundleStamp: () => savedStamp,
    writeInjectedBundleStamp: (_o, s) => { savedStamp = s; }
  });
  assert.equal(res.action, 'injected');
  assert.equal(res.reason, 'bundle_updated');
  assert.equal(savedStamp, 'stamp-v2');
  assert.equal(ensureCount, 2);
  assert.equal(injectCount, 4);

  // 5. Window active but bridge died -> refreshes bridge & updates token
  res = await tickSidecarLive({
    queryWindow: async () => ({ running: true, pageFound: true, active: true, hasIpcBridge: false, origin: 'https://127.0.0.1:9000' }),
    isBridgeAlive: () => false,
    ensureBridge: async () => { ensureCount++; },
    hotInject: async () => { injectCount++; return true; },
    getBundleStamp: () => currentStamp,
    readInjectedBundleStamp: () => savedStamp,
    writeInjectedBundleStamp: (_o, s) => { savedStamp = s; }
  });
  assert.equal(res.action, 'injected');
  assert.equal(res.reason, 'bridge_refreshed');
  assert.equal(ensureCount, 3);
  assert.equal(injectCount, 5);
});

test('runOnceWithTimeout retries until Antigravity window becomes ready', async () => {
  let polls = 0;
  const res = await runOnceWithTimeout({
    timeoutMs: 1000,
    pollMs: 10,
    logger: () => {},
    deps: {
      queryWindow: async () => {
        polls++;
        if (polls < 3) return { running: true, pageFound: false };
        return { running: true, pageFound: true, active: false, hasIpcBridge: false, origin: 'https://127.0.0.1:1234' };
      },
      isBridgeAlive: () => false,
      ensureBridge: async () => {},
      hotInject: async () => true
    }
  });
  assert.equal(res.action, 'injected');
  assert.equal(polls, 3);
});

test('startSidecarDaemon polls cleanly, binds bridge lifecycle 1:1 with client, and closes on stop', async () => {
  let ticks = 0;
  let running = true;
  let activeOrigins = new Set();
  let startCount = 0;
  let closeCount = 0;

  const daemon = startSidecarDaemon({
    fastPollMs: 10,
    idlePollMs: 15,
    logger: () => {},
    deps: {
      queryWindow: async () => {
        ticks++;
        if (!running) return { running: false };
        return { running: true, pageFound: true, active: false, hasIpcBridge: false, origin: 'https://127.0.0.1:50001' };
      },
      isBridgeAlive: () => false,
      startManagedBridge: async ({ origin }) => {
        startCount++;
        activeOrigins.add(origin);
        return {
          origin,
          async close() {
            closeCount++;
            activeOrigins.delete(origin);
          }
        };
      },
      hotInject: async () => true,
      getBundleStamp: () => null
    }
  });

  await new Promise(r => setTimeout(r, 35));
  assert.equal(startCount, 1);
  assert.equal(activeOrigins.has('https://127.0.0.1:50001'), true);

  // 客户端关闭 -> Sidecar 托管桥接立即自动关闭
  running = false;
  await new Promise(r => setTimeout(r, 35));
  assert.equal(closeCount, 1);
  assert.equal(activeOrigins.size, 0);

  await daemon.stop();
  const countAtStop = ticks;
  await new Promise(r => setTimeout(r, 30));
  assert.equal(ticks, countAtStop);
});

test('getSidecarPluginStatus resolves relative sidecar args against sidecarDir (Antigravity plugin layout)', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-sidecar-rel-'));
  const configRoot = path.join(tmpDir, 'config');
  const appDataDir = path.join(tmpDir, 'appdata');
  const pluginDir = path.join(configRoot, 'plugins', 'antigravity-context-viewer');
  const sidecarDir = path.join(pluginDir, 'sidecars', 'live-loader');
  try {
    fs.mkdirSync(sidecarDir, { recursive: true });
    fs.writeFileSync(path.join(pluginDir, 'plugin.json'), JSON.stringify({ name: 'antigravity-context-viewer' }), 'utf8');
    fs.writeFileSync(path.join(pluginDir, 'sidecar-live.js'), '// target\n', 'utf8');
    fs.writeFileSync(path.join(sidecarDir, 'sidecar.json'), JSON.stringify({
      command: 'node',
      args: ['../../sidecar-live.js'],
      has_web_ui: true
    }), 'utf8');

    const st = getSidecarPluginStatus({ configRoot, appDataDir });
    assert.equal(st.installed, true);
    assert.equal(st.scriptExists, true);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('tickSidecarLive handles running client without CDP (cdp_disabled) and invokes onInactive', async () => {
  let inactiveCalled = 0;
  let ensureCalled = 0;
  const logs = [];
  const { logStateChange } = require('./sidecar-live');

  const res = await tickSidecarLive({
    queryWindow: async () => ({
      running: true,
      cdpEnabled: false,
      cdpPort: null,
      pageFound: false,
      reason: 'cdp_disabled',
      origin: 'https://127.0.0.1:54007',
      origins: ['https://127.0.0.1:54007']
    }),
    onInactive: async () => { inactiveCalled++; },
    ensureBridge: async () => { ensureCalled++; }
  });

  assert.equal(res.action, 'waiting');
  assert.equal(res.reason, 'cdp_disabled');
  assert.equal(inactiveCalled, 1);
  assert.equal(ensureCalled, 0);

  const lastKeyRef = { current: null };
  logStateChange(lastKeyRef, res, line => logs.push(line));
  assert.equal(logs.length, 1);
  assert.match(logs[0], /without CDP \(2\.33\+ default\)/);
});

test('local-api extractCandidateOriginsFromLog and connect fallback to main.log without DevToolsActivePort', async t => {
  const https = require('https');
  const { EventEmitter } = require('events');
  const { extractCandidateOriginsFromLog, connect } = require('./local-api');

  const origins = extractCandidateOriginsFromLog(
    '[info] started on https://127.0.0.1:51001/\n' +
    '[info] reloaded on https://127.0.0.1:54007/\n' +
    '[info] duplicate https://127.0.0.1:51001/\n'
  );
  assert.deepEqual(origins, ['https://127.0.0.1:51001', 'https://127.0.0.1:54007']);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-mainlog-'));
  const appDataDir = tmpDir;
  const logDir = path.join(appDataDir, 'Antigravity', 'logs');
  fs.mkdirSync(logDir, { recursive: true });
  fs.writeFileSync(path.join(logDir, 'main.log'), 'listening on https://127.0.0.1:54999/\n', 'utf8');

  t.mock.method(https, 'request', (url, opts, cb) => {
    const req = new EventEmitter();
    req.setTimeout = () => {};
    req.destroy = () => {};
    req.end = (body) => {
      const res = new EventEmitter();
      res.statusCode = 200;
      process.nextTick(() => {
        cb(res);
        if (String(url).endsWith('/')) {
          res.emit('data', '<script>window.__APP_CONFIG__ = {"csrfToken":"tok-mainlog"};</script>');
        } else {
          res.emit('data', JSON.stringify({ ok: true, echo: body ? JSON.parse(body) : null }));
        }
        res.emit('end');
      });
    };
    return req;
  });

  try {
    const api = await connect({ appDataDir });
    assert.equal(api.origin, 'https://127.0.0.1:54999');
    const pong = await api.call('Ping', { hello: '2.33' });
    assert.deepEqual(pong, { ok: true, echo: { hello: '2.33' } });
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('meter-collector collect() uses cachedUserStatusByOrigin without ReferenceError', async t => {
  const https = require('https');
  const { EventEmitter } = require('events');
  const { collect, resetQuotaHostCacheForTest } = require('./meter-collector');

  resetQuotaHostCacheForTest();
  const origin = 'https://127.0.0.1:54988';
  const convId = '11111111-2222-4333-8444-555555555555';

  let getUserStatusCalls = 0;

  t.mock.method(https, 'request', (url, opts, cb) => {
    const req = new EventEmitter();
    req.setTimeout = () => {};
    req.destroy = () => {};
    req.end = () => {
      const res = new EventEmitter();
      res.statusCode = 200;
      process.nextTick(() => {
        cb(res);
        const u = String(url);
        const emitJson = obj => res.emit('data', Buffer.from(JSON.stringify(obj), 'utf8'));
        if (u === `${origin}/`) {
          res.emit('data', Buffer.from('<script>window.__APP_CONFIG__ = {"csrfToken":"tok-collect"};</script>', 'utf8'));
        } else if (u.includes('GetUserStatus')) {
          getUserStatusCalls++;
          emitJson({
            userStatus: {
              cascadeModelConfigData: {
                clientModelConfigs: [
                  {
                    modelOrAlias: { model: 'MODEL_PLACEHOLDER_M26' },
                    label: 'Test Model',
                    maxTokens: 200000
                  }
                ]
              }
            }
          });
        } else if (u.includes('GetAvailableModels')) {
          emitJson({ models: {} });
        } else if (u.includes('GetCascadeTrajectoryGeneratorMetadata')) {
          emitJson({
            generatorMetadata: [
              {
                chatModel: {
                  model: 'MODEL_PLACEHOLDER_M26',
                  usage: {
                    inputTokens: 1200,
                    cacheReadTokens: 300,
                    outputTokens: 150
                  },
                  chatStartMetadata: {
                    contextWindowMetadata: {
                      estimatedTokensUsed: 1500,
                      maxContextTokens: 200000
                    }
                  }
                }
              }
            ]
          });
        } else if (u.includes('GetCascadeTrajectory')) {
          emitJson({
            numTotalSteps: 1,
            numTotalGeneratorMetadata: 1,
            trajectory: {
              steps: [
                {
                  type: 'CORTEX_STEP_TYPE_USER_INPUT',
                  userInput: { userResponse: 'hello antigravity 2.33' }
                }
              ]
            }
          });
        } else {
          emitJson({});
        }
        res.emit('end');
      });
    };
    return req;
  });

  const out = await collect(origin, convId, { force: true });
  assert.equal(out.conversation, convId);
  assert.ok(getUserStatusCalls >= 1);
  assert.ok(out.latest);
  assert.equal(out.latest.budget, 200000);
  assert.equal(out.latest.actual, 1650);
  assert.equal(out.latest.output, 150);
});

test('cli detectRunningAntigravity, queryLiveWindow (cdp_disabled), resolveAntigravityLaunchTarget, and launchAntigravityWithCdp', async () => {
  const {
    queryLiveWindow,
    resolveAntigravityLaunchTarget,
    launchAntigravityWithCdp
  } = require('./cli');

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-cli-launch-'));
  try {
    const fakeAsar = path.join(tmpDir, 'Antigravity.app', 'Contents', 'Resources', 'app.asar');
    const fakeExec = path.join(tmpDir, 'Antigravity.app', 'Contents', 'MacOS', 'Antigravity');
    fs.mkdirSync(path.dirname(fakeAsar), { recursive: true });
    fs.mkdirSync(path.dirname(fakeExec), { recursive: true });
    fs.writeFileSync(fakeAsar, 'asar', 'utf8');
    fs.writeFileSync(fakeExec, 'bin', 'utf8');

    const liveNoCdp = await queryLiveWindow({
      portFile: path.join(tmpDir, 'missing-DevToolsActivePort'),
      isProcessRunning: () => true,
      discoverOrigins: async () => [{ origin: 'https://127.0.0.1:54007' }]
    });
    assert.equal(liveNoCdp.running, true);
    assert.equal(liveNoCdp.cdpEnabled, false);
    assert.equal(liveNoCdp.reason, 'cdp_disabled');
    assert.equal(liveNoCdp.origin, 'https://127.0.0.1:54007');

    const target = resolveAntigravityLaunchTarget(fakeAsar, { platform: 'darwin' });
    assert.equal(target.appBundle, path.join(tmpDir, 'Antigravity.app'));
    assert.equal(target.executable, fakeExec);

    await assert.rejects(
      () => launchAntigravityWithCdp({
        customPath: fakeAsar,
        platform: 'darwin',
        queryLiveWindow: async () => ({ running: true, cdpEnabled: false }),
        restart: false
      }),
      /--restart/
    );

    let runningFlag = true;
    const quitCalls = [];
    const spawnCalls = [];
    const launched = await launchAntigravityWithCdp({
      customPath: fakeAsar,
      platform: 'darwin',
      port: 9229,
      restart: true,
      settleMs: 0,
      queryLiveWindow: async () => ({ running: true, cdpEnabled: false }),
      isAntigravityProcessRunning: () => runningFlag,
      execFileSync: (bin, args) => {
        quitCalls.push([bin, args]);
        runningFlag = false;
      },
      spawn: (cmd, args) => {
        spawnCalls.push([cmd, args]);
        return { unref() {} };
      },
      getDevToolsPort: () => 9229
    });

    assert.equal(launched.launched, true);
    assert.equal(launched.restarted, true);
    assert.equal(launched.cdpPort, 9229);
    assert.equal(quitCalls[0][0], 'osascript');
    assert.deepEqual(spawnCalls[0], ['open', ['-a', path.join(tmpDir, 'Antigravity.app'), '--args', '--remote-debugging-port=9229']]);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('sidecar ui-server registers Aux Pane routes and serves /, assets, and /api/overview', async () => {
  const { startSidecarUiServer } = require('./sidecars/live-loader/ui-server');
  const pages = new Map();
  const gets = new Map();
  const posts = new Map();
  let runCalled = false;
  let closed = false;

  class MockResponse {
    constructor(body, init = {}) {
      this.body = body;
      this.init = init;
    }
  }
  class MockSidecarApp {
    page(route, handler) { pages.set(route, handler); }
    api(route, handler, method = 'POST') {
      if (method === 'GET') gets.set(route, handler);
      else posts.set(route, handler);
    }
    run() {
      runCalled = true;
      return {
        port: 49999,
        async close() { closed = true; }
      };
    }
  }

  const tmpAg = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-ui-srv-'));
  fs.mkdirSync(path.join(tmpAg, 'conversations'), { recursive: true });
  const convId = 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee';
  fs.writeFileSync(path.join(tmpAg, 'conversations', `${convId}.db`), 'db', 'utf8');

  try {
    const srv = await startSidecarUiServer({
      agDir: tmpAg,
      importSidecarSdk: async () => ({ SidecarApp: MockSidecarApp, Response: MockResponse }),
      deps: {
        localApi: {
          normalizeLoopbackOrigin: v => v,
          connect: async () => ({
            origin: 'https://127.0.0.1:54007',
            origins: ['https://127.0.0.1:54007'],
            call: async (method) => {
              if (method === 'GetAllCascadeTrajectories') {
                return {
                  trajectorySummaries: {
                    [convId]: { summary: 'Test 2.33 Session', lastModifiedTime: new Date().toISOString() }
                  }
                };
              }
              return {};
            }
          })
        },
        collector: {
          collect: async (origin, id) => ({
            conversation: id,
            latest: { model: 'Gemini Test', used: 1000, budget: 100000, percent: 1, input: 800, cached: 100, output: 100, speed: { tps: 88, ttft: 0.4, duration: 1.2 } },
            session: { steps: 2, groups: { user: { high: 500 }, assistant: { high: 500 } }, total: { high: 1000 }, attachmentTotal: { high: 0 }, attachments: [] },
            generatorCount: 1
          }),
          fetchQuotaSnapshotFromHost: async () => ({ ok: true, planTierSummary: { tierName: 'Pro' }, snapshot: { pools: [] } }),
          collectTokenHistoryAsync: async () => ({ version: '0.8.8-1', summary: { todayTokens: 123, monthTokens: 456, grandTotalTokens: 789 } }),
          getContextUnlockStatus: async () => ({ status: 'patched_loaded', mode: 'standalone language_server', configuredMode: 'fixed', configuredLimitTokens: 712000, arch: 'arm64' }),
          getPluginSettings: () => ({ sidecarChinese: true, showCliButton: false, panelLanguage: 'zh-CN' }),
          savePluginSettings: () => ({ ok: true })
        },
        cli: {
          queryLiveWindow: async () => ({
            running: true,
            cdpEnabled: false,
            cdpPort: null,
            pageFound: false,
            reason: 'cdp_disabled',
            origin: 'https://127.0.0.1:54007',
            origins: ['https://127.0.0.1:54007']
          })
        },
        sidecarLive: {
          getSidecarPluginStatus: () => ({ installed: true, scriptExists: true, runtimeLog: { tail: ['ok'] } }),
          tickSidecarLive: async () => ({ action: 'waiting', reason: 'cdp_disabled' })
        },
        asarEngine: { getStateDir: () => tmpAg }
      }
    });

    assert.equal(runCalled, true);
    assert.equal(srv.port, 49999);
    assert.equal(pages.has('/'), true);
    assert.match(pages.get('/')(), /Context Viewer/);
    assert.match(gets.get('/styles.css')().body, /--app-shell|\.app-shell/);
    assert.match(gets.get('/app.js')().body, /\/api\/overview/);

    const overview = await posts.get('/api/overview')({});
    assert.equal(overview.ok, true);
    assert.equal(overview.meta.cdpEnabled, false);
    assert.equal(overview.meta.cdpReason, 'cdp_disabled');
    assert.equal(overview.selectedConversationId, convId);
    assert.equal(overview.conversations[0].title, 'Test 2.33 Session');
    assert.equal(overview.session.latest.model, 'Gemini Test');
    assert.equal(overview.tokens.summary.todayTokens, 123);
    assert.equal(overview.unlock.status, 'patched_loaded');
    assert.equal(overview.unlock.mode, 'fixed');
    assert.equal(overview.unlock.limit, 712000);

    await srv.close();
    assert.equal(closed, true);
  } finally {
    fs.rmSync(tmpAg, { recursive: true, force: true });
  }
});

test('local-api connect discovers Antigravity 2.33+ Language Server via daemon hub_*.json without DevToolsActivePort or main.log', async t => {
  const https = require('https');
  const { EventEmitter } = require('events');
  const { connect, readDaemonEntries } = require('./local-api');

  const tmpAg = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-daemon-'));
  const daemonDir = path.join(tmpAg, 'daemon');
  fs.mkdirSync(daemonDir, { recursive: true });

  // Stale dead PID entry must be ignored
  fs.writeFileSync(
    path.join(daemonDir, 'hub_50908.json'),
    JSON.stringify({ pid: 9999999, httpsPort: 50907, httpPort: 50908, csrfToken: 'stale-tok' }),
    'utf8'
  );
  // Live PID entry (current process pid)
  fs.writeFileSync(
    path.join(daemonDir, 'hub_51185.json'),
    JSON.stringify({ pid: process.pid, httpsPort: 51184, httpPort: 51185, lsVersion: '2.33.0', csrfToken: 'daemon-tok' }),
    'utf8'
  );

  const entries = readDaemonEntries({ agDir: tmpAg });
  assert.equal(entries.length, 1);
  assert.equal(entries[0].httpsPort, 51184);
  assert.equal(entries[0].csrfToken, 'daemon-tok');

  t.mock.method(https, 'request', (url, opts, cb) => {
    const req = new EventEmitter();
    req.setTimeout = () => {};
    req.destroy = () => {};
    req.end = (body) => {
      const res = new EventEmitter();
      res.statusCode = 200;
      process.nextTick(() => {
        cb(res);
        if (String(url).endsWith('/')) {
          res.emit('data', '<html><body>ok without inline config</body></html>');
        } else {
          assert.equal(opts.headers['x-codeium-csrf-token'], 'daemon-tok');
          res.emit('data', JSON.stringify({ ok: true, echo: body ? JSON.parse(body) : null }));
        }
        res.emit('end');
      });
    };
    return req;
  });

  try {
    const api = await connect({ agDir: tmpAg });
    assert.equal(api.origin, 'https://127.0.0.1:51184');
    const res = await api.call('GetUserStatus', { ping: 233 });
    assert.deepEqual(res, { ok: true, echo: { ping: 233 } });
  } finally {
    fs.rmSync(tmpAg, { recursive: true, force: true });
  }
});

test('startSidecarDaemon backs off to ACTIVE_POLL_MS in steady state without breaking custom idlePollMs', async () => {
  assert.equal(ACTIVE_POLL_MS, 20000);
  let ticks = 0;
  const daemon = startSidecarDaemon({
    fastPollMs: 10,
    idlePollMs: 15,
    activePollMs: 85,
    logger: () => {},
    deps: {
      queryWindow: async () => {
        ticks++;
        return { running: true, pageFound: true, active: true, hasIpcBridge: false, origin: 'https://127.0.0.1:50002' };
      },
      isBridgeAlive: () => true,
      ensureBridge: async () => {},
      hotInject: async () => true,
      getBundleStamp: () => 's1',
      readInjectedBundleStamp: () => 's1',
      isChineseEnabled: () => false
    }
  });
  try {
    await new Promise(r => setTimeout(r, 55));
    assert.equal(ticks, 1, 'steady-state noop must wait activePollMs (85ms), not idlePollMs (15ms)');
    await new Promise(r => setTimeout(r, 55));
    assert.equal(ticks >= 2, true, 'daemon should fire next poll after activePollMs elapses');
  } finally {
    await daemon.stop();
  }
});

test('tickSidecarLive preserves healthy bridge when CDP probe hits transient timeout (cdp_eval_timeout)', async () => {
  let inactiveCalled = 0;
  let injectCalled = 0;
  const logs = [];
  const { logStateChange } = require('./sidecar-live');

  const res = await tickSidecarLive({
    queryWindow: async () => ({
      running: true,
      cdpEnabled: true,
      cdpPort: 58321,
      pageFound: false,
      reason: 'cdp_eval_timeout',
      origin: 'https://127.0.0.1:51052'
    }),
    onInactive: async () => { inactiveCalled++; },
    hotInject: async () => { injectCalled++; return true; }
  });

  assert.equal(res.action, 'waiting');
  assert.equal(res.reason, 'cdp_busy');
  assert.equal(inactiveCalled, 0, 'transient CDP timeout must NOT tear down healthy live bridge');
  assert.equal(injectCalled, 0, 'transient CDP timeout must NOT trigger bundle re-injection');

  const lastKeyRef = { current: null };
  logStateChange(lastKeyRef, res, line => logs.push(line));
  assert.equal(logs.length, 1);
  assert.match(logs[0], /keeping live bridge active/);
});

test('sidecar ui-server exposes full live-host bridge (/api/live), allowlisted /api/ls-rpc, bundle assets, and safe /api/open-external', async () => {
  const { startSidecarUiServer } = require('./sidecars/live-loader/ui-server');
  const pages = new Map();
  const gets = new Map();
  const posts = new Map();

  class MockResponse {
    constructor(body, init = {}) {
      this.body = body;
      this.init = init;
    }
  }
  class MockSidecarApp {
    constructor() {
      this.config = { conversationId: '11111111-2222-4333-8444-555555555555' };
    }
    page(route, handler) { pages.set(route, handler); }
    api(route, handler, method = 'POST') {
      if (method === 'GET') gets.set(route, handler);
      else posts.set(route, handler);
    }
    run() { return { port: 49998, async close() {} }; }
  }

  const tmpAg = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-ui-full-'));
  fs.mkdirSync(path.join(tmpAg, 'conversations'), { recursive: true });
  let capturedLsRpc = null;
  let capturedLiveRoute = null;

  try {
    const srv = await startSidecarUiServer({
      agDir: tmpAg,
      importSidecarSdk: async () => ({ SidecarApp: MockSidecarApp, Response: MockResponse }),
      deps: {
        localApi: {
          normalizeLoopbackOrigin: v => v,
          connect: async () => ({
            origin: 'https://127.0.0.1:54111',
            origins: ['https://127.0.0.1:54111'],
            call: async (method, body) => {
              capturedLsRpc = { method, body };
              return { generatorMetadata: [{ stepIndex: 1 }] };
            }
          })
        },
        collector: {
          collect: async () => null,
          fetchQuotaSnapshotFromHost: async () => ({ ok: true, snapshot: { pools: [] } }),
          collectTokenHistoryAsync: async () => ({ summary: { grandTotalTokens: 100 } }),
          getContextUnlockStatus: async () => ({ status: 'unpatched' }),
          getPluginSettings: () => ({ sidecarChinese: true, showCliButton: false, panelLanguage: 'zh-CN' }),
          savePluginSettings: () => ({ ok: true })
        },
        cli: {
          queryLiveWindow: async () => ({ running: true, cdpEnabled: false, origins: ['https://127.0.0.1:54111'] })
        },
        sidecarLive: {
          getSidecarPluginStatus: () => ({ installed: true, scriptExists: true, runtimeLog: { tail: [] } })
        },
        asarEngine: { getStateDir: () => tmpAg },
        liveHost: {
          ALLOWED_ROUTES: ['/get-settings', '/runtime-info', '/quota', '/shutdown'],
          LIVE_CAPABILITIES: { quota: true, settings: true, accounts: true },
          createLiveRequestHandler: () => (req, res) => {
            let buf = '';
            req.on('data', c => { buf += c.toString('utf8'); });
            req.on('end', () => {
              capturedLiveRoute = { url: req.url, body: JSON.parse(buf || '{}') };
              res.writeHead(200, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ ok: true, route: req.url, settings: { panelLanguage: 'zh-CN' } }));
            });
          }
        }
      }
    });

    assert.equal(gets.has('/meter-core.js'), true);
    assert.equal(gets.has('/meter-renderer.js'), true);
    assert.match(gets.get('/meter-core.js')().body, /__AGContextMeterCore/);
    assert.match(gets.get('/meter-renderer.js')().body, /__AGContextMeter/);

    const overview = await posts.get('/api/overview')({});
    assert.equal(overview.selectedConversationId, '11111111-2222-4333-8444-555555555555');
    assert.deepEqual(overview.meta.capabilities, { quota: true, settings: true, accounts: true });

    const liveRes = await posts.get('/api/live')({ route: '/get-settings', body: { email: 'default' } });
    assert.equal(liveRes.ok, true);
    assert.equal(liveRes.route, '/get-settings');
    assert.deepEqual(capturedLiveRoute, { url: '/get-settings', body: { email: 'default' } });

    const shutResp = await posts.get('/api/live')({ route: '/shutdown' });
    assert.match(JSON.parse(shutResp.body).error, /不允许/);

    const badRouteResp = await posts.get('/api/live')({ route: '/not-allowed' });
    assert.match(JSON.parse(badRouteResp.body).error, /不允许/);

    const rpcRes = await posts.get('/api/ls-rpc')({ method: 'GetCascadeTrajectoryGeneratorMetadata', body: { cascadeId: 'abc' } });
    assert.equal(rpcRes.ok, true);
    assert.equal(capturedLsRpc.method, 'GetCascadeTrajectoryGeneratorMetadata');
    assert.deepEqual(capturedLsRpc.body, { cascadeId: 'abc' });

    const badRpcResp = await posts.get('/api/ls-rpc')({ method: 'DeleteAllChats' });
    assert.match(JSON.parse(badRpcResp.body).error, /不允许/);

    const badUrlResp = await posts.get('/api/open-external')({ url: 'javascript:alert(1)' });
    assert.match(JSON.parse(badUrlResp.body).error, /仅允许/);

    await srv.close();
  } finally {
    fs.rmSync(tmpAg, { recursive: true, force: true });
  }
});

test('sidecar ui-server exposes autostart status and saves v0.9.2 opt-in display toggles', async () => {
  const { startSidecarUiServer } = require('./sidecars/live-loader/ui-server');
  const posts = new Map();

  class MockResponse {
    constructor(body, init = {}) {
      this.body = body;
      this.init = init;
    }
  }
  class MockSidecarApp {
    page() {}
    api(route, handler, method = 'POST') {
      if (method !== 'GET') posts.set(route, handler);
    }
    run() { return { port: 49996, async close() {} }; }
  }

  const tmpAg = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-ui-v092-'));
  fs.mkdirSync(path.join(tmpAg, 'conversations'), { recursive: true });
  const storedSettings = {
    sidecarChinese: true,
    showCliButton: false,
    showComposerQuotaSummary: false,
    showTurnFooterStats: false,
    panelLanguage: 'zh-CN'
  };

  try {
    const srv = await startSidecarUiServer({
      agDir: tmpAg,
      importSidecarSdk: async () => ({ SidecarApp: MockSidecarApp, Response: MockResponse }),
      deps: {
        localApi: { normalizeLoopbackOrigin: v => v, connect: async () => null },
        collector: {
          collect: async () => null,
          fetchQuotaSnapshotFromHost: async () => ({ ok: true, snapshot: { pools: [] } }),
          collectTokenHistoryAsync: async () => ({ summary: {} }),
          getContextUnlockStatus: async () => ({ status: 'unpatched' }),
          getPluginSettings: () => ({ ...storedSettings }),
          savePluginSettings: (patch) => { Object.assign(storedSettings, patch); return { ok: true }; }
        },
        cli: { queryLiveWindow: async () => ({ running: true, cdpEnabled: false }) },
        sidecarLive: { getSidecarPluginStatus: () => ({ installed: true, scriptExists: true, runtimeLog: { tail: [] } }) },
        asarEngine: { getStateDir: () => tmpAg },
        autostart: { getAutostartStatus: () => ({ supported: true, enabled: true, platform: 'darwin', kind: 'launchagent', file: '/secret/home/path.plist' }) },
        liveHost: { LIVE_CAPABILITIES: {}, createLiveRequestHandler: () => () => {} }
      }
    });

    const ov = await posts.get('/api/overview')({});
    assert.equal(ov.ok, true);
    assert.deepEqual(ov.autostart, { supported: true, enabled: true, platform: 'darwin', kind: 'launchagent', method: 'launchagent', reason: null });
    assert.equal(ov.autostart.file, undefined, 'autostart payload must omit filesystem paths');
    assert.equal(ov.settings.showComposerQuotaSummary, false);
    assert.equal(ov.settings.composerBarPosition, 'inline');
    assert.equal(ov.settings.showTurnFooterStats, false);

    const saved = await posts.get('/api/settings')({
      showComposerQuotaSummary: true,
      composerBarPosition: 'below',
      showTurnFooterStats: true
    });
    assert.equal(saved.ok, true);
    assert.equal(saved.settings.showComposerQuotaSummary, true);
    assert.equal(saved.settings.composerBarPosition, 'below');
    assert.equal(saved.settings.showTurnFooterStats, true);

    await srv.close();
  } finally {
    fs.rmSync(tmpAg, { recursive: true, force: true });
  }
});

test('sidecar ui-server lightweight overview skips heavy collectors and caches queryLiveWindow across non-force polls', async () => {
  const { startSidecarUiServer } = require('./sidecars/live-loader/ui-server');
  const posts = new Map();

  class MockResponse {
    constructor(body, init = {}) {
      this.body = body;
      this.init = init;
    }
  }
  class MockSidecarApp {
    constructor() {
      this.config = { conversationId: 'aaaaaaaa-1111-4222-8333-bbbbbbbbbbbb' };
    }
    page() {}
    api(route, handler, method = 'POST') {
      if (method !== 'GET') posts.set(route, handler);
    }
    run() { return { port: 49997, async close() {} }; }
  }

  const tmpAg = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-ui-lw-'));
  fs.mkdirSync(path.join(tmpAg, 'conversations'), { recursive: true });

  let queryCalls = 0;
  let collectCalls = 0;
  let quotaCalls = 0;
  let tokensCalls = 0;
  let unlockCalls = 0;

  try {
    const srv = await startSidecarUiServer({
      agDir: tmpAg,
      importSidecarSdk: async () => ({ SidecarApp: MockSidecarApp, Response: MockResponse }),
      deps: {
        localApi: {
          normalizeLoopbackOrigin: v => v,
          connect: async () => ({
            origin: 'https://127.0.0.1:54112',
            origins: ['https://127.0.0.1:54112'],
            call: async () => ({ trajectorySummaries: {} })
          })
        },
        collector: {
          collect: async () => { collectCalls++; return null; },
          fetchQuotaSnapshotFromHost: async () => { quotaCalls++; return { ok: true, snapshot: { pools: [] } }; },
          collectTokenHistoryAsync: async () => { tokensCalls++; return { summary: { grandTotalTokens: 100 } }; },
          getContextUnlockStatus: async () => { unlockCalls++; return { status: 'unpatched' }; },
          getPluginSettings: () => ({ sidecarChinese: true, showCliButton: false, panelLanguage: 'zh-CN' }),
          savePluginSettings: () => ({ ok: true })
        },
        cli: {
          queryLiveWindow: async () => {
            queryCalls++;
            return { running: true, cdpEnabled: true, cdpPort: 58321, active: true, origins: ['https://127.0.0.1:54112'] };
          }
        },
        sidecarLive: {
          getSidecarPluginStatus: () => ({ installed: true, scriptExists: true, runtimeLog: { tail: [] } })
        },
        asarEngine: { getStateDir: () => tmpAg },
        liveHost: { LIVE_CAPABILITIES: { quota: true }, createLiveRequestHandler: () => () => {} }
      }
    });

    // 1. 首次非 force lightweight overview：应执行 1 次 queryLiveWindow，但跳过 4 个重型采集
    const lw1 = await posts.get('/api/overview')({ lightweight: true });
    assert.equal(lw1.ok, true);
    assert.equal(lw1.lightweight, true);
    assert.equal(lw1.meta.cdpPort, 58321);
    assert.equal(queryCalls, 1);
    assert.equal(collectCalls, 0);
    assert.equal(quotaCalls, 0);
    assert.equal(tokensCalls, 0);
    assert.equal(unlockCalls, 0);

    // 2. 15s TTL 内第二次非 force overview：复用 queryLiveWindow 缓存，并正常返回完整概览
    const fullNonForce = await posts.get('/api/overview')({ lightweight: false });
    assert.equal(fullNonForce.ok, true);
    assert.equal(Boolean(fullNonForce.lightweight), false);
    assert.equal(queryCalls, 1, '15s 内非 force overview 应复用 queryLiveWindow 缓存');
    assert.equal(quotaCalls, 1);
    assert.equal(tokensCalls, 1);
    assert.equal(unlockCalls, 1);

    // 3. /api/refresh (force: true) 必须绕过 TTL 缓存并忽略 lightweight
    const forced = await posts.get('/api/refresh')({ lightweight: true });
    assert.equal(forced.ok, true);
    assert.equal(Boolean(forced.lightweight), false);
    assert.equal(queryCalls, 2, '/api/refresh 必须绕过 queryLiveWindow 缓存');
    assert.equal(quotaCalls, 2);

    await srv.close();
  } finally {
    fs.rmSync(tmpAg, { recursive: true, force: true });
  }
});

test('sidecar ui-server v0.9.3 defaults showTurnFooterStats=true, persists nextPromptEnabled, and live-host allows /predict-next-prompt', async () => {
  const { startSidecarUiServer } = require('./sidecars/live-loader/ui-server');
  const liveHost = require('./live-host');
  assert.ok(liveHost.ALLOWED_ROUTES.includes('/predict-next-prompt'), 'live-host ALLOWED_ROUTES must include /predict-next-prompt');
  assert.equal(liveHost.ALLOWED_ROUTES.includes('/sidecar-chinese-toggle'), false, 'live-host ALLOWED_ROUTES must no longer include /sidecar-chinese-toggle');

  const posts = new Map();
  class MockResponse {
    constructor(body, init = {}) {
      this.body = body;
      this.init = init;
    }
  }
  class MockSidecarApp {
    page() {}
    api(route, handler, method = 'POST') {
      if (method !== 'GET') posts.set(route, handler);
    }
    run() { return { port: 49996, async close() {} }; }
  }

  const tmpAg = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-ui-v093-'));
  fs.mkdirSync(path.join(tmpAg, 'conversations'), { recursive: true });
  const storedSettings = {
    sidecarChinese: true,
    showCliButton: false,
    showComposerQuotaSummary: false,
    panelLanguage: 'zh-CN'
  };

  try {
    const srv = await startSidecarUiServer({
      agDir: tmpAg,
      importSidecarSdk: async () => ({ SidecarApp: MockSidecarApp, Response: MockResponse }),
      deps: {
        localApi: { normalizeLoopbackOrigin: v => v, connect: async () => null },
        collector: {
          collect: async () => null,
          fetchQuotaSnapshotFromHost: async () => ({ ok: true, snapshot: { pools: [] } }),
          collectTokenHistoryAsync: async () => ({ summary: {} }),
          getContextUnlockStatus: async () => ({ status: 'unpatched' }),
          getPluginSettings: () => ({ ...storedSettings }),
          savePluginSettings: (patch) => { Object.assign(storedSettings, patch); return { ok: true }; }
        },
        cli: { queryLiveWindow: async () => ({ running: true, cdpEnabled: false }) },
        sidecarLive: { getSidecarPluginStatus: () => ({ installed: true, scriptExists: true, runtimeLog: { tail: [] } }) },
        asarEngine: { getStateDir: () => tmpAg },
        autostart: { getAutostartStatus: () => ({ supported: true, enabled: false, platform: 'darwin', kind: 'launchagent' }) },
        liveHost: { LIVE_CAPABILITIES: {}, createLiveRequestHandler: () => () => {} }
      }
    });

    const ov = await posts.get('/api/overview')({});
    assert.equal(ov.ok, true);
    assert.equal(ov.settings.showTurnFooterStats, true, 'v0.9.3 showTurnFooterStats defaults to true');
    assert.equal(ov.settings.nextPromptEnabled, false, 'v0.9.3 nextPromptEnabled defaults to false');

    const saved = await posts.get('/api/settings')({ nextPromptEnabled: true, showTurnFooterStats: false });
    assert.equal(saved.ok, true);
    assert.equal(saved.settings.nextPromptEnabled, true);
    assert.equal(saved.settings.showTurnFooterStats, false);

    await srv.close();
  } finally {
    fs.rmSync(tmpAg, { recursive: true, force: true });
  }
});

test('CDP cold-start optimization: ensureBridge handoff, ready:false retry, and cross-process hot-inject lock dedup', async () => {
  const { tryAcquireHotInjectLock, BOOT_POLL_MS, FAST_POLL_MS } = require('./sidecar-live');
  assert.ok(BOOT_POLL_MS > 0 && BOOT_POLL_MS <= 350, `BOOT_POLL_MS should be fast (${BOOT_POLL_MS}ms)`);
  assert.ok(FAST_POLL_MS > BOOT_POLL_MS && FAST_POLL_MS <= 1000, `FAST_POLL_MS should be responsive (${FAST_POLL_MS}ms)`);

  // 1. ensureBridge receives live snapshot & ready:false aborts hotInject cleanly and retries
  let receivedLiveSnap = null;
  let injectCalls = 0;
  const liveObj = { running: true, pageFound: true, active: false, hasIpcBridge: false, origin: 'https://127.0.0.1:59001' };
  const retryRes = await tickSidecarLive({
    queryWindow: async () => liveObj,
    isBridgeAlive: () => false,
    ensureBridge: async (_origin, _opts, snap) => {
      receivedLiveSnap = snap;
      return { ready: false, reason: 'live_host_probe_failed' };
    },
    hotInject: async () => { injectCalls++; return true; },
    getBundleStamp: () => 'stamp-opt-1'
  });
  assert.equal(receivedLiveSnap, liveObj, 'ensureBridge must receive queried live snapshot to avoid duplicate CDP probe');
  assert.equal(retryRes.action, 'retry');
  assert.equal(retryRes.reason, 'live_host_probe_failed');
  assert.equal(injectCalls, 0, 'must not call hotInject when ensureBridge returned ready:false');

  // 2. Cross-process lock deduplication prevents concurrent double injection & reclaims stale locks
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-inject-lock-'));
  const lockPath = path.join(tmpDir, '.hot-inject.lock');
  try {
    const held = tryAcquireHotInjectLock(lockPath, 'https://127.0.0.1:59001');
    assert.equal(held.acquired, true);

    let secondInjects = 0;
    const blockedRes = await tickSidecarLive({
      queryWindow: async () => liveObj,
      isBridgeAlive: () => false,
      ensureBridge: async () => ({ ready: true }),
      hotInject: async () => { secondInjects++; return true; },
      getBundleStamp: () => 'stamp-opt-1',
      injectLockPath: lockPath
    });
    assert.equal(blockedRes.action, 'waiting');
    assert.equal(blockedRes.reason, 'inject_in_progress');
    assert.equal(secondInjects, 0, 'concurrent injector must yield when lock is held by live PID');

    held.release();
    assert.equal(fs.existsSync(lockPath), false, 'lock file must be removed on release');

    // Stale lock with dead PID is automatically reclaimed
    fs.writeFileSync(lockPath, JSON.stringify({ pid: 999999, origin: 'https://127.0.0.1:59001', startedAt: Date.now() - 20000 }), 'utf8');
    let reclaimedInjects = 0;
    const okRes = await tickSidecarLive({
      queryWindow: async () => liveObj,
      isBridgeAlive: () => false,
      ensureBridge: async () => ({ ready: true }),
      hotInject: async () => { reclaimedInjects++; return true; },
      getBundleStamp: () => 'stamp-opt-1',
      writeInjectedBundleStamp: () => {},
      injectLockPath: lockPath
    });
    assert.equal(okRes.action, 'injected');
    assert.equal(reclaimedInjects, 1);
    assert.equal(fs.existsSync(lockPath), false, 'reclaimed lock must be cleaned up after injection');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('CDP cold-start optimization: install.js fastInject skips history preload & blocking quota verify, and 32-bit WS masking preserves exact payloads', async () => {
  const http = require('node:http');
  const crypto = require('node:crypto');
  const { tryHotInjectDetailed } = require('./install');
  const { connectCdpWebSocket } = require('./local-api');

  const evaluatedExpressions = [];
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-fast-inject-'));
  const appDataDir = path.join(tmpDir, 'appdata');
  const stateDir = path.join(tmpDir, 'state');
  fs.mkdirSync(path.join(appDataDir, 'Antigravity'), { recursive: true });
  fs.mkdirSync(stateDir, { recursive: true });

  // Mock CDP HTTP + RFC6455 WebSocket server
  const wsServer = http.createServer((req, res) => {
    if (req.url === '/json/list') {
      const addr = wsServer.address();
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify([{
        id: 'page-1',
        type: 'page',
        url: 'https://127.0.0.1:59876/c/test',
        webSocketDebuggerUrl: `ws://127.0.0.1:${addr.port}/devtools/page/page-1`
      }]));
      return;
    }
    res.writeHead(404);
    res.end();
  });

  const serverSockets = new Set();
  wsServer.on('upgrade', (req, socket) => {
    serverSockets.add(socket);
    socket.on('close', () => serverSockets.delete(socket));
    const key = req.headers['sec-websocket-key'];
    const accept = crypto.createHash('sha1').update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
    socket.write(
      'HTTP/1.1 101 Switching Protocols\r\n' +
      'Upgrade: websocket\r\n' +
      'Connection: Upgrade\r\n' +
      `Sec-WebSocket-Accept: ${accept}\r\n\r\n`
    );
    let buf = Buffer.alloc(0);
    const sendServerText = (text) => {
      const payload = Buffer.from(text, 'utf8');
      let hdr;
      if (payload.length < 126) {
        hdr = Buffer.from([0x81, payload.length]);
      } else if (payload.length < 65536) {
        hdr = Buffer.alloc(4);
        hdr[0] = 0x81; hdr[1] = 126; hdr.writeUInt16BE(payload.length, 2);
      } else {
        hdr = Buffer.alloc(10);
        hdr[0] = 0x81; hdr[1] = 127; hdr.writeBigUInt64BE(BigInt(payload.length), 2);
      }
      socket.write(Buffer.concat([hdr, payload]));
    };
    socket.on('data', (chunk) => {
      buf = Buffer.concat([buf, chunk]);
      while (buf.length >= 2) {
        const opcode = buf[0] & 0x0f;
        const masked = (buf[1] & 0x80) !== 0;
        let len = buf[1] & 0x7f;
        let off = 2;
        if (len === 126) { if (buf.length < 4) return; len = buf.readUInt16BE(2); off = 4; }
        else if (len === 127) { if (buf.length < 10) return; len = Number(buf.readBigUInt64BE(2)); off = 10; }
        const maskLen = masked ? 4 : 0;
        if (buf.length < off + maskLen + len) return;
        let payload = buf.subarray(off + maskLen, off + maskLen + len);
        if (masked) {
          const m = buf.subarray(off, off + 4);
          const out = Buffer.alloc(len);
          for (let i = 0; i < len; i++) out[i] = payload[i] ^ m[i & 3];
          payload = out;
        }
        buf = buf.subarray(off + maskLen + len);
        if (opcode === 0x8) { socket.end(); return; }
        if (opcode === 0x1) {
          const msg = JSON.parse(payload.toString('utf8'));
          if (msg.method === 'EchoTest') {
            sendServerText(JSON.stringify({ id: msg.id, result: { echoed: msg.params.text } }));
          } else if (msg.method === 'Runtime.evaluate') {
            evaluatedExpressions.push(msg.params.expression);
            const expr = String(msg.params.expression || '');
            const isVerify = expr.includes('getBackendStatusForTest');
            sendServerText(JSON.stringify({
              id: msg.id,
              result: {
                result: {
                  type: isVerify ? 'object' : 'boolean',
                  value: isVerify
                    ? { rendererVersion: '0.9.3-7', backendStatus: { backendSource: 'live-host', backendVersion: '0.9.3-7' } }
                    : true
                }
              }
            }));
          }
        }
      }
    });
  });

  await new Promise(resolve => wsServer.listen(0, '127.0.0.1', resolve));
  const cdpPort = wsServer.address().port;
  fs.writeFileSync(path.join(appDataDir, 'Antigravity', 'DevToolsActivePort'), `${cdpPort}\n/devtools/browser/test\n`, 'utf8');

  try {
    // 1. Verify 32-bit word-aligned WS masking on odd-length & multi-KB UTF-8 payloads
    const ws = await connectCdpWebSocket(`ws://127.0.0.1:${cdpPort}/devtools/page/page-1`, { timeoutMs: 3000 });
    const testPayloads = ['a', 'ab', 'abc', 'abcd', 'abcde', '中文🎉'.repeat(4099) + 'X'];
    for (let idx = 0; idx < testPayloads.length; idx++) {
      const expected = testPayloads[idx];
      const reply = await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('WS echo timeout')), 2000);
        ws.addEventListener('message', function onMsg(ev) {
          const parsed = JSON.parse(ev.data);
          if (parsed.id === idx + 1) {
            clearTimeout(timer);
            resolve(parsed.result.echoed);
          }
        });
        ws.send(JSON.stringify({ id: idx + 1, method: 'EchoTest', params: { text: expected } }));
      });
      assert.equal(reply, expected, `32-bit WS masking must round-trip payload #${idx} (len=${expected.length})`);
    }
    ws.close();

    // 2. Verify fastInject skips __AGContextMeterHistory preload, skips verifyHotReloadAndRefreshQuota, and combines preamble into 1 eval
    const report = await tryHotInjectDetailed({
      port: cdpPort,
      strictPort: true,
      appDataDir,
      stateDir,
      agDir: stateDir,
      fastInject: true,
      liveVerified: true,
      bundleStamp: 'fast-stamp-1',
      liveInfo: {
        port: 55111,
        token: 'tok-fast',
        origin: 'https://127.0.0.1:59876',
        origins: ['https://127.0.0.1:59876'],
        version: '0.9.3-7',
        backendSource: 'live-host'
      }
    });
    assert.equal(report.ok, true);
    assert.equal(report.injectedCount, 1);
    const nonBundleExprs = evaluatedExpressions.filter(e => e.length < 100000);
    assert.equal(nonBundleExprs.some(e => e.includes('window.__AGContextMeterHistory=')), false, 'fastInject with live-host must skip __AGContextMeterHistory preload');
    assert.equal(nonBundleExprs.some(e => e.includes('verifyHotReloadAndRefreshQuota')), false, 'fastInject must skip blocking verifyHotReloadAndRefreshQuota');
    assert.ok(nonBundleExprs.some(e => e.includes('getBackendStatusForTest')), 'fastInject should still collect lightweight sync renderer/backend status');
    assert.ok(evaluatedExpressions[0].includes('window.__AGContextMeterLive=') && evaluatedExpressions[0].includes('window.__AGContextMeterPendingStamp='), 'bootstrap globals should be batched into a single preamble eval');
  } finally {
    for (const s of serverSockets) { try { s.destroy(); } catch {} }
    try { wsServer.closeAllConnections?.(); } catch {}
    await new Promise(resolve => wsServer.close(resolve));
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('cli.js launchAntigravityWithCdp restart ignores ANTIGRAVITY_LS_ADDRESS when checking process exit', async () => {
  const { launchAntigravityWithCdp } = require('./cli');
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-cli-env-'));
  const prevLsAddr = process.env.ANTIGRAVITY_LS_ADDRESS;
  process.env.ANTIGRAVITY_LS_ADDRESS = '127.0.0.1:55555';
  try {
    const fakeAsar = path.join(tmpDir, 'Antigravity.app', 'Contents', 'Resources', 'app.asar');
    const fakeExec = path.join(tmpDir, 'Antigravity.app', 'Contents', 'MacOS', 'Antigravity');
    fs.mkdirSync(path.dirname(fakeAsar), { recursive: true });
    fs.mkdirSync(path.dirname(fakeExec), { recursive: true });
    fs.writeFileSync(fakeAsar, 'asar', 'utf8');
    fs.writeFileSync(fakeExec, 'bin', 'utf8');

    const spawnCalls = [];
    const res = await launchAntigravityWithCdp({
      customPath: fakeAsar,
      platform: 'darwin',
      port: 0,
      restart: true,
      settleMs: 0,
      quitTimeoutMs: 1000,
      waitForCdp: false,
      allowProcessCheckInTest: true,
      queryLiveWindow: async () => ({ running: true, cdpEnabled: false }),
      execFileSync: () => '',
      spawn: (cmd, args) => {
        spawnCalls.push([cmd, args]);
        return { unref() {} };
      }
    });
    assert.equal(res.launched, true);
    assert.equal(res.restarted, true);
    assert.equal(spawnCalls.length, 1);
  } finally {
    if (prevLsAddr === undefined) delete process.env.ANTIGRAVITY_LS_ADDRESS;
    else process.env.ANTIGRAVITY_LS_ADDRESS = prevLsAddr;
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('stale live-host auto-reclaim: sidecar-live shuts down previousLiveInfo after inject & isSupersededByNewerLiveSession detects takeover', async () => {
  const { isSupersededByNewerLiveSession } = require('./live-host');
  const liveObj = { running: true, pageFound: true, active: false, hasIpcBridge: false, origin: 'https://127.0.0.1:59465' };
  const oldBridge = { pid: 56229, port: 55739, token: 'old-tok', origin: 'https://127.0.0.1:55720' };

  // 1. Hot-inject fails -> previousLiveInfo must NOT be shut down prematurely
  const shutdownCallsFail = [];
  const failRes = await tickSidecarLive({
    queryWindow: async () => liveObj,
    isBridgeAlive: () => false,
    ensureBridge: async () => ({ ready: true, previousLiveInfo: oldBridge }),
    hotInject: async () => false,
    shutdownBridge: async (info) => { shutdownCallsFail.push(info); },
    getBundleStamp: () => 'stamp-reclaim'
  });
  assert.equal(failRes.action, 'retry');
  assert.equal(shutdownCallsFail.length, 0, 'failed inject must preserve previousLiveInfo');

  // 2. Hot-inject succeeds -> previousLiveInfo is gracefully shut down
  const shutdownCallsOk = [];
  const okRes = await tickSidecarLive({
    queryWindow: async () => liveObj,
    isBridgeAlive: () => false,
    ensureBridge: async () => ({ ready: true, previousLiveInfo: oldBridge }),
    hotInject: async () => true,
    shutdownBridge: async (info) => { shutdownCallsOk.push(info); },
    getBundleStamp: () => 'stamp-reclaim',
    writeInjectedBundleStamp: () => {}
  });
  assert.equal(okRes.action, 'injected');
  assert.equal(shutdownCallsOk.length, 1);
  assert.equal(shutdownCallsOk[0].pid, 56229);

  // 3. live-host self-check detects live newer owner in .live-session.json, ignores self or dead PID
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-supersede-'));
  const stampFile = path.join(tmpDir, '.live-session.json');
  try {
    assert.equal(isSupersededByNewerLiveSession(stampFile, 1001, 'tok-a'), false);
    fs.writeFileSync(stampFile, JSON.stringify({ pid: 1001, token: 'tok-a' }), 'utf8');
    assert.equal(isSupersededByNewerLiveSession(stampFile, 1001, 'tok-a', () => true), false, 'same pid + token is not superseded');

    fs.writeFileSync(stampFile, JSON.stringify({ pid: 2002, token: 'tok-b' }), 'utf8');
    assert.equal(isSupersededByNewerLiveSession(stampFile, 1001, 'tok-a', () => false), false, 'dead newer pid must not trigger self-retire');
    assert.equal(isSupersededByNewerLiveSession(stampFile, 1001, 'tok-a', (pid) => pid === 2002), true, 'live newer pid supersedes old live-host');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('sidecar ui-server exposes /api/clipboard fallback and live-loader/renderer wire multi-layer clipboard copy', async () => {
  const { startSidecarUiServer, getClipboardCommands, writeSystemClipboard } = require('./sidecars/live-loader/ui-server');
  const posts = new Map();
  class MockResponse {
    constructor(body, init = {}) {
      this.body = body;
      this.init = init;
    }
  }
  class MockSidecarApp {
    page() {}
    api(route, handler, method = 'POST') {
      if (method !== 'GET') posts.set(route, handler);
    }
    run() { return { port: 49994, async close() {} }; }
  }

  const macCmds = getClipboardCommands('darwin', { LC_ALL: 'C', LANG: '' });
  assert.equal(macCmds[0].cmd, 'pbcopy');
  assert.equal(macCmds[0].env.LC_ALL, undefined);
  assert.equal(macCmds[0].env.LANG, 'en_US.UTF-8');
  assert.deepEqual(getClipboardCommands('win32', {}).map(c => c.cmd), ['powershell.exe', 'clip.exe']);
  assert.equal(getClipboardCommands('linux', { WAYLAND_DISPLAY: 'wayland-1' })[0].cmd, 'wl-copy');

  const capturedSpawns = [];
  const tmpAg = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-ui-clip-'));
  fs.mkdirSync(path.join(tmpAg, 'conversations'), { recursive: true });
  try {
    const srv = await startSidecarUiServer({
      agDir: tmpAg,
      importSidecarSdk: async () => ({ SidecarApp: MockSidecarApp, Response: MockResponse }),
      deps: {
        spawnSync: (cmd, args, opts) => {
          capturedSpawns.push({ cmd, args, opts });
          return { status: 0, error: null };
        },
        localApi: { normalizeLoopbackOrigin: v => v, connect: async () => null },
        collector: {
          collect: async () => null,
          fetchQuotaSnapshotFromHost: async () => ({ ok: true, snapshot: { pools: [] } }),
          collectTokenHistoryAsync: async () => ({ summary: {} }),
          getContextUnlockStatus: async () => ({ status: 'unpatched' }),
          getPluginSettings: () => ({}),
          savePluginSettings: () => ({ ok: true })
        },
        cli: { queryLiveWindow: async () => ({ running: false }) },
        sidecarLive: { getSidecarPluginStatus: () => ({ installed: true }) },
        asarEngine: { getStateDir: () => tmpAg },
        liveHost: { ALLOWED_ROUTES: [], LIVE_CAPABILITIES: {}, createLiveRequestHandler: () => () => {} }
      }
    });

    assert.equal(posts.has('/api/clipboard'), true);
    const clipRes = await posts.get('/api/clipboard')({ text: 'antigravity-meter live 中文' });
    assert.equal(clipRes.ok, true);
    assert.equal(capturedSpawns.length, 1);
    assert.equal(capturedSpawns[0].opts.input, 'antigravity-meter live 中文');
    assert.deepEqual(capturedSpawns[0].opts.stdio, ['pipe', 'ignore', 'ignore']);

    const badRes = await posts.get('/api/clipboard')({ text: 42 });
    assert.match(JSON.parse(badRes.body).error, /must be a string/);
    assert.deepEqual(writeSystemClipboard('', { spawnSyncImpl: () => { throw new Error('unused'); } }), { ok: true, method: 'noop' });

    const loaderAppSrc = fs.readFileSync(path.join(__dirname, 'sidecars', 'live-loader', 'app.js'), 'utf8');
    assert.ok(loaderAppSrc.includes("document.execCommand('copy')"), 'live-loader app.js must fall back to execCommand copy');
    assert.ok(loaderAppSrc.includes("api('/api/clipboard'"), 'live-loader app.js must fall back to /api/clipboard');
    assert.ok(loaderAppSrc.includes('copyText: (text) => api(\'/api/clipboard\''), 'live-loader must expose contextMeterAPI.copyText');

    const rendererSrc = fs.readFileSync(path.join(__dirname, 'meter-renderer.js'), 'utf8');
    assert.ok(rendererSrc.includes("window.contextMeterAPI?.copyText"), 'meter-renderer.js must support sidecar backend clipboard fallback');

    await srv.close();
  } finally {
    fs.rmSync(tmpAg, { recursive: true, force: true });
  }
});

test('shouldTakeOverExternalBridge & createManagedBridgeController supersede stale or external macOS Node bridges', async () => {
  const { shouldTakeOverExternalBridge, createManagedBridgeController } = require('./sidecar-live');

  // 1. Stale version triggers takeover
  assert.equal(
    shouldTakeOverExternalBridge(
      { pid: 17336, version: '0.9.17', hostBuildId: 'abc123', managedBySidecar: false, isElectronHelper: false },
      { selfPid: 43945, currentVersion: '0.9.19', expectedHostBuildId: 'abc123', platform: 'win32', isElectronHelper: false }
    ),
    true
  );

  // 2. Stale or missing hostBuildId triggers takeover
  assert.equal(
    shouldTakeOverExternalBridge(
      { pid: 17336, version: '0.9.19', hostBuildId: 'oldbuild', managedBySidecar: false, isElectronHelper: false },
      { selfPid: 43945, currentVersion: '0.9.19', expectedHostBuildId: 'newbuild', platform: 'linux', isElectronHelper: false }
    ),
    true
  );

  // 3. macOS Antigravity Helper supersedes unmanaged third-party Node bridge even when version & build match
  assert.equal(
    shouldTakeOverExternalBridge(
      { pid: 17336, version: '0.9.19', hostBuildId: 'same123', managedBySidecar: false, isElectronHelper: false },
      { selfPid: 43945, currentVersion: '0.9.19', expectedHostBuildId: 'same123', platform: 'darwin', isElectronHelper: true }
    ),
    true
  );

  // 4. Matching Helper-managed bridge is reused cleanly
  assert.equal(
    shouldTakeOverExternalBridge(
      { pid: 43944, version: '0.9.19', hostBuildId: 'same123', managedBySidecar: true, isElectronHelper: true },
      { selfPid: 43945, currentVersion: '0.9.19', expectedHostBuildId: 'same123', platform: 'darwin', isElectronHelper: true }
    ),
    false
  );

  // 5. Full tickSidecarLive + createManagedBridgeController takeover flow shuts down superseded external Node bridge
  const staleSession = {
    pid: 17336,
    port: 56326,
    token: 'old-token',
    origin: 'http://127.0.0.1:56301',
    origins: ['http://127.0.0.1:56301'],
    version: '0.9.17',
    hostBuildId: 'stale-build',
    managedBySidecar: false,
    isElectronHelper: false
  };
  let startedCount = 0;
  const shutdownTargets = [];
  const bridgeCtrl = createManagedBridgeController({
    isBridgeAlive: () => true,
    readLiveSessionInfo: () => staleSession,
    isPidAlive: (pid) => pid === 17336,
    takeoverOptions: {
      selfPid: 43945,
      currentVersion: '0.9.19',
      expectedHostBuildId: 'fresh-build',
      platform: 'darwin',
      isElectronHelper: true
    },
    startManagedBridge: async ({ origin, origins }) => {
      startedCount++;
      return {
        pid: 43945,
        port: 59999,
        token: 'new-helper-token',
        origin,
        origins: origins || [origin],
        async close() {}
      };
    }
  });

  // External stale Node bridge must NOT be treated as reusable
  assert.equal(bridgeCtrl.isExternalBridgeReusable('http://127.0.0.1:56301'), false);

  const tickRes = await tickSidecarLive({
    queryWindow: async () => ({
      running: true,
      pageFound: true,
      active: true,
      hasIpcBridge: false,
      origin: 'http://127.0.0.1:56301',
      origins: ['http://127.0.0.1:56301']
    }),
    isBridgeAlive: (origin) => bridgeCtrl.isManagedAlive(origin) || bridgeCtrl.isExternalBridgeReusable(origin),
    ensureBridge: (origin, opts, liveSnap) => bridgeCtrl.ensure(origin, opts, liveSnap),
    shutdownBridge: async (prev) => { shutdownTargets.push(prev); },
    hotInject: async () => true,
    getBundleStamp: () => 'stamp-same',
    readInjectedBundleStamp: () => 'stamp-same',
    writeInjectedBundleStamp: () => {},
    useInjectLock: false
  });

  assert.equal(tickRes.action, 'injected');
  assert.equal(tickRes.reason, 'bridge_refreshed');
  assert.equal(startedCount, 1);
  assert.equal(shutdownTargets.length, 1);
  assert.equal(shutdownTargets[0].pid, 17336);
  assert.equal(bridgeCtrl.isManagedAlive('http://127.0.0.1:56301'), true);
  await bridgeCtrl.close();
});
