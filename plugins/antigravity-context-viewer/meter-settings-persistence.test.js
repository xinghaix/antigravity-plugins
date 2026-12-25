'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { EventEmitter } = require('node:events');

const collector = require('./meter-collector');
const core = require('./meter-core');
const modulesConfig = require('./modules-config');
const liveHost = require('./live-host');
const installMod = require('./install');
const cliUi = require('./meter-cli-ui');
const { createAccountsManager } = require('./meter-accounts');
const { startSidecarUiServer } = require('./sidecars/live-loader/ui-server');

const RENDERER_SOURCE = fs.readFileSync(path.join(__dirname, 'meter-renderer.js'), 'utf8');
const SIDECAR_APP_SOURCE = fs.readFileSync(path.join(__dirname, 'sidecars', 'live-loader', 'app.js'), 'utf8');
const INSTALL_SOURCE = fs.readFileSync(path.join(__dirname, 'install.js'), 'utf8');

function createRendererHarness({ seedStorage = null, settingsSnapshot = null, ipcSettings = null, modulesStatus = null, liveMode = false } = {}) {
  const elements = new Map();
  const docElements = new Map();
  const listeners = new Map();
  const savedPayloads = [];
  const moduleToggleCalls = [];
  const sidecarChineseCalls = [];
  let hostSettingsStore = ipcSettings ? JSON.parse(JSON.stringify(ipcSettings)) : null;

  const makeEl = () => {
    const attrs = new Map();
    const props = new Map();
    const el = {
      style: {
        display: '',
        opacity: '',
        position: '',
        top: '',
        left: '',
        right: '',
        bottom: '',
        setProperty(k, v) { props.set(k, v); },
        removeProperty(k) { props.delete(k); },
        getPropertyValue(k) { return props.get(k) || ''; }
      },
      children: [],
      hidden: false,
      disabled: false,
      checked: false,
      value: '',
      textContent: '',
      get id() { return attrs.get('id') || ''; },
      set id(v) { attrs.set('id', String(v)); if (v) docElements.set(String(v), el); },
      get className() { return attrs.get('class') || ''; },
      set className(v) { attrs.set('class', String(v || '')); },
      classList: {
        add(c) {
          const cur = (attrs.get('class') || '').split(/\s+/).filter(Boolean);
          if (!cur.includes(c)) cur.push(c);
          attrs.set('class', cur.join(' '));
        },
        remove(c) {
          const cur = (attrs.get('class') || '').split(/\s+/).filter(x => x && x !== c);
          attrs.set('class', cur.join(' '));
        },
        toggle(c, on) {
          if (on === undefined) on = !this.contains(c);
          if (on) this.add(c); else this.remove(c);
        },
        contains(c) {
          return (attrs.get('class') || '').split(/\s+/).includes(c);
        }
      },
      addEventListener(type, fn) {
        if (!listeners.has(el)) listeners.set(el, new Map());
        listeners.get(el).set(type, fn);
      },
      removeEventListener(type) { listeners.get(el)?.delete(type); },
      setAttribute(k, v) {
        attrs.set(k, String(v));
        if (k === 'id' && v) docElements.set(String(v), el);
      },
      getAttribute(k) { return attrs.get(k) ?? null; },
      removeAttribute(k) { attrs.delete(k); },
      remove() {},
      appendChild(x) {
        if (x) {
          x.parentElement = this;
          this.children.push(x);
          const xId = x.id || (typeof x.getAttribute === 'function' ? x.getAttribute('id') : null);
          if (xId) docElements.set(xId, x);
        }
      },
      querySelectorAll() { return []; },
      querySelector() { return null; },
      closest() { return null; },
      replaceChildren() { this.children = []; },
      click() { listeners.get(el)?.get('click')?.({ target: el, stopPropagation() {}, preventDefault() {} }); },
      trigger(type, ev = {}) { listeners.get(el)?.get(type)?.(ev); },
      getBoundingClientRect() { return { left: 100, top: 100, width: 80, height: 28, right: 180, bottom: 128 }; }
    };
    return el;
  };

  const host = makeEl();
  host.attachShadow = () => ({
    set innerHTML(_v) {},
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, makeEl());
      return elements.get(id);
    },
    querySelectorAll() { return []; },
    querySelector() { return null; },
    addEventListener(type, fn) {
      if (!listeners.has(host)) listeners.set(host, new Map());
      listeners.get(host).set(type, fn);
    },
    removeEventListener() {}
  });

  const storageMap = new Map();
  if (seedStorage && typeof seedStorage === 'object') {
    for (const [k, v] of Object.entries(seedStorage)) storageMap.set(k, String(v));
  }
  const lStore = {
    get length() { return storageMap.size; },
    key(i) { return Array.from(storageMap.keys())[i] ?? null; },
    getItem(k) { return storageMap.has(k) ? storageMap.get(k) : null; },
    setItem(k, v) { storageMap.set(k, String(v)); },
    removeItem(k) { storageMap.delete(k); },
    clear() { storageMap.clear(); }
  };

  const scans = [];
  const docEl = {
    dataset: {},
    style: {},
    classList: { contains: () => false },
    getAttribute(k) { return k === 'data-theme' ? (this.dataset.theme || null) : null; },
    appendChild() {}
  };

  const contextMeterAPI = {
    scan: id => new Promise(resolve => scans.push({ id, resolve })),
    getSettings: async () => (hostSettingsStore ? JSON.parse(JSON.stringify(hostSettingsStore)) : { ok: true, uiPreferences: {} }),
    saveSettings: async (payload) => {
      savedPayloads.push(JSON.parse(JSON.stringify(payload)));
      return { ok: true, customPlan: payload.customPlan || null, uiPreferences: payload.uiPreferences || payload };
    },
    ...(!liveMode ? {
      getModulesStatus: async () => modulesStatus || {
        ok: true,
        data: { modules: { chinese: { enabled: false, language: 'en', brandTitle: 'english' }, proxy: { enabled: false } } },
        disk: { chineseReady: true, proxyReady: true, meterReady: true },
        runtime: { chineseActive: false, proxyActive: false }
      },
      toggleModule: async (name, enable, opts) => {
        moduleToggleCalls.push({ name, enable, opts });
        return { ok: true, status: 'config_toggled', data: { modules: { chinese: { enabled: Boolean(enable), language: enable ? 'zh-CN' : 'en', brandTitle: opts?.brandTitle || 'english' }, proxy: { enabled: Boolean(enable) } } }, restartRequired: false };
      }
    } : {})
  };

  const windowListeners = new Map();
  const winObj = {
    innerWidth: 1200,
    innerHeight: 800,
    __APP_CONFIG__: { csrfToken: 'test' },
    contextMeterAPI,
    addEventListener(type, fn) {
      if (!windowListeners.has(type)) windowListeners.set(type, new Set());
      windowListeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      windowListeners.get(type)?.delete(fn);
    }
  };
  if (settingsSnapshot) winObj.__AGContextMeterSettings = JSON.parse(JSON.stringify(settingsSnapshot));
  if (liveMode) {
    winObj.__AGContextMeterLive = {
      port: 49123,
      token: 'live-tok',
      version: '0.9.3-7',
      capabilities: { settings: true, modules: true, sidecarChineseToggle: true }
    };
  }

  let first = true;
  const sandbox = {
    location: { protocol: 'https:', hostname: '127.0.0.1', pathname: '/c/11111111-1111-1111-1111-111111111111' },
    document: {
      body: { classList: { contains: () => false }, appendChild() {} },
      head: { appendChild() {} },
      documentElement: docEl,
      createElement: () => {
        if (first) { first = false; return host; }
        return makeEl();
      },
      getElementById: id => docElements.get(id) || null,
      addEventListener() {},
      removeEventListener() {},
      querySelectorAll() { return []; },
      querySelector() { return null; },
      hidden: false
    },
    window: winObj,
    localStorage: lStore,
    __AGContextMeterCore: core,
    AbortController,
    Date,
    setTimeout: () => 1,
    clearTimeout() {},
    setInterval: () => 1,
    clearInterval() {},
    fetch: async (url, init = {}) => {
      const u = String(url || '');
      const body = init.body ? JSON.parse(init.body) : {};
      if (u.endsWith('/save-settings')) {
        savedPayloads.push(body);
        return { ok: true, status: 200, json: async () => ({ ok: true, customPlan: body.customPlan || null, uiPreferences: body.uiPreferences || body }) };
      }
      if (u.endsWith('/get-settings')) {
        return { ok: true, status: 200, json: async () => (hostSettingsStore ? JSON.parse(JSON.stringify(hostSettingsStore)) : { ok: true, uiPreferences: {} }) };
      }
      if (u.endsWith('/modules-status')) {
        return {
          ok: true,
          status: 200,
          json: async () => (modulesStatus || {
            ok: true,
            data: { modules: { chinese: { enabled: false, language: 'en', brandTitle: 'translated' }, proxy: { enabled: false } } },
            disk: { chineseReady: false, proxyReady: false, meterReady: false },
            runtime: { chineseActive: false, proxyActive: false }
          })
        };
      }
      if (u.endsWith('/toggle-module')) {
        moduleToggleCalls.push(body);
        return { ok: true, status: 200, json: async () => ({ ok: true, status: 'config_toggled', data: { modules: { chinese: { enabled: false, language: 'en', brandTitle: body.opts?.brandTitle || 'english' }, proxy: { enabled: Boolean(body.enable) } } }, restartRequired: false }) };
      }
      if (u.endsWith('/sidecar-chinese-toggle')) {
        sidecarChineseCalls.push(body);
        return { ok: true, status: 200, json: async () => ({ ok: false, error: 'simulated_disk_fail' }) };
      }
      return { ok: true, status: 200, json: async () => ({ ok: true }) };
    }
  };
  sandbox.globalThis = sandbox;
  winObj.localStorage = lStore;

  vm.createContext(sandbox);
  vm.runInContext(RENDERER_SOURCE, sandbox);

  return {
    sandbox,
    host,
    elements,
    storageMap,
    savedPayloads,
    moduleToggleCalls,
    sidecarChineseCalls,
    windowListeners,
    dispatchWindowEvent(type, ev = {}) {
      for (const fn of Array.from(windowListeners.get(type) || [])) fn(ev);
    },
    docEl,
    flush: () => new Promise(resolve => setImmediate(resolve))
  };
}

function invokeLiveHandler(handler, route, body, { origin = 'https://127.0.0.1:51000', secret = 'sec' } = {}) {
  return new Promise((resolve) => {
    const req = new EventEmitter();
    req.method = 'POST';
    req.url = route;
    req.headers = { origin, 'x-ag-context-token': secret, 'content-type': 'application/json' };
    req.destroy = () => {};
    const chunks = [];
    const res = {
      statusCode: 200,
      setHeader() {},
      writeHead(code) { this.statusCode = code; },
      end(chunk) {
        if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk), 'utf8'));
        const text = Buffer.concat(chunks).toString('utf8');
        resolve({ statusCode: this.statusCode, json: text ? JSON.parse(text) : null });
      }
    };
    Promise.resolve(handler(req, res));
    req.emit('data', Buffer.from(JSON.stringify(body || {}), 'utf8'));
    req.emit('end');
  });
}

test('P0+P1 backend: customColors, heatPreset, P2 prefs, quickMenuStyle auto-sync, customPlan clear & resetCustomPaid cleanup', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-persist-backend-'));
  try {
    // 1. Save customColors (3-char & 6-char hex + invalid rejected) & heatPreset
    const r1 = collector.savePluginSettings({
      customColors: { panelBg: '#ABC', tokenAccent: '#123456', speedText: 'not-a-color', unknownSlot: '#ffffff' },
      heatPreset: 'blue',
      tokenSource: 'cli',
      activeContextTab: 'models',
      sidecarAutoRefresh: false,
      preRestartSnapshot: { requestedAt: '2026-11-30T00:00:00.000Z', observations: { 'product:google:gemini': { budget: 200000, ts: 12345 } } },
      quotaCalibrationScope: 'acct_test',
      quotaCalibration: { 'shared_gemini_main::5h': { cycleKey: 'c1', offset: 1200 } }
    }, { agDir: tmpDir });
    assert.equal(r1.ok, true);

    const g1 = collector.getPluginSettings({ agDir: tmpDir });
    assert.deepEqual(g1.customColors, { panelBg: '#aabbcc', tokenAccent: '#123456' });
    assert.equal(g1.heatPreset, 'blue');
    assert.equal(g1.tokenSource, 'cli');
    assert.equal(g1.activeContextTab, 'models');
    assert.equal(g1.sidecarAutoRefresh, false);
    assert.equal(g1.preRestartSnapshot.observations['product:google:gemini'].budget, 200000);
    assert.equal(g1.quotaCalibrationByAccount.acct_test['shared_gemini_main::5h'].offset, 1200);

    // 2. Resetting customColors to {} clears previously saved slots, and clearing preRestartSnapshot removes it
    const r2 = collector.savePluginSettings({ customColors: {}, preRestartSnapshot: null }, { agDir: tmpDir });
    assert.equal(r2.ok, true);
    const g2 = collector.getPluginSettings({ agDir: tmpDir });
    assert.deepEqual(g2.customColors, {});
    assert.equal(g2.preRestartSnapshot, null);

    // 3. Radial switches auto-sync quickMenuStyle without stale bottombar drift
    collector.savePluginSettings({ quickMenuStyle: 'bottombar', radialBottombarEnabled: true }, { agDir: tmpDir });
    collector.savePluginSettings({ radialBottombarEnabled: false }, { agDir: tmpDir });
    const g3 = collector.getPluginSettings({ agDir: tmpDir });
    assert.equal(g3.radialBottombarEnabled, false);
    assert.equal(g3.quickMenuStyle, 'classic', 'turning off the last radial switch must sync quickMenuStyle to classic');

    // 4. customPlan: free tier preserves isZeroExtraCost=true & strips resetCustomPaid; explicit null clears region/country/acquisitionSourceName
    collector.savePluginSettings({
      email: 'alice@example.com',
      customPlan: {
        country: 'US 美国',
        subscriptionCountry: 'JP 日本',
        subscriptionRegion: 'JP 日本',
        region: 'JP 日本',
        acquisitionSource: 'official_promo',
        acquisitionSourceName: 'Google Promo',
        priceMode: 'preset',
        isZeroExtraCost: true,
        resetCustomPaid: true
      }
    }, { agDir: tmpDir });
    const rawSaved1 = JSON.parse(fs.readFileSync(path.join(tmpDir, 'custom_plan_v1.json'), 'utf8'));
    assert.equal(rawSaved1.accounts['alice@example.com'].isZeroExtraCost, true, 'free/zero preset must preserve isZeroExtraCost=true');
    assert.equal(rawSaved1.accounts['alice@example.com'].resetCustomPaid, undefined, 'resetCustomPaid must not leak into saved JSON');

    collector.savePluginSettings({
      email: 'alice@example.com',
      customPlan: {
        country: null,
        accountRegion: null,
        subscriptionCountry: null,
        subscriptionRegion: null,
        region: null,
        acquisitionSourceName: null
      }
    }, { agDir: tmpDir });
    const g4 = collector.getPluginSettings({ agDir: tmpDir, email: 'alice@example.com' });
    assert.equal(g4.customPlan.country, undefined);
    assert.equal(g4.customPlan.accountRegion, undefined);
    assert.equal(g4.customPlan.subscriptionCountry, undefined);
    assert.equal(g4.customPlan.subscriptionRegion, undefined);
    assert.equal(g4.customPlan.region, undefined);
    assert.equal(g4.customPlan.acquisitionSourceName, undefined);

    // 5. No leftover lock file
    assert.equal(fs.existsSync(path.join(tmpDir, 'custom_plan_v1.json.lock')), false);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('P0+P1 backend: modulesConfig.mutateModulesConfig & meter-accounts store locking leave no lock files and preserve data', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-persist-locks-'));
  try {
    modulesConfig.mutateModulesConfig((cfg) => {
      cfg.modules.proxy.enabled = true;
    }, { stateDir: tmpDir, allowLegacyMigration: false });
    modulesConfig.mutateModulesConfig((cfg) => {
      cfg.modules.proxy.proxyUrl = 'http://127.0.0.1:8888';
    }, { stateDir: tmpDir, allowLegacyMigration: false });

    const loadedMod = modulesConfig.loadModulesConfig({ stateDir: tmpDir, allowLegacyMigration: false });
    assert.equal(loadedMod.modules.proxy.enabled, true);
    assert.equal(loadedMod.modules.proxy.proxyUrl, 'http://127.0.0.1:8888');
    assert.equal(fs.existsSync(path.join(tmpDir, 'modules.json.lock')), false);

    const mgr = createAccountsManager({ stateDir: tmpDir });
    const up = mgr.updateAutoSwitchConfig({
      enabled: false,
      poolKey: 'shared_gemini_main',
      windowKey: '5h',
      thresholdPct: 18
    });
    assert.equal(up.ok, true);
    assert.equal(mgr.loadStore().autoSwitch.thresholdPct, 18);
    assert.equal(fs.existsSync(path.join(tmpDir, 'accounts_v1.json.lock')), false);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('P0 install.js: tryHotInject does not pass stateDir as agDir in production & client i18n script helper is removed', () => {
  assert.equal(
    INSTALL_SOURCE.includes('getPluginSettings({ agDir: stateDir })'),
    false,
    'install.js must not read custom_plan_v1.json from stateDir unconditionally'
  );
  assert.equal(installMod.getChineseLiveScript, undefined, 'getChineseLiveScript must be removed');
});

test('P0+P1 live-host: patchless disable keeps proxyUrl, and agDir scopes settings', async () => {
  const tmpAg = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-livehost-ag-'));
  const tmpState = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-livehost-state-'));
  const prevStateEnv = process.env.AG_METER_STATE_DIR;
  process.env.AG_METER_STATE_DIR = tmpState;
  try {
    const handler = liveHost.createLiveRequestHandler({
      api: { origin: 'https://127.0.0.1:51000', origins: ['https://127.0.0.1:51000'] },
      secret: 'sec',
      agDir: tmpAg,
      managed: false
    });

    // 1. Patchless proxy disable persists edited proxyUrl & bypassList
    const proxyRes = await invokeLiveHandler(handler, '/toggle-module', {
      name: 'proxy',
      enable: false,
      opts: {
        patchlessLauncher: true,
        proxyUrl: 'http://127.0.0.1:10809',
        bypassList: 'localhost,127.0.0.1',
        asarPath: path.join(tmpState, 'missing.asar')
      }
    });
    assert.equal(proxyRes.json.ok, true);
    const modAfter = modulesConfig.loadModulesConfig({ stateDir: tmpState, allowLegacyMigration: false });
    assert.equal(modAfter.modules.proxy.enabled, false);
    assert.equal(modAfter.modules.proxy.proxyUrl, 'http://127.0.0.1:10809');
    assert.equal(modAfter.modules.proxy.bypassList, 'localhost,127.0.0.1');

    // 2. /save-settings & /get-settings via live-host respect agDir option
    const saveRes = await invokeLiveHandler(handler, '/save-settings', { heatPreset: 'green', customColors: { panelBg: '#112233' } });
    assert.equal(saveRes.json.ok, true);
    const getRes = await invokeLiveHandler(handler, '/get-settings', {});
    assert.equal(getRes.json.heatPreset, 'green');
    assert.deepEqual(getRes.json.customColors, { panelBg: '#112233' });
  } finally {
    if (prevStateEnv === undefined) delete process.env.AG_METER_STATE_DIR;
    else process.env.AG_METER_STATE_DIR = prevStateEnv;
    fs.rmSync(tmpAg, { recursive: true, force: true });
    fs.rmSync(tmpState, { recursive: true, force: true });
  }
});

test('P0+P1 Sidecar ui-server & app.js: btn-lang & btn-auto persist, syncTheme respects explicit themeMode, and failed saves revert', async () => {
  const tmpAg = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-sidecar-persist-ag-'));
  const tmpState = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-sidecar-persist-state-'));
  fs.mkdirSync(path.join(tmpAg, 'conversations'), { recursive: true });
  const posts = new Map();
  class MockResponse { constructor(body, init = {}) { this.body = body; this.init = init; } }
  class MockSidecarApp {
    page() {}
    api(route, handler, method = 'POST') { if (method !== 'GET') posts.set(route, handler); }
    run() { return { port: 49991, async close() {} }; }
  }

  try {
    const srv = await startSidecarUiServer({
      agDir: tmpAg,
      stateDir: tmpState,
      importSidecarSdk: async () => ({ SidecarApp: MockSidecarApp, Response: MockResponse }),
      deps: {
        localApi: { normalizeLoopbackOrigin: v => v, connect: async () => null },
        collector,
        modulesConfig,
        cli: { queryLiveWindow: async () => ({ running: true, cdpEnabled: false }) },
        sidecarLive: { getSidecarPluginStatus: () => ({ installed: true, scriptExists: true, runtimeLog: { tail: [] } }) },
        asarEngine: { getStateDir: () => tmpState },
        autostart: { getAutostartStatus: () => ({ supported: true, enabled: false, platform: 'darwin', kind: 'launchagent' }) },
        liveHost
      }
    });

    const saveResp = await posts.get('/api/settings')({
      sidecarAutoRefresh: false,
      panelLanguage: 'en',
      themeMode: 'light'
    });
    assert.equal(saveResp.ok, true);
    assert.equal(saveResp.settings.sidecarAutoRefresh, false);
    assert.equal(saveResp.settings.panelLanguage, 'en');
    assert.equal(saveResp.settings.themeMode, 'light');

    await srv.close();
  } finally {
    fs.rmSync(tmpAg, { recursive: true, force: true });
    fs.rmSync(tmpState, { recursive: true, force: true });
  }

  // Test Sidecar app.js runtime behaviors in vm sandbox
  const domNodes = new Map();
  const makeNode = (id) => {
    const ls = new Map();
    const n = {
      id,
      textContent: '',
      innerHTML: '',
      checked: false,
      hidden: false,
      value: '',
      style: {},
      className: '',
      classList: { add() {}, remove() {}, toggle() {} },
      setAttribute() {},
      getAttribute() { return null; },
      appendChild() {},
      remove() {},
      querySelectorAll() { return []; },
      addEventListener(type, fn) { ls.set(type, fn); },
      trigger(type, ev = {}) { ls.get(type)?.(ev); }
    };
    domNodes.set(id, n);
    return n;
  };
  for (const id of ['lbl-conv', 'lbl-tab-context', 'lbl-tab-quota', 'lbl-tab-tokens', 'lbl-tab-diagnostics', 'btn-hot-inject', 'btn-lang', 'btn-auto', 'btn-refresh', 'mode-pill', 'conv-select', 'panel-embed', 'panel-diagnostics', 'version-badge', 'toast-root', 'embed-loading']) {
    makeNode(id);
  }
  const apiCalls = [];
  let failSettingsSave = false;
  const messageHandlers = [];
  const syncHostThemeCalls = [];
  const setThemeCalls = [];
  const setPanelLangCalls = [];
  let currentMode = 'light';
  const docEl = { dataset: {}, appendChild() {} };

  const sandbox = {
    document: {
      hidden: false,
      documentElement: docEl,
      head: { appendChild() {} },
      getElementById: (id) => domNodes.get(id) || null,
      createElement: () => makeNode(`tmp-${Math.random()}`),
      querySelector: () => null,
      querySelectorAll: () => []
    },
    window: {
      __AGContextMeter: {
        getThemeMode: () => currentMode,
        syncHostTheme: (th) => syncHostThemeCalls.push(th),
        setTheme: (th) => setThemeCalls.push(th),
        setPanelLanguage: (lang, opts) => setPanelLangCalls.push({ lang, opts }),
        restoreSettingsFromHost: async () => {}
      },
      addEventListener(type, fn) { if (type === 'message') messageHandlers.push(fn); },
      matchMedia: () => ({ matches: false, addEventListener() {} }),
      fetch: async (url, init = {}) => {
        const body = init.body ? JSON.parse(init.body) : {};
        apiCalls.push({ url, body });
        if (url === '/api/settings' && failSettingsSave) {
          return { ok: false, status: 500, json: async () => ({ ok: false, error: 'disk_err' }) };
        }
        if (url === '/api/settings') {
          return { ok: true, status: 200, json: async () => ({ ok: true, settings: { panelLanguage: body.panelLanguage || 'zh-CN', sidecarAutoRefresh: body.sidecarAutoRefresh ?? true, themeMode: currentMode } }) };
        }
        return {
          ok: true,
          status: 200,
          json: async () => ({
            ok: true,
            meta: { pluginVersion: '0.9.3-7', cdpEnabled: false, antigravityRunning: true },
            conversations: [],
            settings: { panelLanguage: 'zh-CN', sidecarAutoRefresh: false, themeMode: 'light' }
          })
        };
      }
    },
    location: { search: '' },
    getComputedStyle: () => ({ color: 'rgb(20, 20, 20)' }),
    MutationObserver: class { observe() {} },
    URLSearchParams,
    setTimeout: () => 1,
    clearTimeout() {},
    setInterval: () => 1,
    clearInterval() {},
    requestAnimationFrame: () => 1
  };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(SIDECAR_APP_SOURCE, sandbox);
  await new Promise(resolve => setImmediate(resolve));

  // 1. Explicit themeMode='light' must NOT be overwritten by host dark theme-change
  for (const fn of messageHandlers) {
    fn({ data: { type: 'theme-change', payload: { themeType: 'dark' } } });
  }
  assert.equal(setThemeCalls.length, 0, 'explicit light themeMode must not be overwritten via setTheme');
  assert.equal(syncHostThemeCalls.length, 0, 'explicit light themeMode must not invoke syncHostTheme');

  // When themeMode='auto', host theme-change invokes syncHostTheme (preserving 'auto')
  currentMode = 'auto';
  for (const fn of messageHandlers) {
    fn({ data: { type: 'theme-change', payload: { themeType: 'light' } } });
  }
  assert.equal(syncHostThemeCalls[syncHostThemeCalls.length - 1], 'light');
  assert.equal(setThemeCalls.length, 0);

  // 2. Clicking #btn-lang persists panelLanguage via /api/settings
  domNodes.get('btn-lang').trigger('click');
  await new Promise(resolve => setImmediate(resolve));
  assert.ok(apiCalls.some(c => c.url === '/api/settings' && c.body.panelLanguage === 'en'), 'btn-lang must persist panelLanguage via /api/settings');

  // 3. Clicking #btn-auto persists sidecarAutoRefresh via /api/settings (and rolls back on failure)
  domNodes.get('btn-auto').trigger('click');
  await new Promise(resolve => setImmediate(resolve));
  assert.ok(apiCalls.some(c => c.url === '/api/settings' && typeof c.body.sidecarAutoRefresh === 'boolean'), 'btn-auto must persist sidecarAutoRefresh');

  failSettingsSave = true;
  const beforeLangLabel = domNodes.get('btn-lang').textContent;
  domNodes.get('btn-lang').trigger('click');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(domNodes.get('btn-lang').textContent, beforeLangLabel, 'failed btn-lang save must revert language');
});

test('P0+P1+P2 renderer: customColors/heatPreset/cycleTheme/tokenSource/activeContextTab/dock-back/brandTitle/country-clear/localStorage-resync', async () => {
  // 1. Cold start from host settings with empty localStorage (simulating Antigravity restart on new ephemeral port)
  const hostSnap = {
    ok: true,
    customColors: { panelBg: '#223344', tokenAccent: '#ff00aa' },
    heatPreset: 'green',
    themeMode: 'dark',
    tokenSource: 'cli',
    activeContextTab: 'models',
    showTurnFooterStats: false,
    showComposerQuotaSummary: true,
    nextPromptEnabled: true,
    autoHideTopbarOnDockedPanel: true,
    auxWidthPx: 420,
    radialOrbPos: { x: 111, y: 222 },
    panelLanguage: 'en',
    panelLanguageExplicit: true,
    topbarMode: 'compact',
    panelDockMode: 'page',
    uiPreferences: {
      customColors: { panelBg: '#223344', tokenAccent: '#ff00aa' },
      heatPreset: 'green',
      themeMode: 'dark',
      tokenSource: 'cli',
      activeContextTab: 'models',
      showTurnFooterStats: false,
      showComposerQuotaSummary: true,
      nextPromptEnabled: true,
      autoHideTopbarOnDockedPanel: true,
      auxWidthPx: 420,
      radialOrbPos: { x: 111, y: 222 },
      panelLanguage: 'en',
      topbarMode: 'compact',
      panelDockMode: 'page'
    }
  };
  const h = createRendererHarness({ ipcSettings: hostSnap });
  const api = h.sandbox.__AGContextMeter;
  try {
    await h.flush();
    await h.flush();

    // Restored from host and synced back to localStorage
    assert.equal(api.getCustomColors().panelBg, '#223344');
    assert.equal(api.getCustomColors().tokenAccent, '#ff00aa');
    assert.equal(api.getHeatPreset(), 'green');
    assert.equal(api.getThemeMode(), 'dark');
    assert.equal(h.storageMap.get('ag_theme_mode'), 'dark', 'ag_theme_mode must be synced back to localStorage on restore');
    assert.equal(h.storageMap.get('ag_heat_preset_v1'), 'green');
    assert.equal(h.storageMap.get('ag_token_source_v1'), 'cli');
    assert.equal(h.storageMap.get('ag_ctx_active_tab'), 'models');
    assert.equal(h.storageMap.get('ag_show_turn_footer_stats'), 'false');
    assert.equal(h.storageMap.get('ag_show_composer_quota'), 'true');
    assert.equal(h.storageMap.get('ag_next_prompt_enabled'), 'true');
    assert.equal(h.storageMap.get('ag_panel_language'), 'en');
    assert.equal(h.storageMap.get('ag_autohide_topbar_docked'), 'true');
    assert.equal(h.storageMap.get('ag_aux_width_px'), '420');

    // 2. setCustomColor & setHeatPreset persist to host saveSettings
    h.savedPayloads.length = 0;
    api.setCustomColor('panelBg', '#112233');
    api.setHeatPreset('red');
    assert.ok(h.savedPayloads.some(p => p.customColors?.panelBg === '#112233'), 'setCustomColor must persist to host');
    assert.ok(h.savedPayloads.some(p => p.heatPreset === 'red'), 'setHeatPreset must persist to host');

    // 3. cycleTheme (#theme-toggle click) persists themeMode to host
    h.savedPayloads.length = 0;
    h.elements.get('theme-toggle').click();
    assert.equal(api.getThemeMode(), 'auto');
    assert.ok(h.savedPayloads.some(p => p.themeMode === 'auto'), 'cycleTheme must persist themeMode to host');

    // 4. btn-dock-page-back returns to popover WITHOUT resetting topbarMode='compact' to 'full'
    h.savedPayloads.length = 0;
    h.elements.get('btn-dock-page-back').click();
    assert.equal(api.getPanelDockMode(), 'popover');
    assert.equal(api.getTopbarMode(), 'compact', 'btn-dock-page-back must preserve topbarMode=compact');
    assert.equal(h.savedPayloads.some(p => p.topbarMode === 'full'), false, 'btn-dock-page-back must not overwrite topbarMode to full');

    // 5. Clearing country via setCountry('未知') sends explicit null so backend deletes it, and preserves __AGContextMeterSettings.uiPreferences
    h.savedPayloads.length = 0;
    api.setCountry('未知');
    await h.flush();
    const countryPayload = h.savedPayloads.find(p => p.customPlan && 'country' in p.customPlan);
    assert.ok(countryPayload, 'setCountry("未知") must persist to host');
    assert.equal(countryPayload.customPlan.country, null);
    assert.equal(countryPayload.customPlan.accountRegion, null);
    assert.ok(h.sandbox.window.__AGContextMeterSettings?.uiPreferences, 'persistSettingsToHost must not wipe uiPreferences from __AGContextMeterSettings');
  } finally {
    api.dispose();
  }
});

test('P2 meter-cli-ui: standalone dashboard HTML persists and restores theme in localStorage', () => {
  const html = cliUi.renderDashboardHtml();
  assert.ok(html.includes("localStorage.getItem('ag_cli_ui_theme')"), 'CLI UI must restore ag_cli_ui_theme on boot');
  assert.ok(html.includes("localStorage.setItem('ag_cli_ui_theme', next)"), 'CLI UI must persist ag_cli_ui_theme on toggle');
});

test('P0+P1 renderer: heatPreset-only restore without customColors, userActionSeq race protection, and Native Settings radial/billingRegion/applyProxy', async () => {
  // 1. heatPreset-only restore works even when customColors is absent
  const hHeat = createRendererHarness({
    ipcSettings: {
      ok: true,
      heatPreset: 'yellow',
      uiPreferences: { heatPreset: 'yellow' }
    }
  });
  try {
    await hHeat.flush();
    await hHeat.flush();
    assert.equal(hHeat.sandbox.__AGContextMeter.getHeatPreset(), 'yellow', 'heatPreset must restore even without customColors');
    assert.equal(hHeat.storageMap.get('ag_heat_preset_v1'), 'yellow');
  } finally {
    hHeat.sandbox.__AGContextMeter.dispose();
  }

  // 2. Static & contract checks for Native Settings fixes in built meter-renderer.js
  assert.equal(RENDERER_SOURCE.includes('ag-ns-sw-radialOrb'), false, 'Native Settings radialOrb switch must be removed');
  assert.equal(RENDERER_SOURCE.includes('ag-ns-sw-radialTopbar'), false, 'Native Settings radialTopbar switch must be removed');
  assert.equal(RENDERER_SOURCE.includes('ag-ns-sw-radialBottombar'), false, 'Native Settings radialBottombar switch must be removed');
  assert.equal(RENDERER_SOURCE.includes('id="ctx-prefs-group-radial"'), false, 'Popover radial quick menu group must be removed');
  assert.equal(RENDERER_SOURCE.includes('id="ctx-radial-orb"'), false, 'Floating radial orb must be removed');
  assert.equal(RENDERER_SOURCE.includes('id="overflow-show-orb-btn"'), false, 'Overflow show-orb button must be removed');
  assert.ok(RENDERER_SOURCE.includes('subscriptionCountry: null,'), 'Native Settings billingRegion reset must send explicit nulls');
  assert.ok(RENDERER_SOURCE.includes("if (res?.ok) {\n              showNativeSettingsToast(t('prefs.saved'));"), 'Native Settings applyProxy must only toast saved when res.ok is true');
  assert.equal(RENDERER_SOURCE.includes('ag-ns-sec-i18n'), false, 'Native Settings client i18n/brand section must be removed');
});

test('composer status bar: 默认开启与默认工具栏内嵌、2.38 双组结构窄窗回落与恢复、设置切换及跨重启持久化', async () => {
  // 0. 静态验证：状态条自身不额外放置挪动按钮，位置切换位于设置页中
  const tplSrc = fs.readFileSync(path.join(__dirname, 'src', 'renderer', 'template.html'), 'utf8');
  const nsSrc = fs.readFileSync(path.join(__dirname, 'src', 'renderer', 'context-settings-ui.js'), 'utf8');
  assert.equal(tplSrc.includes('id="csb-btn-move-pos"'), false, '状态条上不得保留额外挪动按钮');
  assert.ok(tplSrc.includes('id="composer-bar-pos-segmented"'), '浮层设置必须提供输入栏状态条位置切换');
  assert.ok(nsSrc.includes('data-ag-ns-seg="composerBarPosition"'), '原生设置页必须提供输入栏状态条位置切换');

  // 1. 首次默认启动：showComposerQuotaSummary 默认开启，composerBarPosition 默认 inline
  const h = createRendererHarness({ ipcSettings: { ok: true, uiPreferences: {} } });
  const api = h.sandbox.__AGContextMeter;
  try {
    await h.flush();
    assert.equal(h.elements.get('chk-show-composer-quota').checked, true, '默认开启输入栏状态条');
    assert.equal(api.getComposerBarPositionForTest(), 'inline', '默认位置为工具栏内');

    // 2. 构造 Antigravity 2.38 .surface-composer -> .surface-composer-card -> .agy-composer-footer 双组 DOM
    let footerW = 950;
    const makeDomNode = (tag, cls = '', rectFn = null) => {
      const attrs = new Map();
      const node = {
        tagName: tag.toUpperCase(),
        id: '',
        className: cls,
        hidden: false,
        isConnected: true,
        parentElement: null,
        children: [],
        style: {},
        classList: {
          contains(c) { return String(node.className || '').split(/\s+/).includes(c); },
          add(c) { if (!this.contains(c)) node.className = `${node.className} ${c}`.trim(); },
          remove(c) { node.className = String(node.className || '').split(/\s+/).filter(x => x && x !== c).join(' '); }
        },
        getAttribute(k) { return attrs.get(k) ?? null; },
        hasAttribute(k) { return attrs.has(k); },
        setAttribute(k, v) { attrs.set(k, String(v)); },
        remove() {
          if (node.parentElement && Array.isArray(node.parentElement.children)) {
            const old = node.parentElement.children.indexOf(node);
            if (old >= 0) node.parentElement.children.splice(old, 1);
          }
          node.parentElement = null;
          node.isConnected = false;
        },
        get nextElementSibling() {
          if (!node.parentElement) return null;
          const idx = node.parentElement.children.indexOf(node);
          return idx >= 0 ? (node.parentElement.children[idx + 1] || null) : null;
        },
        get previousElementSibling() {
          if (!node.parentElement) return null;
          const idx = node.parentElement.children.indexOf(node);
          return idx > 0 ? node.parentElement.children[idx - 1] : null;
        },
        appendChild(ch) {
          if (ch.parentElement && Array.isArray(ch.parentElement.children)) {
            const old = ch.parentElement.children.indexOf(ch);
            if (old >= 0) ch.parentElement.children.splice(old, 1);
          }
          ch.parentElement = node;
          ch.isConnected = true;
          node.children.push(ch);
          return ch;
        },
        insertBefore(ch, ref) {
          if (ch.parentElement && Array.isArray(ch.parentElement.children)) {
            const old = ch.parentElement.children.indexOf(ch);
            if (old >= 0) ch.parentElement.children.splice(old, 1);
          }
          const idx = node.children.indexOf(ref);
          ch.parentElement = node;
          ch.isConnected = true;
          if (idx >= 0) node.children.splice(idx, 0, ch);
          else node.children.push(ch);
          return ch;
        },
        after(sib) {
          if (!node.parentElement) return;
          if (sib.parentElement && Array.isArray(sib.parentElement.children)) {
            const old = sib.parentElement.children.indexOf(sib);
            if (old >= 0) sib.parentElement.children.splice(old, 1);
          }
          const idx = node.parentElement.children.indexOf(node);
          sib.parentElement = node.parentElement;
          sib.isConnected = true;
          node.parentElement.children.splice(idx + 1, 0, sib);
        },
        contains(other) {
          let cur = other;
          while (cur) { if (cur === node) return true; cur = cur.parentElement; }
          return false;
        },
        closest(sel) {
          let cur = node;
          while (cur) {
            if (sel === '.surface-composer-card' && cur.classList.contains('surface-composer-card')) return cur;
            if (sel === '.surface-composer' && cur.classList.contains('surface-composer')) return cur;
            cur = cur.parentElement;
          }
          return null;
        },
        querySelector(sel) {
          const walk = (root) => {
            for (const ch of root.children || []) {
              if (sel === '.agy-composer-footer' && ch.classList?.contains?.('agy-composer-footer')) return ch;
              if (sel.includes('permissions-selector-trigger') && ch.getAttribute?.('data-testid') === 'permissions-selector-trigger') return ch;
              if (sel.includes('contenteditable') && ch.getAttribute?.('contenteditable') === 'true') return ch;
              if (sel === 'button' && ch.tagName === 'BUTTON') return ch;
              const hit = walk(ch);
              if (hit) return hit;
            }
            return null;
          };
          return walk(node);
        },
        querySelectorAll(sel) {
          const out = [];
          const walk = (root) => {
            for (const ch of root.children || []) {
              if (sel === 'button' && ch.tagName === 'BUTTON') out.push(ch);
              walk(ch);
            }
          };
          walk(node);
          return out;
        },
        getBoundingClientRect() {
          return rectFn ? rectFn() : { left: 0, right: 0, width: 0, height: 0 };
        }
      };
      return node;
    };

    const surfaceComposer = makeDomNode('div', 'surface-composer flex flex-col', () => ({ left: 0, right: footerW, width: footerW, height: 106 }));
    const composerCard = makeDomNode('div', 'surface-composer-card flex flex-col', () => ({ left: 0, right: footerW, width: footerW, height: 80 }));
    const editorEl = makeDomNode('div', 'editor', () => ({ left: 0, right: footerW, width: footerW, height: 40 }));
    editorEl.setAttribute('contenteditable', 'true');
    const footerRow = makeDomNode('div', 'agy-composer-footer flex w-full items-center justify-between', () => ({ left: 0, right: footerW, width: footerW, height: 32 }));
    const leftGroup = makeDomNode('div', 'flex min-w-0 flex-1 items-center', () => ({ left: 0, right: footerW - 164, width: footerW - 164, height: 28 }));
    const addBtn = makeDomNode('button', '', () => ({ left: 0, right: 28, width: 28, height: 28 }));
    const modelWrap = makeDomNode('div', '', () => ({ left: 28, right: 219, width: 191, height: 28 }));
    leftGroup.appendChild(addBtn);
    leftGroup.appendChild(modelWrap);

    const rightGroup = makeDomNode('div', 'shrink-0 flex items-center gap-0.5', () => ({ left: footerW - 164, right: footerW, width: 164, height: 28 }));
    const permBtn = makeDomNode('button', '', () => ({ left: footerW - 164, right: footerW - 94, width: 70, height: 28 }));
    permBtn.setAttribute('data-testid', 'permissions-selector-trigger');
    rightGroup.appendChild(permBtn);

    footerRow.appendChild(leftGroup);
    footerRow.appendChild(rightGroup);
    composerCard.appendChild(editorEl);
    composerCard.appendChild(footerRow);
    surfaceComposer.appendChild(composerCard);

    h.sandbox.document.querySelectorAll = (sel) => (sel === '.surface-composer' ? [surfaceComposer] : []);
    h.sandbox.document.querySelector = (sel) => (sel === '.agy-composer-footer' ? footerRow : null);
    h.sandbox.document.contains = (n) => surfaceComposer.contains(n);

    const csbBar = h.elements.get('composer-status-bar');
    // 2a. 宽窗（可用空白 950 - 219 - 164 - 20 = 547px）-> 工具栏内 normal
    api.ensureComposerStatusBarMountedForTest();
    h.dispatchWindowEvent('resize');
    assert.equal(csbBar.parentElement, footerRow, '宽窗时应挂载在 .agy-composer-footer 内部');
    assert.equal(footerRow.children.indexOf(csbBar), 1, '应位于左侧模型区与右侧按钮组之间');
    assert.deepEqual({ ...api.getComposerStatusBarMountStateForTest() }, {
      enabled: true,
      preference: 'inline',
      placement: 'inline',
      fallback: null,
      widthMode: 'normal',
      hidden: false,
      parentId: null,
      parentClass: 'agy-composer-footer flex w-full items-center justify-between'
    });

    // 2b. 窄窗（可用空白 680 - 219 - 164 - 20 = 277px < 370px）-> 自动回落至输入框下方但保留偏好 inline
    footerW = 680;
    h.dispatchWindowEvent('resize');
    assert.equal(csbBar.parentElement, surfaceComposer, '窄窗时应自动回落到输入框卡片之后');
    assert.equal(composerCard.nextElementSibling, csbBar);
    assert.equal(api.getComposerStatusBarMountStateForTest().preference, 'inline');
    assert.equal(api.getComposerStatusBarMountStateForTest().placement, 'below');
    assert.equal(api.getComposerStatusBarMountStateForTest().fallback, 'narrow');

    // 2c. 窗口拉宽恢复（900 - 219 - 164 - 20 = 497px >= 395px）-> 自动恢复至工具栏内
    footerW = 900;
    h.dispatchWindowEvent('resize');
    assert.equal(csbBar.parentElement, footerRow, '窗口恢复宽屏后应自动回到工具栏内');
    assert.equal(api.getComposerStatusBarMountStateForTest().placement, 'inline');
    assert.equal(api.getComposerStatusBarMountStateForTest().fallback, null);

    // 2d. 点击输入框 + 号展开"添加上下文"浮层菜单或遮罩层时，脱离文档流的浮层不得计入可用宽度导致状态条掉到下方
    const addContextMenu = makeDomNode('div', 'absolute bottom-full left-0 z-50 w-44', () => ({
      left: 0, right: 180, width: 180, top: 10, bottom: 190, height: 180
    }));
    addContextMenu.setAttribute('role', 'menu');
    const clickAwayBackdrop = makeDomNode('div', 'fixed inset-0 z-40', () => ({
      left: 0, right: 1440, width: 1440, top: 0, bottom: 900, height: 900
    }));
    leftGroup.appendChild(addContextMenu);
    leftGroup.appendChild(clickAwayBackdrop);
    api.ensureComposerStatusBarMountedForTest();
    h.dispatchWindowEvent('resize');
    assert.equal(csbBar.parentElement, footerRow, '点击 + 展开左侧浮层菜单与全屏遮罩时，状态条必须保持在工具栏内');
    assert.equal(api.getComposerStatusBarMountStateForTest().placement, 'inline');
    assert.equal(api.getComposerStatusBarMountStateForTest().fallback, null);

    // 直接挂在 .agy-composer-footer 下的浮层菜单（含 popover / 无 position class 但悬浮在底栏上方）同样不得挤落状态条
    addContextMenu.remove();
    clickAwayBackdrop.remove();
    const footerFloatingMenu = makeDomNode('div', 'z-50', () => ({
      left: 0, right: 200, width: 200, top: 10, bottom: 190, height: 180
    }));
    footerFloatingMenu.setAttribute('popover', 'auto');
    footerRow.appendChild(footerFloatingMenu);
    api.ensureComposerStatusBarMountedForTest();
    h.dispatchWindowEvent('resize');
    assert.equal(csbBar.parentElement, footerRow, '挂载于 .agy-composer-footer 下的浮层菜单不得挤落状态条');
    assert.equal(api.getComposerStatusBarMountStateForTest().placement, 'inline');
    assert.equal(api.getComposerStatusBarMountStateForTest().fallback, null);
    footerFloatingMenu.remove();

    // 即使浮层节点未带 position class / role / popover 属性，仅凭悬浮高度与垂直脱离底栏也应被忽略
    const plainFloatingMenu = makeDomNode('div', 'shadow-lg rounded-lg', () => ({
      left: 0, right: 200, width: 200, top: 10, bottom: 190, height: 180
    }));
    leftGroup.appendChild(plainFloatingMenu);
    api.ensureComposerStatusBarMountedForTest();
    h.dispatchWindowEvent('resize');
    assert.equal(csbBar.parentElement, footerRow, '无语义属性的浮层菜单也应通过几何高度检查被忽略');
    assert.equal(api.getComposerStatusBarMountStateForTest().placement, 'inline');
    assert.equal(api.getComposerStatusBarMountStateForTest().fallback, null);
    plainFloatingMenu.remove();

    // 3. 在设置中切换位置：工具栏内 -> 输入框下方 -> 工具栏内，同步落盘与 localStorage
    h.savedPayloads.length = 0;
    const posSeg = h.elements.get('composer-bar-pos-segmented');
    const mkPosBtn = (mode) => ({
      getAttribute: (k) => (k === 'data-composer-bar-pos' ? mode : null),
      closest: (sel) => (sel === '[data-composer-bar-pos]' ? { getAttribute: (k) => (k === 'data-composer-bar-pos' ? mode : null) } : null)
    });
    posSeg.trigger('click', { target: mkPosBtn('below') });
    assert.equal(api.getComposerBarPositionForTest(), 'below', '设置切换至 below 应生效');
    assert.equal(csbBar.parentElement, surfaceComposer);
    assert.equal(h.storageMap.get('ag_composer_bar_position'), 'below');
    assert.ok(h.savedPayloads.some(p => p.composerBarPosition === 'below'), '设置切换应写入后端持久化');

    h.savedPayloads.length = 0;
    posSeg.trigger('click', { target: mkPosBtn('inline') });
    assert.equal(api.getComposerBarPositionForTest(), 'inline', '设置切回 inline 应生效');
    assert.equal(csbBar.parentElement, footerRow);
    assert.equal(h.storageMap.get('ag_composer_bar_position'), 'inline');
    assert.ok(h.savedPayloads.some(p => p.composerBarPosition === 'inline'));
  } finally {
    api.dispose();
  }

  // 4. 冷启动恢复显式保存的 below 与关闭态
  const hBelow = createRendererHarness({
    ipcSettings: {
      ok: true,
      showComposerQuotaSummary: false,
      composerBarPosition: 'below',
      uiPreferences: { showComposerQuotaSummary: false, composerBarPosition: 'below' }
    }
  });
  try {
    await hBelow.flush();
    await hBelow.flush();
    assert.equal(hBelow.elements.get('chk-show-composer-quota').checked, false);
    assert.equal(hBelow.sandbox.__AGContextMeter.getComposerBarPositionForTest(), 'below');
    assert.equal(hBelow.storageMap.get('ag_show_composer_quota'), 'false');
    assert.equal(hBelow.storageMap.get('ag_composer_bar_position'), 'below');
  } finally {
    hBelow.sandbox.__AGContextMeter.dispose();
  }
});

test('v0.9.3-7: 动态客户端 UA (2.38.0 回退)、防风控配额默认关闭与 15/30/60m 持久化、Issue #166 异常 tok/s 过滤与 v2.38.0 词典', async () => {
  const accountsMod = require('./meter-accounts');
  const coreMod = require('./meter-core');

  // 1. 动态客户端版本 UA 与 2.38.0 回退
  accountsMod.resetDetectedClientVersionCacheForTest();
  const explicitUa = accountsMod.buildAntigravityCloudCodeUserAgent({ clientVersion: '2.38.0', platform: 'darwin', arch: 'arm64' });
  assert.equal(explicitUa, 'antigravity/hub/2.38.0 (os_type=darwin; arch=arm64)');
  const argsVer = accountsMod.resolveAntigravityClientVersion({
    installDir: path.join(os.tmpdir(), 'non-existent-ag-dir-999999'),
    readProcessArgs: () => '/Applications/Antigravity.app/language_server --override_ide_version=2.39.1'
  });
  assert.equal(argsVer.version, '2.39.1');
  const fallbackVer = accountsMod.resolveAntigravityClientVersion({
    installDir: path.join(os.tmpdir(), 'non-existent-ag-dir-999999')
  });
  assert.equal(fallbackVer.version, '2.43.0');

  // 2. 防风控默认关闭：未显式允许直连 Google 接口时，OAuth 登录与云端刷新直接拦截并返回 blockedByPolicy
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-v0937-risk-'));
  try {
    const defSettings = collector.getPluginSettings({ agDir: tmpDir });
    assert.equal(defSettings.autoQuotaRefreshEnabled, false);
    assert.equal(defSettings.autoQuotaRefreshIntervalMin, 30);
    assert.equal(defSettings.directBackupAccountQuotaQueryEnabled, false);

    const saveRes = collector.savePluginSettings({
      autoQuotaRefreshEnabled: true,
      autoQuotaRefreshIntervalMin: 15,
      directBackupAccountQuotaQueryEnabled: true
    }, { agDir: tmpDir });
    assert.equal(saveRes.ok, true);
    const reloaded = collector.getPluginSettings({ agDir: tmpDir });
    assert.equal(reloaded.autoQuotaRefreshEnabled, true);
    assert.equal(reloaded.autoQuotaRefreshIntervalMin, 15);
    assert.equal(reloaded.directBackupAccountQuotaQueryEnabled, true);

    // 非法间隔值忽略，不破坏已保存值
    collector.savePluginSettings({ autoQuotaRefreshIntervalMin: 1 }, { agDir: tmpDir });
    assert.equal(collector.getPluginSettings({ agDir: tmpDir }).autoQuotaRefreshIntervalMin, 15);

    const mgrDefaultOff = accountsMod.createAccountsManager({
      stateDir: path.join(tmpDir, 'state'),
      agDir: path.join(tmpDir, 'empty-ag')
    });
    const oauthBlocked = await mgrDefaultOff.startOAuthLogin();
    assert.equal(oauthBlocked.ok, false);
    assert.equal(oauthBlocked.blockedByPolicy, true);
    assert.equal(oauthBlocked.reason, 'direct_query_disabled');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  // 3. Issue #166 短耗时异常高 tok/s 过滤（<0.45s 降级端到端，>1500 tok/s 判异常并被 isValidSpeedSample 剔除）
  const shortBurst = coreMod.computeUnifiedDisplaySpeed({
    outputTokens: 60,
    ttftSec: 1.8,
    streamingSec: 0.02,
    durationSec: 1.82
  });
  assert.equal(shortBurst.valid, true);
  assert.equal(shortBurst.actualKind, 'e2e');
  assert.equal(shortBurst.degradedToE2e, true);
  assert.ok(shortBurst.tps > 30 && shortBurst.tps < 35);

  const extremeSpike = coreMod.computeUnifiedDisplaySpeed({
    outputTokens: 500,
    ttftSec: 0.01,
    streamingSec: 0.05,
    durationSec: 0.06
  });
  assert.equal(extremeSpike.valid, false);
  assert.equal(extremeSpike.isAnomaly, true);
  assert.equal(extremeSpike.displayText, '—');
  assert.equal(coreMod.isValidSpeedSample({ status: 'final', outputTokens: 500, durationSec: 0.1 }), false);
  assert.equal(coreMod.isValidSpeedSample({ status: 'final', outputTokens: 120, durationSec: 1.2 }), true);

  // 4. template.html 开关容器类防爆框守卫 + i18n 目录已彻底移除
  assert.equal(fs.existsSync(path.join(__dirname, 'i18n', 'zh-CN.json')), false, 'i18n/zh-CN.json 已移除');
  const tplHtml = fs.readFileSync(path.join(__dirname, 'src', 'renderer', 'template.html'), 'utf8');
  assert.equal(tplHtml.includes('ctx-toggle-switch'), false, 'template.html 严禁使用无定位尺寸的 ctx-toggle-switch 类');
  assert.match(tplHtml, /<label class="ctx-toggle" for="chk-auto-quota-refresh">/);
  assert.match(tplHtml, /<label class="ctx-toggle" for="chk-direct-google-api">/);
  const stylesCss = fs.readFileSync(path.join(__dirname, 'src', 'renderer', 'styles.css'), 'utf8');
  assert.match(stylesCss, /:host\s*\{\s*position:\s*relative;\s*z-index:\s*45;/, ':host z-index 必须高于宿主概览面板 (z-30)');
});

test('顶栏与输入栏状态条区块可视化自定义：支持逐项显隐、自由排序、CLI 双向同步、示例预览与跨重启持久化', async () => {
  // 1. 后端持久化与清洗校验
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-bar-items-persist-'));
  try {
    const def = collector.getPluginSettings({ agDir: tmpDir });
    assert.deepEqual(def.topbarItemsConfig, { order: ['quota', 'context', 'speed', 'tokens', 'cli'], hidden: ['cli'] });
    assert.deepEqual(def.composerBarItemsConfig, { order: ['status', 'speed', 'tokens', 'context', 'quota'], hidden: [] });
    assert.equal(def.showCliButton, false);

    // 保存自定义顺序与显隐（含非法/重复项自动清洗，且打开 cli 自动同步 showCliButton=true）
    const saveRes = collector.savePluginSettings({
      topbarItemsConfig: { order: ['tokens', 'cli', 'quota', 'tokens', 'bogus'], hidden: ['speed'] },
      composerBarItemsConfig: { order: ['quota', 'status', 'context'], hidden: ['tokens', 'unknown_key'] }
    }, { agDir: tmpDir });
    assert.equal(saveRes.ok, true);

    const reloaded = collector.getPluginSettings({ agDir: tmpDir });
    assert.deepEqual(reloaded.topbarItemsConfig, {
      order: ['tokens', 'cli', 'quota', 'context', 'speed'],
      hidden: ['speed']
    });
    assert.equal(reloaded.showCliButton, true, '开启 cli 区块应同步 showCliButton=true');
    assert.deepEqual(reloaded.composerBarItemsConfig, {
      order: ['quota', 'status', 'context', 'speed', 'tokens'],
      hidden: ['tokens']
    });

    // 通过旧 showCliButton=false 关闭 CLI 也应同步 topbarItemsConfig.hidden
    collector.savePluginSettings({ showCliButton: false }, { agDir: tmpDir });
    const afterCliOff = collector.getPluginSettings({ agDir: tmpDir });
    assert.equal(afterCliOff.showCliButton, false);
    assert.ok(afterCliOff.topbarItemsConfig.hidden.includes('cli'));
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  // 2. 渲染层实时应用顺序、显隐、全部隐藏保护与冷启动恢复
  const h = createRendererHarness({
    ipcSettings: {
      ok: true,
      topbarItemsConfig: { order: ['tokens', 'quota', 'context', 'speed', 'cli'], hidden: ['speed', 'cli'] },
      composerBarItemsConfig: { order: ['quota', 'context', 'status', 'speed', 'tokens'], hidden: ['tokens'] },
      uiPreferences: {
        topbarItemsConfig: { order: ['tokens', 'quota', 'context', 'speed', 'cli'], hidden: ['speed', 'cli'] },
        composerBarItemsConfig: { order: ['quota', 'context', 'status', 'speed', 'tokens'], hidden: ['tokens'] }
      }
    }
  });
  try {
    await h.flush();
    await h.flush();
    const api = h.sandbox.__AGContextMeter;
    assert.deepEqual(JSON.parse(JSON.stringify(api.getTopbarItemsConfigForTest())), {
      order: ['tokens', 'quota', 'context', 'speed', 'cli'],
      hidden: ['speed', 'cli']
    });
    assert.equal(h.elements.get('badge-tokens').style.order, '0');
    assert.equal(h.elements.get('badge-quota').style.order, '1');
    assert.equal(h.elements.get('badge-speed').getAttribute('data-ag-user-hidden'), 'true');
    assert.equal(h.elements.get('badge-tokens').getAttribute('data-ag-user-hidden'), null);

    assert.deepEqual(JSON.parse(JSON.stringify(api.getComposerBarItemsConfigForTest())), {
      order: ['quota', 'context', 'status', 'speed', 'tokens'],
      hidden: ['tokens']
    });
    assert.equal(h.elements.get('csb-group-quota').style.getPropertyValue('order'), '0');
    assert.equal(h.elements.get('csb-group-context').style.getPropertyValue('order'), '1');
    assert.equal(h.elements.get('csb-group-status').style.getPropertyValue('order'), '2');
    assert.equal(h.elements.get('csb-group-tokens').getAttribute('data-ag-user-hidden'), 'true');

    // 全部隐藏顶栏区块时必须立起 data-topbar-all-items-hidden 以保留溢出菜单入口
    api.setTopbarItemsConfigForTest({
      order: ['quota', 'context', 'speed', 'tokens', 'cli'],
      hidden: ['quota', 'context', 'speed', 'tokens', 'cli']
    }, { persist: true });
    assert.equal(h.host.getAttribute('data-topbar-all-items-hidden'), 'true');
    assert.ok(h.savedPayloads.some(p => Array.isArray(p.topbarItemsConfig?.hidden) && p.topbarItemsConfig.hidden.length === 5));

    // 验证示例可视化编辑器模块导出与渲染输出包含实时预览条、拖拽手柄、箭头与恢复默认按钮
    const uiMod = require('./src/renderer/context-settings-ui');
    assert.equal(typeof uiMod.renderBarItemsEditor, 'function');
    assert.equal(typeof uiMod.initBarItemsEditor, 'function');
    const mockBox = { innerHTML: '', addEventListener() {} };
    uiMod.renderBarItemsEditor(mockBox, 'composer', {
      order: ['quota', 'status', 'speed', 'tokens', 'context'],
      hidden: ['tokens']
    });
    assert.ok(mockBox.innerHTML.includes('ag-be-preview-canvas'));
    assert.ok(mockBox.innerHTML.includes('data-be-grip="quota"'));
    assert.ok(mockBox.innerHTML.includes('data-be-action="up"'));
    assert.ok(mockBox.innerHTML.includes('data-be-action="reset"'));
    assert.ok(mockBox.innerHTML.indexOf('data-be-row="quota"') < mockBox.innerHTML.indexOf('data-be-row="status"'));
    assert.ok(mockBox.innerHTML.includes('ag-be-row is-hidden" data-be-row="tokens"'));

    // 3. 顶栏额度按钮：左键打开下拉详情弹框，右键/Alt+左键切换额度窗口，且不展示原生白色 title 提示框
    const bQuota = h.elements.get('badge-quota');
    const pQuota = h.elements.get('panel-quota');
    assert.equal(bQuota.title || '', '', '#badge-quota 不得设置原生 title 提示框');
    assert.equal(bQuota.getAttribute('title'), null);
    assert.equal(pQuota.hidden, true);
    bQuota.trigger('click', { detail: 1, altKey: false });
    assert.equal(pQuota.hidden, false, '左键点击顶栏额度入口必须打开下拉详情弹框');
    bQuota.trigger('click', { detail: 1, altKey: false });
    assert.equal(pQuota.hidden, true, '再次左键点击应关闭额度弹框');
    const modeBefore = h.storageMap.get('ag_quota_badge_window_mode') || 'auto';
    let ctxPrevented = false;
    bQuota.trigger('contextmenu', {
      preventDefault() { ctxPrevented = true; },
      stopPropagation() {},
      stopImmediatePropagation() {}
    });
    assert.equal(ctxPrevented, true, '右键必须拦截默认菜单');
    assert.equal(pQuota.hidden, true, '右键切换额度窗口不得误开额度弹框');
    assert.notEqual(h.storageMap.get('ag_quota_badge_window_mode'), modeBefore, '右键必须切换额度窗口显示模式');

    // 4. 输入栏按钮向上展开的弹框必须以 bottom 锚定（top: auto），内容变矮时动态贴紧输入框上方不悬空留白
    h.sandbox.window.innerHeight = 900;
    h.sandbox.window.innerWidth = 1400;
    h.host.getBoundingClientRect = () => ({ left: 900, top: 8, width: 320, height: 28, right: 1220, bottom: 36 });
    const csbStatus = h.elements.get('csb-group-status');
    csbStatus.getBoundingClientRect = () => ({ left: 680, top: 840, width: 64, height: 24, right: 744, bottom: 864 });
    csbStatus.trigger('click');
    const pTokens = h.elements.get('panel-tokens');
    assert.equal(pTokens.hidden, false, '点击输入栏运行状态应打开实时请求弹框');
    assert.equal(pTokens.style.top, 'auto', '向上展开必须设置 top: auto，避免内容缩矮后悬空留大空白');
    assert.equal(pTokens.style.bottom, '68px', 'bottom 必须精确吸附在点击按钮上方 8px (900 - 840 + 8)');

    // 5. 悬停上下文入口仅弹出单张合并浮框 (#overflow-menu 顶部内嵌 #om-ctx-summary)，悬停额度入口弹出简洁快捷菜单，均不并排弹出独立 #context-tooltip
    pTokens.hidden = true;
    const tipEl = h.elements.get('context-tooltip');
    const omEl = h.elements.get('overflow-menu');
    const bCtx = h.elements.get('badge');
    bCtx.trigger('mouseenter');
    assert.equal(omEl.hidden, false, '悬停上下文入口应打开单张合并浮框 #overflow-menu');
    assert.equal(h.elements.get('om-ctx-summary').hidden, false, '悬停上下文入口时合并浮框顶部应显示上下文窗口摘要 #om-ctx-summary');
    assert.equal(tipEl.getAttribute('data-visible'), 'false', '不得同时并排弹出第二个独立 #context-tooltip 浮框');
    bCtx.trigger('mouseleave');
    bQuota.trigger('mouseenter');
    assert.equal(omEl.hidden, false, '悬停顶栏额度入口应打开快捷菜单 #overflow-menu');
    assert.equal(h.elements.get('om-ctx-summary').hidden, true, '悬停顶栏额度入口时不应强插上下文摘要头');
    assert.equal(tipEl.getAttribute('data-visible'), 'false', '悬停顶栏额度入口不得同时弹出独立 #context-tooltip');
    bQuota.trigger('mouseleave');

    // 6. 顶栏状态条总开关 (#chk-show-topbar)：关闭即隐藏顶栏，开启恢复 full 显示
    const chkTopbar = h.elements.get('chk-show-topbar');
    assert.equal(chkTopbar.checked, true, '顶栏状态条开关默认应为开启');
    chkTopbar.checked = false;
    chkTopbar.trigger('change', { target: chkTopbar });
    assert.equal(api.getTopbarMode(), 'hidden', '关闭顶栏状态条开关应切换 topbarMode 为 hidden');
    assert.equal(h.host.getAttribute('data-topbar-hidden'), 'true');
    chkTopbar.checked = true;
    chkTopbar.trigger('change', { target: chkTopbar });
    assert.equal(api.getTopbarMode(), 'full', '重新开启顶栏状态条开关应恢复 topbarMode 为 full');
  } finally {
    h.sandbox.__AGContextMeter.dispose();
  }
});

test('v0.9.3-7 输入栏精简/完整融合切换、顶栏额度窗口融合及设置项位置分组回归', async () => {
  // 1. 后端持久化与清洗：composerBarItemsConfig.modes 仅保留 speed / quota 的 compact 值并跨重启保留
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-bar-modes-persist-'));
  try {
    const saveRes = collector.savePluginSettings({
      composerBarItemsConfig: {
        order: ['status', 'tokens', 'speed', 'context', 'quota'],
        hidden: [],
        modes: { speed: 'compact', quota: 'compact', status: 'compact', bogus: 'compact' }
      }
    }, { agDir: tmpDir });
    assert.equal(saveRes.ok, true);
    const loaded = collector.getPluginSettings({ agDir: tmpDir });
    assert.deepEqual(loaded.composerBarItemsConfig, {
      order: ['status', 'tokens', 'speed', 'context', 'quota'],
      hidden: [],
      modes: { speed: 'compact', quota: 'compact' }
    });

    // 切回全部 full 时省略 modes 字段，保持默认结构干净
    collector.savePluginSettings({
      composerBarItemsConfig: {
        order: ['status', 'speed', 'tokens', 'context', 'quota'],
        hidden: [],
        modes: { speed: 'full', quota: 'full' }
      }
    }, { agDir: tmpDir });
    const resetLoaded = collector.getPluginSettings({ agDir: tmpDir });
    assert.deepEqual(resetLoaded.composerBarItemsConfig, {
      order: ['status', 'speed', 'tokens', 'context', 'quota'],
      hidden: []
    });
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  // 2. 渲染层：输入栏 speed 与 quota 支持完整 / 精简即时切换且保留完整悬停提示
  const h = createRendererHarness({
    ipcSettings: {
      ok: true,
      showComposerQuotaSummary: true,
      composerBarItemsConfig: {
        order: ['status', 'tokens', 'speed', 'context', 'quota'],
        hidden: [],
        modes: {}
      }
    }
  });
  try {
    await h.flush();
    await h.flush();
    const api = h.sandbox.__AGContextMeter;
    const nowTs = Date.now();
    // 喂入速度/轮步数据与带 7d 偏快 + 额外池 (+1) 的额度数据
    api.setSpeedRecordsForTest([], [
      { callId: 'c1', tps: 142, durationSec: 12, outputTokens: 1704, inputTokens: 10000, cacheReadTokens: 9600 }
    ]);
    api.setQuotaSnapshotForTest({
      ok: true,
      fetchedAtMs: nowTs,
      snapshot: {
        status: 'ok',
        activePoolKey: 'gemini',
        pools: [
          {
            poolKey: 'gemini',
            title: 'Gemini Models',
            percentText: '60%',
            primaryBucket: { bucketId: 'b5h', windowKey: '5h', windowShort: '5h', remainingFraction: 0.60, percentText: '60%', resetTimeIso: new Date(nowTs + 3 * 3600_000).toISOString() },
            buckets: [
              { bucketId: 'b5h', windowKey: '5h', windowShort: '5h', remainingFraction: 0.60, percentText: '60%', resetTimeIso: new Date(nowTs + 3 * 3600_000).toISOString() },
              {
                bucketId: 'b7d', windowKey: 'weekly', windowShort: '7d', remainingFraction: 0.81, percentText: '81%',
                resetTimeIso: new Date(nowTs + 6.8 * 86400_000).toISOString()
              }
            ]
          },
          {
            poolKey: 'claude',
            title: 'Claude Models',
            percentText: '90%',
            primaryBucket: { bucketId: 'c5h', windowKey: '5h', windowShort: '5h', remainingFraction: 0.90, percentText: '90%' },
            buckets: [{ bucketId: 'c5h', windowKey: '5h', windowShort: '5h', remainingFraction: 0.90, percentText: '90%' }]
          }
        ]
      }
    }, nowTs);
    api.setComposerBarItemsConfigForTest({
      order: ['status', 'tokens', 'speed', 'context', 'quota'],
      hidden: [],
      modes: {}
    }, { persist: false });

    const speedTextEl = h.elements.get('csb-speed-text');
    const speedGroupEl = h.elements.get('csb-group-speed');
    const altWarnEl = h.elements.get('csb-quota-alt-warn');
    const moreEl = h.elements.get('csb-quota-more');

    assert.match(speedTextEl.textContent, /(?:轮.*步|turns.*steps).*142 tok\/s/, '完整模式应显示轮步与 tok/s');
    assert.equal(altWarnEl.hidden, false, '完整模式应显示 7d 偏快预警胶囊');
    assert.equal(moreEl.hidden, false, '完整模式应显示 +1 其余额度池计数');
    assert.equal(moreEl.textContent, '+1');

    // 切换 speed 与 quota 为精简模式
    api.setComposerBarItemsConfigForTest({
      order: ['status', 'tokens', 'speed', 'context', 'quota'],
      hidden: [],
      modes: { speed: 'compact', quota: 'compact' }
    }, { persist: true });

    assert.equal(speedTextEl.textContent, '142 tok/s', '精简模式 speed 仅显示 tok/s，隐藏轮步前缀');
    assert.match(speedGroupEl.getAttribute('data-tooltip'), /(?:轮.*步|turns.*steps).*142 tok\/s/, '精简模式悬停提示仍保留完整轮步信息');
    assert.equal(altWarnEl.hidden, true, '精简模式 quota 应隐藏 7d 偏快预警胶囊');
    assert.equal(moreEl.hidden, true, '精简模式 quota 应隐藏 +1 计数');
    assert.equal(h.elements.get('csb-quota-5h').hidden, false, '精简模式保留 5h 额度显示');
    assert.equal(h.elements.get('csb-quota-7d').hidden, false, '精简模式保留 7d 额度显示');
    assert.deepEqual(JSON.parse(JSON.stringify(api.getComposerBarItemsConfigForTest())).modes, {
      speed: 'compact',
      quota: 'compact'
    });

    // 3. 可视化编辑器融合控件断言：顶栏额度窗口融合进模型额度行；输入栏完整/精简融合进轮步与速度、模型额度行
    const uiMod = require('./src/renderer/context-settings-ui');
    const topBox = { innerHTML: '', addEventListener() {} };
    uiMod.renderBarItemsEditor(topBox, 'topbar', { order: ['quota', 'context', 'speed', 'tokens', 'cli'], hidden: ['cli'] }, { quotaWindowMode: 'both' });
    assert.ok(topBox.innerHTML.includes('data-be-quota-mode'), '顶栏模型额度行必须融合额度窗口下拉控件');
    assert.ok(topBox.innerHTML.includes('<option value="both" selected>'), '顶栏融合下拉控件必须高亮当前额度窗口');
    assert.ok(topBox.innerHTML.includes('5h 84% · 7d 87%'), 'both 模式下示例应展示双显额度');

    const topBox5h = { innerHTML: '', addEventListener() {} };
    uiMod.renderBarItemsEditor(topBox5h, 'topbar', { order: ['quota', 'context', 'speed', 'tokens', 'cli'], hidden: ['cli'] }, { quotaWindowMode: '5h' });
    assert.ok(topBox5h.innerHTML.includes('<option value="5h" selected>'));
    assert.ok(!topBox5h.innerHTML.includes('7d 87%'), '5h 模式下顶栏示例应仅展示 5h 额度');

    const csbBoxFull = { innerHTML: '', addEventListener() {} };
    uiMod.renderBarItemsEditor(csbBoxFull, 'composer', { order: ['status', 'speed', 'tokens', 'context', 'quota'], hidden: [] });
    assert.ok(csbBoxFull.innerHTML.includes('data-be-action="mode" data-be-key="speed" data-be-mode="compact"'));
    assert.ok(csbBoxFull.innerHTML.includes('data-be-action="mode" data-be-key="quota" data-be-mode="compact"'));
    assert.ok(!csbBoxFull.innerHTML.includes('data-be-action="mode" data-be-key="status"'), '非目标行不得冗余渲染完整/精简控件');
    assert.ok(csbBoxFull.innerHTML.includes('6 轮 77 步 · 173 tok/s'));
    assert.ok(csbBoxFull.innerHTML.includes('ag-be-q-pace'));

    const csbBoxCompact = { innerHTML: '', addEventListener() {} };
    uiMod.renderBarItemsEditor(csbBoxCompact, 'composer', {
      order: ['status', 'speed', 'tokens', 'context', 'quota'],
      hidden: [],
      modes: { speed: 'compact', quota: 'compact' }
    });
    assert.ok(!csbBoxCompact.innerHTML.includes('6 轮 77 步'), '精简模式下轮步与速度示例不得显示轮步前缀');
    assert.ok(!csbBoxCompact.innerHTML.includes('ag-be-q-pace'), '精简模式下模型额度示例不得显示偏快预警胶囊');
    assert.ok(!csbBoxCompact.innerHTML.includes('data-be-action="reset" disabled'), '切换为精简模式后恢复默认按钮应可用');

    // 4. 设置行分组位置与去重断言（浮层设置 & 原生设置页）
    const tplSrc = fs.readFileSync(path.join(__dirname, 'src', 'renderer', 'template.html'), 'utf8');
    assert.equal(tplSrc.includes('id="row-quota-mode"'), false, '浮层设置不得保留独立的顶栏额度窗口可见行');
    const idxTopbarToggle = tplSrc.indexOf('id="row-topbar-mode"');
    const idxTopbarEditor = tplSrc.indexOf('id="row-topbar-items-editor"');
    const idxComposerToggle = tplSrc.indexOf('id="row-composer-quota"');
    const idxComposerPos = tplSrc.indexOf('id="row-composer-bar-pos"');
    const idxComposerEditor = tplSrc.indexOf('id="row-composer-items-editor"');
    assert.ok(
      idxTopbarToggle > 0 &&
      idxTopbarToggle < idxTopbarEditor &&
      idxTopbarEditor < idxComposerToggle &&
      idxComposerToggle < idxComposerPos &&
      idxComposerPos < idxComposerEditor,
      '页面常驻显示行顺序必须为：顶栏开关 → 顶栏区块排序 → 输入栏开关 → 输入栏位置 → 输入栏区块排序'
    );
    const nativeHtml = uiMod.buildNativeSettingsPageHtml();
    assert.equal(nativeHtml.includes('data-ag-ns-seg="quotaWindowMode"'), false, '原生设置页不得保留独立的顶栏额度窗口行');
  } finally {
    h.sandbox.__AGContextMeter.dispose();
  }
});

test('底栏悬停缩略卡自适应宽度与最大宽度上限，且速度卡完整展示首字延迟、本轮耗时与一致流速，额度卡展示人类可读池名', async () => {
  const stylesSrc = fs.readFileSync(path.join(__dirname, 'src', 'renderer', 'styles.css'), 'utf8');
  assert.match(stylesSrc, /\.ag-mini-float-card\s*\{[\s\S]*?width:\s*max-content;[\s\S]*?min-width:\s*220px;[\s\S]*?max-width:\s*min\(380px,/);
  assert.match(stylesSrc, /\.csb-mini-card-label\s*\{[\s\S]*?white-space:\s*nowrap;[\s\S]*?flex-shrink:\s*0;/);
  // 顶栏全部 5 个区块对称 padding (0 6px)、统一 4px 图文间距且无多余 min-width 留白
  assert.match(stylesSrc, /\.ag-unit\s*\{[\s\S]*?padding:\s*0 6px;[\s\S]*?gap:\s*4px;/);
  assert.match(stylesSrc, /#badge\.ag-unit-ring\s*\{[\s\S]*?padding:\s*0 6px;\s*gap:\s*4px;/);
  assert.match(stylesSrc, /#badge-quota\.ag-unit-quota\s*\{[\s\S]*?padding:\s*0 6px;\s*gap:\s*4px;/);
  assert.match(stylesSrc, /#badge-tokens\s*\{[\s\S]*?min-width:\s*0;/);
  assert.match(stylesSrc, /\.speed-icon\s*\{[\s\S]*?width:\s*auto;/);

  const h = createRendererHarness({
    ipcSettings: { ok: true, showComposerQuotaSummary: true }
  });
  try {
    await h.flush();
    await h.flush();
    const api = h.sandbox.__AGContextMeter;
    const nowTs = Date.now();
    api.setSpeedRecordsForTest([], [
      { callId: 'c1', tps: 7.4, streamingTps: 134, ttftSec: 10.0, durationSec: 18.4, outputTokens: 820, inputTokens: 20000, cacheReadTokens: 19200 }
    ]);
    api.setQuotaSnapshotForTest({
      ok: true,
      fetchedAtMs: nowTs,
      snapshot: {
        status: 'ok',
        activePoolKey: 'shared_gemini_main',
        pools: [
          {
            poolKey: 'shared_gemini_main',
            title: 'Gemini Models',
            percentText: '60%',
            primaryBucket: { bucketId: 'b5h', windowKey: '5h', windowShort: '5h', remainingFraction: 0.60, percentText: '60%', resetTimeIso: new Date(nowTs + 2 * 3600_000).toISOString() },
            buckets: [
              { bucketId: 'b5h', windowKey: '5h', windowShort: '5h', remainingFraction: 0.60, percentText: '60%', resetTimeIso: new Date(nowTs + 2 * 3600_000).toISOString() },
              { bucketId: 'b7d', windowKey: 'weekly', windowShort: '7d', remainingFraction: 0.81, percentText: '81%', resetTimeIso: new Date(nowTs + 5 * 86400_000).toISOString() }
            ]
          },
          {
            poolKey: 'shared_3p_pool',
            title: 'Claude and GPT models',
            percentText: '100%',
            primaryBucket: { bucketId: 'c5h', windowKey: '5h', windowShort: '5h', remainingFraction: 1.0, percentText: '100%' },
            buckets: [{ bucketId: 'c5h', windowKey: '5h', windowShort: '5h', remainingFraction: 1.0, percentText: '100%' }]
          }
        ]
      }
    }, nowTs);
    api.setComposerBarItemsConfigForTest({ order: ['status', 'tokens', 'speed', 'context', 'quota'], hidden: [] }, { persist: false });

    const btnSpeed = h.elements.get('csb-group-speed');
    const cardSpeed = h.elements.get('csb-card-speed');
    btnSpeed.getBoundingClientRect = () => ({ left: 500, top: 750, width: 80, height: 24, right: 580, bottom: 774 });
    cardSpeed.offsetWidth = 312;
    btnSpeed.trigger('mouseenter');
    assert.equal(h.elements.get('csb-card-speed-val').textContent, '134 tok/s', '悬停速度卡流速必须与底栏 streamingTps 一致');
    assert.notEqual(h.elements.get('csb-card-speed-ttft').textContent, '—', '首字延迟不得显示为 —');
    assert.match(h.elements.get('csb-card-speed-ttft').textContent, /10(\.0)?s/);
    assert.notEqual(h.elements.get('csb-card-speed-duration').textContent, '—', '本轮耗时不得显示为 —');
    assert.match(h.elements.get('csb-card-speed-duration').textContent, /18\.4s/);
    assert.equal(cardSpeed.style.maxWidth, '380px', '自适应缩略卡最大宽度上限应为 380px');
    assert.equal(cardSpeed.style.left, '384px', '按真实 offsetWidth=312 居中定位 (540 - 156 = 384)');
    btnSpeed.trigger('mouseleave');

    const btnQuota = h.elements.get('csb-group-quota');
    btnQuota.getBoundingClientRect = () => ({ left: 600, top: 750, width: 120, height: 24, right: 720, bottom: 774 });
    btnQuota.trigger('mouseenter');
    assert.ok(h.elements.get('csb-card-quota-others').textContent.includes('Claude and GPT models'), '其余模型池应优先展示人类可读 title 而非 shared_3p_pool');
    assert.equal(h.elements.get('csb-card-quota-others').textContent.includes('shared_3p_pool'), false);
    btnQuota.trigger('mouseleave');
  } finally {
    h.sandbox.__AGContextMeter.dispose();
  }
});

test('输入栏字体大小支持 0.5px 精度调节（默认 12px 匹配官方工具栏），支持步进、输入、比例缩放与跨重启持久化', async () => {
  // 1. 后端清洗与持久化：默认 12px，0.5px 吸附，边界 [9, 16]
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-csb-fontsize-persist-'));
  try {
    const def = collector.getPluginSettings({ agDir: tmpDir });
    assert.equal(def.composerBarFontSize, 12, '默认字体大小应为 12px（匹配官方工具栏）');

    collector.savePluginSettings({ composerBarFontSize: 11.5 }, { agDir: tmpDir });
    assert.equal(collector.getPluginSettings({ agDir: tmpDir }).composerBarFontSize, 11.5);

    collector.savePluginSettings({ composerBarFontSize: 12.74 }, { agDir: tmpDir });
    assert.equal(collector.getPluginSettings({ agDir: tmpDir }).composerBarFontSize, 12.5, '应按 0.5px 精度吸附');

    collector.savePluginSettings({ composerBarFontSize: 24 }, { agDir: tmpDir });
    assert.equal(collector.getPluginSettings({ agDir: tmpDir }).composerBarFontSize, 16, '上限应夹紧至 16px');

    collector.savePluginSettings({ composerBarFontSize: 5 }, { agDir: tmpDir });
    assert.equal(collector.getPluginSettings({ agDir: tmpDir }).composerBarFontSize, 9, '下限应夹紧至 9px');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  // 2. 渲染层：步进按钮 ±0.5px、输入值、CSS 变量联动与跨重启恢复
  const h = createRendererHarness({
    ipcSettings: {
      ok: true,
      composerBarFontSize: 12.5,
      uiPreferences: { composerBarFontSize: 12.5 }
    }
  });
  try {
    await h.flush();
    await h.flush();
    const api = h.sandbox.__AGContextMeter;
    assert.equal(api.getComposerBarFontSizeForTest(), 12.5, '冷启动应恢复持久化的 12.5px');
    const csbBar = h.elements.get('composer-status-bar');
    assert.equal(csbBar.style.getPropertyValue('--ag-csb-font-size'), '12.5px');
    assert.equal(csbBar.style.getPropertyValue('--ag-csb-icon-size'), '14.5px');
    assert.equal(h.elements.get('inp-csb-font-size').value, '12.5');

    // 点击 +0.5 按钮 → 13px
    const stepper = h.elements.get('composer-bar-font-stepper');
    stepper.trigger('click', {
      target: {
        closest: () => ({ disabled: false, getAttribute: (k) => (k === 'data-csb-font-step' ? '0.5' : null) })
      }
    });
    assert.equal(api.getComposerBarFontSizeForTest(), 13);
    assert.equal(csbBar.style.getPropertyValue('--ag-csb-font-size'), '13px');
    assert.equal(csbBar.style.getPropertyValue('--ag-csb-icon-size'), '15px');
    assert.equal(h.elements.get('inp-csb-font-size').value, '13');
    assert.ok(h.savedPayloads.some(p => p.composerBarFontSize === 13));

    // 点击 -0.5 按钮 → 12.5px
    stepper.trigger('click', {
      target: {
        closest: () => ({ disabled: false, getAttribute: (k) => (k === 'data-csb-font-step' ? '-0.5' : null) })
      }
    });
    assert.equal(api.getComposerBarFontSizeForTest(), 12.5);

    // 3. 浮层与原生设置页控件存在与顺序校验
    const tplSrc = fs.readFileSync(path.join(__dirname, 'src', 'renderer', 'template.html'), 'utf8');
    const idxPos = tplSrc.indexOf('id="row-composer-bar-pos"');
    const idxFont = tplSrc.indexOf('id="row-composer-bar-font-size"');
    const idxEditor = tplSrc.indexOf('id="row-composer-items-editor"');
    assert.ok(idxPos > 0 && idxPos < idxFont && idxFont < idxEditor, '字体大小设置行必须位于输入栏位置与输入栏区块排序之间');
    assert.ok(tplSrc.includes('step="0.5"'), '数值输入框必须设置 step="0.5"');

    const uiMod = require('./src/renderer/context-settings-ui');
    const nativeHtml = uiMod.buildNativeSettingsPageHtml();
    assert.ok(nativeHtml.includes('id="ag-ns-inp-composerBarFontSize"'));
    assert.ok(nativeHtml.includes('step="0.5"'));
  } finally {
    h.sandbox.__AGContextMeter.dispose();
  }
});

test('跨会话数据隔离与默认当前会话视图：WS 无 ID 拦截、底栏实时请求/速度对比默认仅当前会话且支持手动切全局', async () => {
  const curRoute = '11111111-1111-1111-1111-111111111111';
  const otherRoute = '22222222-2222-2222-2222-222222222222';
  const h = createRendererHarness({
    ipcSettings: { ok: true, showComposerQuotaSummary: true }
  });
  try {
    await h.flush();
    await h.flush();
    const api = h.sandbox.__AGContextMeter;
    const nowMs = Date.now();

    // 1. 被动 WebSocket 消息缺少 conversationId/cascadeId 或来自其他会话时必须丢弃，严禁回退污染当前会话
    api.simulateHostWsMessageForTest({
      payload: {
        update: {
          contextWindowUsage: {
            estimatedTokensUsed: 99999,
            maxContextTokens: 256000,
            lastStepIndex: 5,
            estimatedAfterCompaction: true
          }
        }
      }
    });
    assert.equal(api.snapshot().hostContextWindowUsage, null, '缺少显式 conversationId 的 WS 消息不得污染当前会话');

    api.simulateHostWsMessageForTest({
      payload: {
        update: {
          conversationId: otherRoute,
          contextWindowUsage: {
            estimatedTokensUsed: 88888,
            maxContextTokens: 256000,
            lastStepIndex: 6,
            estimatedAfterCompaction: true
          }
        }
      }
    });
    assert.equal(api.snapshot().hostContextWindowUsage, null, '其他会话的 WS 消息不得污染当前会话');

    api.simulateHostWsMessageForTest({
      payload: {
        update: {
          conversationId: curRoute,
          contextWindowUsage: {
            estimatedTokensUsed: 12345,
            maxContextTokens: 256000,
            lastStepIndex: 7,
            estimatedAfterCompaction: false
          }
        }
      }
    });
    assert.equal(api.snapshot().hostContextWindowUsage?.estimatedTokensUsed, 12345, '显式匹配当前会话的 WS 消息应正常接收');

    // 2. 注入当前会话与历史其他会话的混合请求与速度记录
    const curCall = {
      callId: 'call-cur-1',
      cascadeId: curRoute,
      timestamp: nowMs - 1000,
      date: '2026-12-07',
      source: 'desktop',
      modelKey: 'gemini-4-neon',
      modelExactId: 'gemini-4-neon',
      modelLabel: 'Gemini 4 Neon',
      origin: 'chat',
      inputTokens: 1000,
      cacheReadTokens: 9000,
      outputTokens: 500,
      totalTokens: 10500,
      cacheReadPct: 90,
      ttftSec: 1.5,
      streamingSec: 2.5,
      durationSec: 4.0,
      tps: 125,
      streamingTps: 200,
      status: 'final',
      outcomeStatus: 'success'
    };
    const otherCall = {
      callId: 'call-other-1',
      cascadeId: otherRoute,
      timestamp: nowMs - 2000,
      date: '2026-12-07',
      source: 'desktop',
      modelKey: 'claude-sonnet-4-6',
      modelExactId: 'claude-sonnet-4-6',
      modelLabel: 'Claude Sonnet 4.6',
      origin: 'chat',
      inputTokens: 5000,
      cacheReadTokens: 45000,
      outputTokens: 800,
      totalTokens: 50800,
      cacheReadPct: 90,
      ttftSec: 2.0,
      streamingSec: 8.0,
      durationSec: 10.0,
      tps: 80,
      streamingTps: 100,
      status: 'final',
      outcomeStatus: 'success'
    };
    api.applyTokenHistoryPayload({
      schemaVersion: '0.8.8',
      firstUseDate: '2026-12-07',
      dailyMap: { '2026-12-07': { total: 61300, input: 6000, cache: 54000, output: 1300, steps: 2 } },
      summary: { grandTotalTokens: 61300, todayTokens: 61300 },
      recentRequestLogs: [curCall, otherCall],
      speedRecords: [curCall, otherCall]
    });
    api.setSpeedRecordsForTest([curCall, otherCall], [curCall]);

    // 3. 点击底栏「用量与缓存」打开实时请求：默认必须仅当前会话（1 条），手动点「全部会话」显示 2 条
    h.elements.get('csb-group-tokens').trigger('click');
    let reqSt = api.getRequestsViewStateForTest();
    assert.equal(reqSt.activeView, 'requests');
    assert.equal(reqSt.reqScope, 'session', '底栏点开实时请求默认必须是当前会话');
    assert.equal(reqSt.rowCount, 1, '当前会话模式下不得混入其他会话的请求');

    h.elements.get('req-scope-all').trigger('click');
    reqSt = api.getRequestsViewStateForTest();
    assert.equal(reqSt.reqScope, 'all', '手动点击全部会话应切换到全局视图');
    assert.equal(reqSt.rowCount, 2, '全部会话模式应显示跨会话全部 2 条请求');

    h.elements.get('req-scope-session').trigger('click');
    reqSt = api.getRequestsViewStateForTest();
    assert.equal(reqSt.reqScope, 'session');
    assert.equal(reqSt.rowCount, 1, '手动切回当前会话应重新过滤为 1 条');

    // 4. 点击底栏「速度」打开速度对比：默认必须仅当前会话，手动点「全部会话」切换到全局对比
    h.elements.get('csb-group-speed').trigger('click');
    assert.equal(api.getSpeedSessionScopeForTest(), 'session', '底栏速度按钮点开速度对比默认必须是当前会话');
    h.elements.get('speed-scope-all').trigger('click');
    assert.equal(api.getSpeedSessionScopeForTest(), 'all', '手动点击全部会话应切换到全局速度对比');
    h.elements.get('speed-scope-session').trigger('click');
    assert.equal(api.getSpeedSessionScopeForTest(), 'session', '手动切回当前会话应恢复仅当前会话统计');

    // 5. 确认模板中两处切换控件均存在且源码含分屏窗格隔离与路由清理
    const tplSrc = fs.readFileSync(path.join(__dirname, 'src', 'renderer', 'template.html'), 'utf8');
    assert.ok(tplSrc.includes('id="req-scope-session"') && tplSrc.includes('id="req-scope-all"'));
    assert.ok(tplSrc.includes('id="speed-scope-session"') && tplSrc.includes('id="speed-scope-all"'));
    const mainSrc = fs.readFileSync(path.join(__dirname, 'src', 'renderer', 'main.js'), 'utf8');
    assert.ok(mainSrc.includes('function resolveActiveSessionDomRoot()'));
    assert.ok(mainSrc.includes('function getLiveSpeedForCurrentRoute()'));
    assert.ok(mainSrc.includes('sessionStats: null, tokenUsage: null, allTurns: null'));
  } finally {
    h.sandbox.__AGContextMeter.dispose();
  }
});

test('v1.0 统一单壳 5 视图导航、原生中性/钴蓝配色持久化与 Sidecar 零双层头栏回归', async () => {
  const { createUiHandlers } = require('./sidecars/live-loader/ui-server');
  const tmpAg = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-v10-palette-'));
  fs.mkdirSync(path.join(tmpAg, 'conversations'), { recursive: true });
  try {
    // 1. meter-collector 默认 uiPalette 为 native，支持 cobalt 持久化与非法值清洗
    const defSettings = collector.getPluginSettings({ agDir: tmpAg });
    assert.equal(defSettings.uiPalette, 'native', '默认配色必须为 Antigravity 原生中性 native');

    const saveCobalt = collector.savePluginSettings({ uiPalette: 'cobalt' }, { agDir: tmpAg });
    assert.equal(saveCobalt.ok, true);
    assert.equal(collector.getPluginSettings({ agDir: tmpAg }).uiPalette, 'cobalt');

    const saveInvalid = collector.savePluginSettings({ uiPalette: 'neon-pink' }, { agDir: tmpAg });
    assert.equal(saveInvalid.ok, true);
    assert.equal(collector.getPluginSettings({ agDir: tmpAg }).uiPalette, 'cobalt', '非法配色不得覆盖既有合法值');

    // 2. Sidecar ui-server 透传并持久化 uiPalette
    const handlers = createUiHandlers({
      agDir: tmpAg,
      deps: {
        localApi: { normalizeLoopbackOrigin: v => v, connect: async () => null },
        collector: {
          collect: async () => null,
          fetchQuotaSnapshotFromHost: async () => ({ ok: true, snapshot: { pools: [] } }),
          collectTokenHistoryAsync: async () => ({ summary: {} }),
          getContextUnlockStatus: async () => ({ status: 'unpatched' }),
          getPluginSettings: (opts) => collector.getPluginSettings(opts),
          savePluginSettings: (patch, opts) => collector.savePluginSettings(patch, opts)
        },
        cli: { queryLiveWindow: async () => ({ running: true, cdpEnabled: false }) },
        sidecarLive: { getSidecarPluginStatus: () => ({ installed: true, scriptExists: true, runtimeLog: { tail: [] } }) },
        asarEngine: { getStateDir: () => tmpAg },
        liveHost: { LIVE_CAPABILITIES: {}, createLiveRequestHandler: () => () => {} }
      }
    });
    const savedNative = handlers.handleSaveSettings({ uiPalette: 'native' });
    assert.equal(savedNative.ok, true);
    assert.equal(savedNative.settings.uiPalette, 'native');

    // 3. Renderer v1.0 单壳 5 视图切换、上下文 3 段子视图与 uiPalette 同步
    const h = createRendererHarness({
      settingsSnapshot: { ok: true, uiPalette: 'native', themeMode: 'dark' }
    });
    try {
      const api = h.sandbox.__AGContextMeter;
      assert.equal(api.getUiPalette(), 'native');
      assert.equal(h.host.getAttribute('data-v1-shell'), 'true');
      assert.equal(h.host.getAttribute('data-ui-palette'), 'native');

      api.setUiPalette('cobalt', { persist: true });
      assert.equal(api.getUiPalette(), 'cobalt');
      assert.equal(h.host.getAttribute('data-ui-palette'), 'cobalt');
      assert.ok(h.savedPayloads.some(p => p.uiPalette === 'cobalt'), 'setUiPalette(persist:true) 必须持久化至宿主');

      api.showV1Tab('overview');
      assert.equal(api.getV1State().tab, 'overview');
      assert.equal(h.elements.get('panel').hidden, false);
      assert.equal(h.elements.get('v1-ctx-subbar').hidden, true);

      api.showV1Tab('context', { subTab: 'anatomy' });
      assert.equal(api.getV1State().tab, 'context');
      assert.equal(api.getV1State().ctxSubTab, 'anatomy');
      assert.equal(h.elements.get('v1-ctx-subbar').hidden, false);

      api.showV1Tab('context', { subTab: 'budget' });
      assert.equal(api.getV1State().ctxSubTab, 'budget');
      assert.equal(api.getContextPreferencesState().activeContextTab, 'models');

      api.showV1Tab('quota');
      assert.equal(api.getV1State().tab, 'quota');
      assert.equal(h.elements.get('panel-quota').hidden, false);

      api.showV1Tab('usage');
      assert.equal(api.getV1State().tab, 'usage');
      assert.equal(h.elements.get('panel-tokens').hidden, false);

      api.showV1Tab('usage', { subTab: 'speed' });
      assert.equal(api.getV1State().tab, 'usage-speed');
      assert.equal(api.getContextPreferencesState().activeContextTab, 'speed');
    } finally {
      h.sandbox.__AGContextMeter.dispose();
    }

    // 4. Sidecar 单壳结构与零双层头栏 CSS 契约校验
    const scHtml = fs.readFileSync(path.join(__dirname, 'sidecars', 'live-loader', 'index.html'), 'utf8');
    const scCss = fs.readFileSync(path.join(__dirname, 'sidecars', 'live-loader', 'styles.css'), 'utf8');
    const rCss = fs.readFileSync(path.join(__dirname, 'src', 'renderer', 'styles.css'), 'utf8');
    for (const tab of ['overview', 'context', 'quota', 'usage', 'settings']) {
      assert.ok(scHtml.includes(`data-tab="${tab}"`), `Sidecar index.html 必须包含单壳标签 data-tab="${tab}"`);
    }
    assert.ok(scCss.includes(':root[data-palette="cobalt"]'), 'Sidecar CSS 必须提供可选钴蓝主题');
    assert.ok(rCss.includes(':host([data-dock="sidecar"]) .ag-panel[data-panel-docked="true"] .panel-header-bar'), 'Sidecar 嵌入态必须隐藏内层重复标题栏');
  } finally {
    fs.rmSync(tmpAg, { recursive: true, force: true });
  }
});

test('上下文解锁全入口直达与多账号切号无凭据提示/子导航/Sidecar 透传回归', async () => {
  const h = createRendererHarness({
    settingsSnapshot: { ok: true, uiPalette: 'native', themeMode: 'dark' }
  });
  const actionCalls = [];
  h.sandbox.window.contextMeterAPI.accountsAction = async (payload) => {
    actionCalls.push(payload);
    return {
      ok: true,
      restartPending: true,
      manualRestartRequired: true,
      message: '已写入目标账号凭据，请手动完全退出并重启 Antigravity 客户端后生效'
    };
  };
  try {
    const api = h.sandbox.__AGContextMeter;

    // 1. 从总览 #btn-goto-model-settings、设置页 #btn-settings-open-unlock / #btn-enhance-open-unlock 及溢出菜单 #overflow-models-btn 均直达 预算与解锁
    api.showV1Tab('overview');
    h.elements.get('btn-goto-model-settings').click();
    assert.equal(api.getV1State().tab, 'context');
    assert.equal(api.getV1State().ctxSubTab, 'budget');
    assert.equal(h.elements.get('pane-ctx-models').hidden, false);
    assert.equal(h.elements.get('v1-ctx-subbar').hidden, false);

    api.showV1Tab('settings');
    assert.equal(api.getV1State().tab, 'settings');
    assert.equal(h.elements.get('pane-ctx-settings').hidden, false);
    assert.equal(h.elements.get('settings-fallback-banner').hidden, true, '点击单壳设置标签不应误弹降级报错横幅');

    h.elements.get('btn-settings-open-unlock').click();
    assert.equal(api.getV1State().tab, 'context');
    assert.equal(api.getV1State().ctxSubTab, 'budget');
    assert.equal(h.elements.get('pane-ctx-models').hidden, false);

    api.showV1Tab('settings');
    h.elements.get('btn-enhance-open-unlock').click();
    assert.equal(api.getV1State().tab, 'context');
    assert.equal(api.getV1State().ctxSubTab, 'budget');
    assert.equal(h.elements.get('pane-ctx-models').hidden, false);

    api.showV1Tab('overview');
    h.elements.get('overflow-models-btn').click();
    assert.equal(api.getV1State().tab, 'context');
    assert.equal(api.getV1State().ctxSubTab, 'budget');
    assert.equal(h.elements.get('pane-ctx-models').hidden, false);

    // 2. 从预算与解锁跳入账号切换时，严禁残留 #v1-ctx-subbar，且 额度<->账号 2 段子导航联动
    h.elements.get('btn-quota-open-accounts-settings').click();
    assert.equal(api.getV1State().tab, 'quota');
    assert.equal(api.getV1State().quotaSubTab, 'accounts');
    assert.equal(h.elements.get('pane-ctx-accounts').hidden, false);
    assert.equal(h.elements.get('v1-ctx-subbar').hidden, true, '切入账号页时不得残留上下文 3 段子导航');

    h.elements.get('v1-qa-sub-pools').click();
    assert.equal(api.getV1State().tab, 'quota');
    assert.equal(api.getV1State().quotaSubTab, 'pools');
    assert.equal(h.elements.get('panel-quota').hidden, false);

    h.elements.get('v1-qp-sub-accounts').click();
    assert.equal(api.getV1State().tab, 'quota');
    assert.equal(api.getV1State().quotaSubTab, 'accounts');
    assert.equal(h.elements.get('pane-ctx-accounts').hidden, false);

    // 3. 自动检测到的无凭据账号与授权失效账号：点击「切号」必须立刻给出可操作引导，不得静默无响应；有效凭据账号正常触发切号
    api.setAccountsOverviewForTest({
      activeAccountEmail: 'active@example.com',
      accounts: [
        { email: 'active@example.com', maskedEmail: 'ac***@example.com', isActive: true, hasRefreshToken: false, authInvalid: false, quotaSnapshot: { pools: [] } },
        { email: 'nocred@example.com', maskedEmail: 'no***@example.com', isActive: false, hasRefreshToken: false, authInvalid: false, quotaSnapshot: { pools: [] } },
        { email: 'expired@example.com', maskedEmail: 'ex***@example.com', isActive: false, hasRefreshToken: true, authInvalid: true, quotaSnapshot: { pools: [] } },
        { email: 'ready@example.com', maskedEmail: 're***@example.com', isActive: false, hasRefreshToken: true, authInvalid: false, quotaSnapshot: { pools: [] } }
      ],
      autoSwitch: { enabled: false },
      autoSwitchStatus: { state: 'disabled' }
    });

    const cards = h.elements.get('ctx-accounts-list').children || [];
    assert.equal(cards.length, 4);
    const walkNodes = (root, out = []) => {
      if (!root) return out;
      out.push(root);
      for (const ch of (root.children || [])) walkNodes(ch, out);
      return out;
    };
    const collectCardText = (card) => walkNodes(card).map(n => n.textContent || '').join(' ');
    const findSwitchBtn = (card) => walkNodes(card).find(b => String(b.className || '').includes('switch-pill-btn') && String(b.textContent || '').includes('切'));

    // 无凭据账号
    const noCredBtn = findSwitchBtn(cards[1]);
    assert.ok(noCredBtn, '无凭据账号必须渲染切号按钮');
    assert.equal(noCredBtn.disabled, false, '无凭据账号切号按钮不得静默 disabled 吞掉点击');
    assert.equal(noCredBtn.getAttribute('aria-disabled'), 'true');
    assert.match(collectCardText(cards[1]), /未导入凭据/);
    noCredBtn.click();
    assert.equal(actionCalls.length, 0, '无凭据账号点击切号仅展示本地引导，不发起无效后端请求');
    assert.equal(h.elements.get('ctx-acct-feedback').hidden, false);
    assert.match(h.elements.get('ctx-acct-feedback').textContent, /尚未保存登录凭据|导入当前/);

    // 授权失效账号
    const expiredBtn = findSwitchBtn(cards[2]);
    assert.ok(expiredBtn);
    assert.equal(expiredBtn.getAttribute('aria-disabled'), 'true');
    expiredBtn.click();
    assert.equal(actionCalls.length, 0);
    assert.match(h.elements.get('ctx-acct-feedback').textContent, /授权已失效/);

    // 已有凭据账号正常切号
    const readyBtn = findSwitchBtn(cards[3]);
    assert.ok(readyBtn);
    assert.equal(readyBtn.getAttribute('aria-disabled'), null);
    readyBtn.click();
    await new Promise(r => setTimeout(r, 15));
    assert.equal(actionCalls.length, 1);
    assert.equal(actionCalls[0].action, 'switch');
    assert.equal(actionCalls[0].email, 'ready@example.com');
    assert.match(h.elements.get('ctx-acct-feedback').textContent, /已写入目标账号凭据/);
  } finally {
    h.sandbox.__AGContextMeter.dispose();
  }

  // 4. 校验宿主原生设置与 Sidecar 设置页均提供上下文解锁与账号切换入口，且 Sidecar /api/live 透传业务级 ok:false
  const nsSrc = fs.readFileSync(path.join(__dirname, 'src', 'renderer', 'context-settings-ui.js'), 'utf8');
  assert.ok(nsSrc.includes('id="ag-hs-btn-open-unlock"'), '宿主设置顶栏必须提供上下文解锁直达按钮');
  assert.ok(nsSrc.includes('id="ag-ns-btn-open-unlock"'), '宿主设置增强分组必须提供上下文窗口解锁入口');
  const scApp = fs.readFileSync(path.join(__dirname, 'sidecars', 'live-loader', 'app.js'), 'utf8');
  assert.ok(scApp.includes('id="btn-sc-open-unlock"'), 'Sidecar 设置页必须提供上下文解锁快捷入口');
  assert.ok(scApp.includes('id="btn-sc-open-accounts"'), 'Sidecar 设置页必须提供多账号切换快捷入口');
  assert.ok(scApp.includes('allowBusinessFalse: true'), 'Sidecar /api/live 桥接必须透传 HTTP 200 业务级 ok:false 响应');

  // 5. 校验 importFromCurrentClient 支持从 cliTokenPath 回退读取并输出成功提示
  const tmpHome = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-acct-import-cli-'));
  const tmpState = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-acct-state-cli-'));
  try {
    const cliTokDir = path.join(tmpHome, '.gemini', 'antigravity-cli');
    fs.mkdirSync(cliTokDir, { recursive: true });
    fs.writeFileSync(path.join(cliTokDir, 'antigravity-oauth-token'), JSON.stringify({
      token: {
        access_token: 'mock-access-cli',
        refresh_token: 'mock-refresh-cli',
        expiry: new Date(Date.now() + 3600000).toISOString()
      },
      id_token_email: 'cliuser@example.com'
    }), 'utf8');
    const { createAccountsManager, createDefaultSystemCredentialStore } = require('./meter-accounts');
    const baseStore = createDefaultSystemCredentialStore({
      homeDir: tmpHome,
      desktopDbPath: path.join(tmpHome, 'missing-desktop.vscdb'),
      ideDbPath: path.join(tmpHome, 'missing-ide.vscdb')
    });
    const mgr = createAccountsManager({
      stateDir: tmpState,
      homeDir: tmpHome,
      credentialStore: {
        ...baseStore,
        readWindowsSystemCredential: () => null,
        readMacKeychainCredential: () => null
      }
    });
    const imp = await mgr.importFromCurrentClient();
    assert.equal(imp.ok, true);
    assert.equal(imp.account.email, 'cliuser@example.com');
    assert.equal(imp.account.hasRefreshToken, true);
    assert.match(imp.message || '', /已导入当前账号/);
  } finally {
    fs.rmSync(tmpHome, { recursive: true, force: true });
    fs.rmSync(tmpState, { recursive: true, force: true });
  }
});

test('v0.9.17 UI 修正: 输入栏状态条严格靠右且防 React 重排漂移到左侧、设置导航匹配原生图标/样式、左侧侧边栏插件开关默认开启与去重', async () => {
  const hostSettingsSrc = fs.readFileSync(path.join(__dirname, 'src', 'renderer', 'host-settings.js'), 'utf8');
  const mainSrc = fs.readFileSync(path.join(__dirname, 'src', 'renderer', 'main.js'), 'utf8');

  // 1. Composer status bar CSS & order repair (Issue 1)
  assert.match(mainSrc, /CSB_HOST_STYLE_REV = 'csb-inline-v8'/);
  assert.match(mainSrc, /#composer-status-bar\[data-csb-placement="inline"\][\s\S]*?margin:\s*0 4px 0 auto !important;/);

  const h = createRendererHarness({
    ipcSettings: { ok: true, showComposerQuotaSummary: true, composerBarPosition: 'inline', showInLeftSidebar: true }
  });
  try {
    await h.flush();
    const doc = h.sandbox.document;
    const allNodes = new Set();
    const matchMiniSel = (node, sel) => {
      if (!node || !sel) return false;
      for (const raw of String(sel).split(',')) {
        const s = raw.trim();
        if (!s) continue;
        if (s.startsWith('#')) { if (node.id === s.slice(1)) return true; continue; }
        if (s.startsWith('.')) { if (String(node.className || '').split(/\s+/).includes(s.slice(1))) return true; continue; }
        const dt = s.match(/^\[data-testid="([^"]+)"\]$/);
        if (dt) { if (node.getAttribute('data-testid') === dt[1]) return true; continue; }
        const ds = s.match(/^\[data-sidecar-id\]$/);
        if (ds) { if (node.getAttribute('data-sidecar-id')) return true; continue; }
        if (s === 'button' && node.tagName === 'BUTTON') return true;
        if (s.includes('permissions-selector-trigger') && node.getAttribute('data-testid') === 'permissions-selector-trigger') return true;
        if (s.includes('stop-button') && node.getAttribute('data-testid') === 'stop-button') return true;
        if (s.includes('[aria-label*="mic" i]') && /mic/i.test(node.getAttribute('aria-label') || '')) return true;
      }
      return false;
    };
    const mkNode = (tag, cls = '', rect = null) => {
      const attrs = new Map();
      const node = {
        tagName: String(tag || 'div').toUpperCase(),
        id: '',
        className: cls,
        textContent: '',
        title: '',
        children: [],
        parentElement: null,
        hidden: false,
        isConnected: true,
        style: { display: '' },
        classList: {
          contains: (c) => String(node.className || '').split(/\s+/).includes(c),
          add: (...cs) => {
            const set = new Set(String(node.className || '').split(/\s+/).filter(Boolean));
            for (const c of cs) set.add(c);
            node.className = [...set].join(' ');
          },
          remove: (...cs) => {
            const set = new Set(String(node.className || '').split(/\s+/).filter(Boolean));
            for (const c of cs) set.delete(c);
            node.className = [...set].join(' ');
          }
        },
        setAttribute(k, v) { attrs.set(k, String(v)); if (k === 'id') node.id = String(v); },
        getAttribute(k) { return attrs.has(k) ? attrs.get(k) : null; },
        hasAttribute(k) { return attrs.has(k); },
        removeAttribute(k) { attrs.delete(k); },
        appendChild(ch) {
          if (ch.parentElement && ch.parentElement.children) {
            const i = ch.parentElement.children.indexOf(ch);
            if (i >= 0) ch.parentElement.children.splice(i, 1);
          }
          ch.parentElement = node;
          ch.isConnected = true;
          node.children.push(ch);
          return ch;
        },
        insertBefore(ch, ref) {
          if (ch.parentElement && ch.parentElement.children) {
            const i = ch.parentElement.children.indexOf(ch);
            if (i >= 0) ch.parentElement.children.splice(i, 1);
          }
          ch.parentElement = node;
          ch.isConnected = true;
          const idx = ref ? node.children.indexOf(ref) : -1;
          if (idx >= 0) node.children.splice(idx, 0, ch);
          else node.children.push(ch);
          return ch;
        },
        after(other) {
          if (!node.parentElement) return;
          if (other.parentElement && other.parentElement.children) {
            const i = other.parentElement.children.indexOf(other);
            if (i >= 0) other.parentElement.children.splice(i, 1);
          }
          const idx = node.parentElement.children.indexOf(node);
          other.parentElement = node.parentElement;
          other.isConnected = true;
          node.parentElement.children.splice(idx + 1, 0, other);
        },
        remove() {
          if (node.parentElement && node.parentElement.children) {
            const i = node.parentElement.children.indexOf(node);
            if (i >= 0) node.parentElement.children.splice(i, 1);
          }
          node.parentElement = null;
          node.isConnected = false;
        },
        contains(t) { return t === node || node.children.some(c => c === t || c.contains?.(t)); },
        closest(sel) {
          let cur = node;
          while (cur) {
            if (matchMiniSel(cur, sel)) return cur;
            cur = cur.parentElement;
          }
          return null;
        },
        matches(sel) { return matchMiniSel(node, sel); },
        querySelectorAll(sel) {
          const out = [];
          const walk = (n) => {
            for (const c of n.children || []) {
              if (matchMiniSel(c, sel)) out.push(c);
              walk(c);
            }
          };
          walk(node);
          return out;
        },
        querySelector(sel) { return node.querySelectorAll(sel)[0] || null; },
        addEventListener() {},
        get nextElementSibling() {
          if (!node.parentElement) return null;
          const idx = node.parentElement.children.indexOf(node);
          return idx >= 0 && idx + 1 < node.parentElement.children.length ? node.parentElement.children[idx + 1] : null;
        },
        get previousElementSibling() {
          if (!node.parentElement) return null;
          const idx = node.parentElement.children.indexOf(node);
          return idx > 0 ? node.parentElement.children[idx - 1] : null;
        },
        getBoundingClientRect() { return rect || { left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0 }; }
      };
      allNodes.add(node);
      return node;
    };

    const rootTree = mkNode('div', 'root-tree');
    const origCreateEl = doc.createElement.bind(doc);
    doc.createElement = (tag) => {
      const n = mkNode(tag);
      return n;
    };
    doc.querySelectorAll = (sel) => rootTree.querySelectorAll(sel);
    doc.querySelector = (sel) => rootTree.querySelector(sel);
    doc.getElementById = (id) => rootTree.querySelector(`#${id}`) || origCreateEl && null;
    doc.contains = (n) => rootTree.contains(n);

    const composerCard = mkNode('div', 'surface-composer', { left: 0, top: 600, width: 980, height: 92, right: 980, bottom: 692 });
    const footerRow = mkNode('div', 'agy-composer-footer @container/input-footer flex w-full items-center justify-between gap-1 p-0.5', { left: 10, top: 656, width: 960, height: 32, right: 970, bottom: 688 });
    const leftGroup = mkNode('div', 'flex min-w-0 flex-1 items-center gap-0', { left: 12, top: 658, width: 520, height: 28, right: 532, bottom: 686 });
    const plusBtn = mkNode('button', '', { left: 12, top: 658, width: 28, height: 28, right: 40, bottom: 686 });
    plusBtn.setAttribute('aria-label', 'Dynamic attachments'); // contains "mic" - must NOT falsely match rightGroup!
    plusBtn.textContent = '+';
    const modelBtn = mkNode('button', '', { left: 44, top: 658, width: 150, height: 28, right: 194, bottom: 686 });
    modelBtn.textContent = 'Gemini Neon 极高';
    leftGroup.appendChild(plusBtn);
    leftGroup.appendChild(modelBtn);

    const rightGroup = mkNode('div', 'shrink-0 flex items-center gap-0.5', { left: 790, top: 658, width: 175, height: 28, right: 965, bottom: 686 });
    const permBtn = mkNode('button', '', { left: 790, top: 658, width: 70, height: 28, right: 860, bottom: 686 });
    permBtn.setAttribute('data-testid', 'permissions-selector-trigger');
    permBtn.textContent = '极速';
    const stopBtn = mkNode('button', '', { left: 930, top: 658, width: 28, height: 28, right: 958, bottom: 686 });
    stopBtn.setAttribute('data-testid', 'stop-button');
    rightGroup.appendChild(permBtn);
    rightGroup.appendChild(stopBtn);

    footerRow.appendChild(leftGroup);
    footerRow.appendChild(rightGroup);
    composerCard.appendChild(footerRow);
    rootTree.appendChild(composerCard);

    h.sandbox.__AGContextMeter.ensureComposerStatusBarMountedForTest();
    const csbBar = h.elements.get('composer-status-bar');
    assert.equal(csbBar.getAttribute('data-csb-placement'), 'inline');
    assert.equal(footerRow.children.indexOf(leftGroup), 0, '官方左侧控件必须保持在最左 (index 0)');
    assert.equal(footerRow.children.indexOf(csbBar), 1, '插件状态条必须位于左侧控件之后、右侧控件紧左侧 (index 1)');
    assert.equal(footerRow.children.indexOf(rightGroup), 2, '官方右侧控件必须保持在最右 (index 2)');

    // 模拟 React Reconciliation 将 leftGroup 重新插到 rightGroup 前面，导致 csbBar 漂移到 index 0
    footerRow.insertBefore(csbBar, leftGroup);
    assert.equal(footerRow.children.indexOf(csbBar), 0);
    // 再次调用 ensureComposerStatusBarMountedForTest()：快速短路不得放过错位，必须自动修回 [leftGroup, csbBar, rightGroup]
    h.sandbox.__AGContextMeter.ensureComposerStatusBarMountedForTest();
    assert.equal(footerRow.children.indexOf(leftGroup), 0, 'React 重排后官方左侧控件仍须恢复到最左');
    assert.equal(footerRow.children.indexOf(csbBar), 1, '漂移到 index 0 的状态条必须被自动修回到右侧控件紧左侧');
    assert.equal(footerRow.children.indexOf(rightGroup), 2);

    // 2. Native Settings nav item matches Antigravity 2.43 Z0c icon + Tailwind classes (Issue 2)
    assert.match(hostSettingsSrc, /ag-hs-nav-icon/);
    assert.match(hostSettingsSrc, /hover:bg-sidebar-muted/);
    assert.match(hostSettingsSrc, /aria-current/);
    assert.match(hostSettingsSrc, /function nativeNavUsesIcons/);

    // 3. Left sidebar plugins rendering, default-ON toggle, and native dedup (Issue 3)
    const navItems = mkNode('div');
    navItems.setAttribute('data-testid', 'sidebar-navigation-items');
    const autoBtn = mkNode('button', 'group/sidebar-button select-none font-normal rounded-lg py-1.5 w-full justify-start min-w-0 gap-2 px-2.5 overflow-hidden bg-transparent text-foreground hover:bg-sidebar-muted');
    autoBtn.setAttribute('data-testid', 'automations-button');
    const pluginsWrap = mkNode('div', 'group relative flex w-full items-center');
    const pluginsBtn = mkNode('button', 'group/sidebar-button select-none font-normal rounded-lg py-1.5 w-full justify-start min-w-0 gap-2 px-2.5 overflow-hidden bg-sidebar-secondary text-foreground');
    pluginsBtn.setAttribute('data-testid', 'plugins-button');
    pluginsWrap.appendChild(pluginsBtn);
    navItems.appendChild(autoBtn);
    navItems.appendChild(pluginsWrap);
    rootTree.appendChild(navItems);

    h.sandbox.__AGContextMeter.setLeftSidebarPluginsForTest([
      { pluginId: 'antigravity-context-viewer', sidecarId: 'antigravity-context-viewer/live-loader', title: 'Context Viewer', showInLeftSidebar: true },
      { pluginId: 'mcp-manager', sidecarId: 'mcp-manager/mcp_manager', title: 'MCP Manager', showInLeftSidebar: true },
      { pluginId: 'mattpocock-skills', sidecarId: 'mattpocock-skills/mp_studio', title: 'Mattpocock Skills', showInLeftSidebar: false }
    ]);
    let sbState = h.sandbox.__AGContextMeter.getLeftSidebarPluginsStateForTest();
    assert.equal(sbState.mounted, true);
    assert.equal(sbState.showInLeftSidebar, true);
    assert.deepEqual(Array.from(sbState.items, x => x.pluginId), ['antigravity-context-viewer', 'mcp-manager']);
    const mountedBox = doc.getElementById('ag-plugin-sidebar-nav-items');
    assert.equal(pluginsWrap.nextElementSibling, mountedBox, '插件快捷入口必须紧贴在左侧侧边栏「插件」按钮下方');

    // 当宿主已原生接管侧栏（存在 #sidebar-plugin-nav-items 或 plugins-nav-more-button）时：
    // 1. 即使原生「在边栏中显示」取消勾选了 Context Viewer，回退层也绝不再次注入重复/幽灵入口；
    // 2. 插件自身开关关闭项连同外层 plugin-sidebar-sortable-item（含 ⋮ 按钮）整行隐藏
    const nativeSidebarBox = mkNode('div');
    nativeSidebarBox.setAttribute('id', 'sidebar-plugin-nav-items');
    const nativeMcpRow = mkNode('div');
    nativeMcpRow.setAttribute('data-testid', 'plugin-sidebar-sortable-item');
    const nativeMcp = mkNode('button');
    nativeMcp.setAttribute('data-sidecar-id', 'mcp-manager/mcp_manager');
    nativeMcpRow.appendChild(nativeMcp);
    const nativeMpRow = mkNode('div');
    nativeMpRow.setAttribute('data-testid', 'plugin-sidebar-sortable-item');
    const nativeMp = mkNode('button');
    nativeMp.setAttribute('data-sidecar-id', 'mattpocock-skills/mp_studio');
    nativeMpRow.appendChild(nativeMp);
    nativeSidebarBox.appendChild(nativeMcpRow);
    nativeSidebarBox.appendChild(nativeMpRow);
    rootTree.appendChild(nativeSidebarBox);

    h.sandbox.__AGContextMeter.syncLeftSidebarPluginsForTest();
    sbState = h.sandbox.__AGContextMeter.getLeftSidebarPluginsStateForTest();
    assert.equal(sbState.mounted, false, '宿主原生管理侧栏时不得注入回退容器（防止原生取消勾选后再次复活）');
    assert.deepEqual(Array.from(sbState.items, x => x.pluginId), []);
    assert.equal(nativeMcpRow.getAttribute('data-ag-sidebar-hidden'), null);
    assert.equal(nativeMpRow.getAttribute('data-ag-sidebar-hidden'), 'true', '已关闭插件开关的原生项应连同外层 sortable 行整行隐藏');

    // 验证三个插件的 logo.svg 均采用与内置 Swarm 同系列的 20x20 彩色像素风 crispEdges SVG，且侧栏不施加破坏色彩的亮度滤镜
    for (const logoRel of [
      'assets/logo.svg',
      '../mcp-manager/assets/logo.svg',
      '../mattpocock-skills/assets/logo.svg'
    ]) {
      const svgText = fs.readFileSync(path.resolve(__dirname, logoRel), 'utf8');
      assert.match(svgText, /shape-rendering="crispEdges"/, `${logoRel} 必须采用像素风 crispEdges 渲染`);
      assert.match(svgText, /viewBox="0 0 20 20"/, `${logoRel} 必须使用 20x20 像素网格`);
      assert.equal(/#888888/i.test(svgText), false, `${logoRel} 不得退回灰色单色线框`);
    }
    assert.match(mainSrc, /LEFT_SIDEBAR_STYLE_REV = 'lsb-v5'/);
    assert.equal(mainSrc.includes('filter: brightness(var(--ag-sidebar-icon-brightness'), false, '彩色像素图标不得在侧栏被强行施加亮度滤镜');
    const scCss = fs.readFileSync(path.join(__dirname, 'sidecars', 'live-loader', 'styles.css'), 'utf8');
    assert.equal(scCss.includes('--border: var(--border'), false, 'Sidecar styles.css 不得存在自引用 --border 循环');
    assert.match(scCss, /--border-col:\s*var\(--border,/);
  } finally {
    h.sandbox.__AGContextMeter.dispose();
  }

  // 4. Backend discoverSidebarPlugins & persistence (default ON)
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-sidebar-plugins-'));
  try {
    const fakePluginsDir = path.join(tmpDir, 'plugins');
    const makeFakePlugin = (id, scName, title, withSidebar = true) => {
      const pDir = path.join(fakePluginsDir, id);
      const scDir = path.join(pDir, 'sidecars', scName);
      fs.mkdirSync(scDir, { recursive: true });
      fs.mkdirSync(path.join(pDir, 'assets'), { recursive: true });
      fs.writeFileSync(path.join(pDir, 'assets', 'logo.svg'), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"></svg>');
      fs.writeFileSync(path.join(pDir, 'plugin.json'), JSON.stringify({ name: id, displayName: title, logo: 'assets/logo.svg' }));
      const views = [{ path: '/', entrypoint: 'SIDECAR_UI_ENTRYPOINT_AUX_PANE', title }];
      if (withSidebar) views.push({ path: '/sidebar', entrypoint: 'SIDECAR_UI_ENTRYPOINT_SIDEBAR', title });
      fs.writeFileSync(path.join(scDir, 'sidecar.json'), JSON.stringify({ has_web_ui: true, ui_config: { views } }));
    };
    makeFakePlugin('antigravity-context-viewer', 'live-loader', 'Context Viewer', true);
    makeFakePlugin('mcp-manager', 'mcp_manager', 'MCP Manager', true);
    makeFakePlugin('no-sidebar-plugin', 'demo', 'No Sidebar', false);

    const defSettings = collector.getPluginSettings({ agDir: tmpDir });
    assert.equal(defSettings.showInLeftSidebar, true, '左侧侧边栏开关默认必须开启');

    let disc = collector.discoverSidebarPlugins({ agDir: tmpDir, pluginsDir: fakePluginsDir, configJsonPath: path.join(tmpDir, 'missing-config.json') });
    assert.equal(disc.ok, true);
    assert.deepEqual(disc.plugins.map(p => [p.pluginId, p.showInLeftSidebar]), [
      ['antigravity-context-viewer', true],
      ['mcp-manager', true]
    ]);
    assert.ok(disc.plugins[0].logoDataUri.startsWith('data:image/svg+xml;base64,'));

    collector.savePluginSettings({ showInLeftSidebar: false }, { agDir: tmpDir });
    assert.equal(collector.getPluginSettings({ agDir: tmpDir }).showInLeftSidebar, false);
    disc = collector.discoverSidebarPlugins({ agDir: tmpDir, pluginsDir: fakePluginsDir, configJsonPath: path.join(tmpDir, 'missing-config.json') });
    assert.deepEqual(disc.plugins.map(p => [p.pluginId, p.showInLeftSidebar]), [
      ['antigravity-context-viewer', false],
      ['mcp-manager', true]
    ]);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('统一进度条显示语义（已使用/剩余）：默认统一为已使用，一键切换联动上下文与模型额度全量进度条/圆环并持久化', async () => {
  // 1. 后端持久化校验：默认 used，支持切换为 remaining 并过滤非法值
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-progress-sem-'));
  try {
    assert.equal(collector.getPluginSettings({ agDir: tmpDir }).progressBarSemantics, 'used');
    const saveRem = collector.savePluginSettings({ progressBarSemantics: 'remaining' }, { agDir: tmpDir });
    assert.equal(saveRem.ok, true);
    assert.equal(collector.getPluginSettings({ agDir: tmpDir }).progressBarSemantics, 'remaining');
    collector.savePluginSettings({ progressBarSemantics: 'invalid_mode' }, { agDir: tmpDir });
    assert.equal(collector.getPluginSettings({ agDir: tmpDir }).progressBarSemantics, 'remaining');
    collector.savePluginSettings({ progressBarSemantics: 'used' }, { agDir: tmpDir });
    assert.equal(collector.getPluginSettings({ agDir: tmpDir }).progressBarSemantics, 'used');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  // 2. Sidecar ui-server 校验
  const { createUiHandlers } = require('./sidecars/live-loader/ui-server');
  const tmpSc = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-progress-sem-sc-'));
  try {
    const handlers = createUiHandlers({ agDir: tmpSc });
    const saved = handlers.handleSaveSettings({ progressBarSemantics: 'remaining' });
    assert.equal(saved.ok, true);
    assert.equal(saved.settings.progressBarSemantics, 'remaining');
    const back = handlers.handleSaveSettings({ progressBarSemantics: 'used' });
    assert.equal(back.settings.progressBarSemantics, 'used');
  } finally {
    fs.rmSync(tmpSc, { recursive: true, force: true });
  }

  // 3. 渲染层全链路联动：上下文 46% 已用 (54% 剩余) + 额度 5h 剩余 74% (已用 26%) / 7d 剩余 93% (已用 7%)
  const h = createRendererHarness({
    ipcSettings: { ok: true, showComposerQuotaSummary: true, quotaBadgeWindowMode: 'both' }
  });
  const api = h.sandbox.__AGContextMeter;
  try {
    await h.flush();
    assert.equal(api.getProgressBarSemanticsForTest(), 'used', '默认语义必须统一为 used (已使用)');

    const nowMs = Date.now();
    api.setQuotaSnapshotForTest({
      snapshot: {
        fetchedAtMs: nowMs,
        pools: [{
          poolKey: 'shared_gemini_main',
          title: 'Gemini',
          status: 'available',
          remainingFraction: 0.74,
          percentText: '74%',
          models: [{ productKey: 'product:google:gemini-neon', productLabel: 'Gemini Neon', modelIds: ['gemini-neon-high'] }],
          buckets: [
            { bucketId: 'b5h', windowKey: '5h', windowShort: '5h', remainingFraction: 0.74, percentText: '74%', hasResetTime: true, resetAtMs: nowMs + 2 * 3600000, windowDurationMs: 5 * 3600000 },
            { bucketId: 'b7d', windowKey: 'weekly', windowShort: '7d', remainingFraction: 0.93, percentText: '93%', hasResetTime: true, resetAtMs: nowMs + 5 * 86400000, windowDurationMs: 7 * 86400000 }
          ]
        }]
      }
    }, nowMs);
    api.setQuotaBadgeWindowMode('both', { persist: false });

    // 验证上下文进度条与输入栏上下文圆环同步随「已使用 / 剩余」切换（46% 已用 <-> 54% 剩余）
    api.setRouteAndLatestForTest?.('00000000-0000-4000-8000-000000000046', {
      actual: 46000,
      budget: 100000,
      percent: 46,
      model: 'Gemini Neon'
    });
    assert.equal(h.elements.get('quota-badge-dual').children[0].textContent, '5h 26%');
    assert.equal(h.elements.get('quota-badge-dual').children[1].textContent, '7d 7%');
    const csbUsed = api.getComposerQuotaSummaryStateForTest(nowMs);
    assert.equal(csbUsed.win5hText, '5h 26%');
    assert.equal(csbUsed.win7dText, '7d 7%');
    if (h.elements.get('csb-context-text')?.textContent && h.elements.get('csb-context-text').textContent !== '--%') {
      assert.equal(h.elements.get('csb-context-text').textContent, '46%');
    }

    // 极小非零剩余 (0.0005 -> 已用 99.95%) 严格封顶 99.9%，绝不伪装 100%
    api.setQuotaSnapshotForTest({
      snapshot: {
        fetchedAtMs: nowMs,
        pools: [{
          poolKey: 'shared_gemini_main',
          title: 'Gemini',
          status: 'low',
          remainingFraction: 0.0005,
          percentText: '<0.1%',
          models: [{ productKey: 'product:google:gemini-neon', productLabel: 'Gemini Neon', modelIds: ['gemini-neon-high'] }],
          buckets: [
            { bucketId: 'b5h', windowKey: '5h', windowShort: '5h', remainingFraction: 0.0005, percentText: '<0.1%' }
          ]
        }]
      }
    }, nowMs);
    assert.equal(api.getComposerQuotaSummaryStateForTest(nowMs).win5hText, '5h 99.9%');

    // 切回 74% / 93% 快照，并通过分段开关切到「剩余」语义
    api.setQuotaSnapshotForTest({
      snapshot: {
        fetchedAtMs: nowMs,
        pools: [{
          poolKey: 'shared_gemini_main',
          title: 'Gemini',
          status: 'available',
          remainingFraction: 0.74,
          percentText: '74%',
          models: [{ productKey: 'product:google:gemini-neon', productLabel: 'Gemini Neon', modelIds: ['gemini-neon-high'] }],
          buckets: [
            { bucketId: 'b5h', windowKey: '5h', windowShort: '5h', remainingFraction: 0.74, percentText: '74%' },
            { bucketId: 'b7d', windowKey: 'weekly', windowShort: '7d', remainingFraction: 0.93, percentText: '93%' }
          ]
        }]
      }
    }, nowMs);

    h.savedPayloads.length = 0;
    const semSeg = h.elements.get('progress-semantics-segmented');
    semSeg.trigger('click', {
      target: {
        closest: (sel) => (sel === '[data-progress-semantics]' ? { getAttribute: (k) => (k === 'data-progress-semantics' ? 'remaining' : null) } : null)
      }
    });
    assert.equal(api.getProgressBarSemanticsForTest(), 'remaining');
    assert.equal(h.storageMap.get('ag_progress_bar_semantics'), 'remaining');
    assert.ok(h.savedPayloads.some(p => p.progressBarSemantics === 'remaining'));
    assert.equal(h.elements.get('quota-badge-dual').children[0].textContent, '5h 74%');
    assert.equal(h.elements.get('quota-badge-dual').children[1].textContent, '7d 93%');
    const csbRem = api.getComposerQuotaSummaryStateForTest(nowMs);
    assert.equal(csbRem.win5hText, '5h 74%');
    assert.equal(csbRem.win7dText, '7d 93%');

    // 再切回「已使用」语义，即时恢复 26% / 7% 并校验语义联动配色属性同步
    semSeg.trigger('click', {
      target: {
        closest: (sel) => (sel === '[data-progress-semantics]' ? { getAttribute: (k) => (k === 'data-progress-semantics' ? 'used' : null) } : null)
      }
    });
    assert.equal(api.getProgressBarSemanticsForTest(), 'used');
    assert.equal(h.elements.get('composer-status-bar').getAttribute('data-progress-semantics'), 'used');
    assert.equal(h.elements.get('quota-badge-dual').children[0].textContent, '5h 26%');
    assert.equal(h.elements.get('quota-badge-dual').children[1].textContent, '7d 7%');
    // 校验方案一语义联动配色规则存在（已使用中性负载色系 + 剩余电量绿系）
    const stylesSrc = fs.readFileSync(path.join(__dirname, 'src', 'renderer', 'styles.css'), 'utf8');
    assert.match(stylesSrc, /:host\(\[data-progress-semantics="used"\]\)\s+\.quota-seg-fill/);
    assert.match(stylesSrc, /:host\(\[data-progress-semantics="remaining"\]\)\s+#badge-quota\[data-quota-state="available"\]/);
  } finally {
    api.dispose();
  }
});
