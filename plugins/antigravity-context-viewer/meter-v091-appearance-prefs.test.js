'use strict';

// v0.9.1 模块一：外观与停靠配置页 4 分组重构 + 3 个独立径向开关共存 + 旧配置无损迁移

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const core = require('./meter-core');

const source = fs.readFileSync(path.join(__dirname, 'meter-renderer.js'), 'utf8');
const TPL_SOURCE = fs.readFileSync(path.join(__dirname, 'src', 'renderer', 'template.html'), 'utf8');
const I18N_SOURCE = fs.readFileSync(path.join(__dirname, 'src', 'renderer', 'i18n.js'), 'utf8');
const STYLES_SOURCE = fs.readFileSync(path.join(__dirname, 'src', 'renderer', 'styles.css'), 'utf8');

function session() {
  return {
    groups: Object.fromEntries(['user', 'assistant', 'thinking', 'tools', 'summaries', 'system', 'definitions'].map(k => [k, core.empty()])),
    total: { chars: 100, low: 10, high: 50 },
    attachmentTotal: core.empty(),
    attachments: [],
    unknownFiles: 0,
    steps: 10,
    userMessages: 2,
    assistantMessages: 3
  };
}

function harness(seedStorage = null) {
  const elements = new Map();
  const docElements = new Map();
  const listeners = new Map();
  const element = () => {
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
      textContent: '',
      get id() { return attrs.get('id') || ''; },
      set id(v) { attrs.set('id', String(v)); if (v) docElements.set(String(v), el); },
      get className() { return attrs.get('class') || ''; },
      set className(v) { attrs.set('class', String(v || '')); },
      classList: {
        add(c) {
          const current = (attrs.get('class') || '').split(/\s+/).filter(Boolean);
          if (!current.includes(c)) current.push(c);
          attrs.set('class', current.join(' '));
        },
        remove(c) {
          const current = (attrs.get('class') || '').split(/\s+/).filter(x => x && x !== c);
          attrs.set('class', current.join(' '));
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
      removeAttribute(k) {
        if (k === 'id') {
          const id = attrs.get('id');
          if (id && docElements.get(id) === el) docElements.delete(id);
        }
        attrs.delete(k);
      },
      remove() {
        if (this.parentElement && Array.isArray(this.parentElement.children)) {
          const idx = this.parentElement.children.indexOf(this);
          if (idx >= 0) this.parentElement.children.splice(idx, 1);
        }
        const myId = attrs.get('id');
        if (myId && docElements.get(myId) === this) docElements.delete(myId);
      },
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
      click() { listeners.get(el)?.get('click')?.(); },
      getBoundingClientRect() { return { left: 100, top: 100, width: 80, height: 28, right: 180, bottom: 128 }; },
      trigger(type, ev = {}) { listeners.get(el)?.get(type)?.(ev); }
    };
    return el;
  };

  const host = element();
  host.attachShadow = () => ({
    set innerHTML(value) { },
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, element());
      return elements.get(id);
    },
    querySelectorAll() { return []; },
    querySelector() { return null; },
    addEventListener(type, fn) {
      if (!listeners.has(host)) listeners.set(host, new Map());
      listeners.get(host).set(type, fn);
    },
    removeEventListener() { }
  });

  const pending = [], scans = [], timers = [];
  const docListeners = new Map();
  const storageMap = new Map();
  if (seedStorage && typeof seedStorage === 'object') {
    for (const [k, v] of Object.entries(seedStorage)) storageMap.set(k, String(v));
  }
  const lStore = {
    getItem(k) { return storageMap.has(k) ? storageMap.get(k) : null; },
    setItem(k, v) { storageMap.set(k, String(v)); },
    removeItem(k) { storageMap.delete(k); },
    clear() { storageMap.clear(); },
    get(k) { return storageMap.get(k); }
  };

  const sandbox = {
    location: { protocol: 'https:', hostname: '127.0.0.1', pathname: '/c/11111111-1111-1111-1111-111111111111' },
    document: {
      createElement: () => element(),
      getElementById: id => docElements.get(id) || null,
      documentElement: { appendChild() { } },
      addEventListener(type, fn) {
        if (!docListeners.has(type)) docListeners.set(type, new Set());
        docListeners.get(type).add(fn);
      },
      removeEventListener(type, fn) {
        docListeners.get(type)?.delete(fn);
      },
      dispatchEvent(ev) {
        const type = ev?.type || ev;
        for (const fn of (docListeners.get(type) || [])) fn(ev);
      },
      querySelectorAll() { return []; },
      querySelector() { return null; },
      hidden: false
    },
    window: {
      innerWidth: 1200,
      innerHeight: 800,
      __APP_CONFIG__: { csrfToken: 'test' },
      contextMeterAPI: { scan: id => new Promise(resolve => scans.push({ id, resolve })) }
    },
    localStorage: lStore,
    __AGContextMeterCore: core,
    AbortController,
    Date,
    setTimeout: () => 1,
    clearTimeout() { },
    setInterval(callback) { timers.push(callback); return 1; },
    clearInterval() { },
    fetch(url, options) { return new Promise(resolve => pending.push({ url, options, resolve })); }
  };

  let first = true;
  sandbox.document.createElement = () => {
    if (first) {
      first = false;
      return host;
    }
    return element();
  };

  vm.createContext(sandbox);
  vm.runInContext(source, sandbox);

  return {
    sandbox,
    host,
    elements,
    docElements,
    lStore,
    storageMap,
    tick: () => timers[0]?.(),
    flush: () => new Promise(resolve => setImmediate(resolve)),
    finishScan(i = 0) {
      scans[i]?.resolve({ ok: true, data: { session: session(), scannedAt: Date.now(), latest: null } });
    }
  };
}

const groupIds = source => Array.from(source.matchAll(/<section class="ctx-prefs-group" id="([^"]+)"/g)).map(m => m[1]);

test('v0.9.1 模块一 / A: 外观与停靠配置页渲染 3 个分组、每行左文右控且彻底移除径向快捷菜单', () => {
  const ids = groupIds(TPL_SOURCE);
  assert.deepStrictEqual(ids, [
    'ctx-prefs-group-open',
    'ctx-prefs-group-display',
    'ctx-prefs-group-theme'
  ], '配置页在移除径向快捷菜单后应渲染 3 个分组卡片');

  // 每个分组都有克制的小标题
  for (const id of ids) {
    const block = TPL_SOURCE.match(new RegExp(`<section class="ctx-prefs-group" id="${id}"[\\s\\S]*?</section>`))?.[0] || '';
    assert.ok(block, `${id} 分组必须存在`);
    assert.match(block, /class="ctx-prefs-group-title"/, `${id} 必须带分组小标题`);
    assert.match(block, /class="ctx-prefs-row"/, `${id} 必须使用设置行排版`);
  }

  // 左文右控：每个设置行都同时具备主文案区与控件区
  const prefsRegion = TPL_SOURCE.slice(
    TPL_SOURCE.indexOf('<section class="ctx-prefs-group" id="ctx-prefs-group-open"'),
    TPL_SOURCE.indexOf('<div id="dock-fallback-note"')
  );
  const rowStarts = Array.from(prefsRegion.matchAll(/<div class="ctx-prefs-row[^"]*" id="([^"]+)">/g));
  assert.ok(rowStarts.length >= 7, `设置行数量必须覆盖全部选项，实际 ${rowStarts.length}`);
  for (let i = 0; i < rowStarts.length; i++) {
    const startIdx = rowStarts[i].index;
    const endIdx = i + 1 < rowStarts.length ? rowStarts[i + 1].index : prefsRegion.length;
    const chunk = prefsRegion.slice(startIdx, endIdx);
    const rowId = rowStarts[i][1];
    assert.match(chunk, /class="ctx-prefs-row-(main|title)/, `${rowId} 行必须包含左侧文案区`);
    assert.match(chunk, /ctx-prefs-row-ctl|ctx-prefs-action-row|ctx-toggle/, `${rowId} 行必须包含右侧控件区`);
  }

  // 分组 1：4 个互不重复的快捷操作按钮，且彻底删除第二个「在外部浏览器打开」
  const quickRow = TPL_SOURCE.match(/<div class="ctx-prefs-row ctx-prefs-row-stack" id="row-quick-actions">([\s\S]*?)<\/div>\s*<\/section>/)?.[1] || '';
  assert.ok(quickRow, '必须存在当前会话快捷操作条');
  for (const btnId of ['btn-dock-open-right', 'btn-dock-fb-page', 'btn-dock-fb-copy', 'btn-dock-open-browser']) {
    assert.equal((quickRow.match(new RegExp(`id="${btnId}"`, 'g')) || []).length, 1, `${btnId} 必须且仅出现一次`);
  }
  assert.equal(TPL_SOURCE.includes('id="btn-dock-fb-external"'), false, '重复的外部浏览器按钮必须彻底删除');
  assert.equal((TPL_SOURCE.match(/data-i18n="settings\.dock\.openExternalBtn"/g) || []).length, 1, '外部浏览器入口全页只允许一处');

  // 径向快捷菜单与悬浮圆环已安全移除
  for (const removedId of [
    'ctx-prefs-group-radial', 'chk-radial-orb', 'chk-radial-topbar', 'chk-radial-bottombar',
    'chk-hide-radial-orb', 'overflow-show-orb-btn', 'ctx-radial-orb', 'ctx-radial-layer',
    'radial-menu-style-segmented', 'radial-orb-hidden-row'
  ]) {
    assert.equal(TPL_SOURCE.includes(`id="${removedId}"`), false, `已移除的径向/悬浮球元素 #${removedId} 不得残留在模板中`);
  }
  assert.equal(TPL_SOURCE.includes('data-quick-menu='), false, '旧单选按钮彻底移除');
  assert.ok(TPL_SOURCE.includes('id="chk-hide-topbar"'), '旧顶栏隐藏复选框必须保留为兼容桥接节点');

  // 全部布尔项统一为正向滑动开关，禁止出现反向语义
  const switchLabels = ['chk-autohide-topbar-docked', 'chk-show-topbar', 'chk-show-composer-quota', 'chk-show-turn-footer-stats'];
  for (const id of switchLabels) {
    const block = TPL_SOURCE.match(new RegExp(`<label class="ctx-toggle"[^>]*>\\s*<input id="${id}"`, 'g')) || [];
    assert.equal(block.length, 1, `${id} 必须是正向滑动开关`);
  }
  assert.match(STYLES_SOURCE, /\.ctx-toggle-input:checked\+\.ctx-toggle-track/, '滑动开关必须有明确的开启态样式');
  assert.match(STYLES_SOURCE, /\.ctx-prefs-row\s*\{[\s\S]*?display:\s*flex/, '设置行必须为左文右控弹性布局');
});

test('v0.9.3-7 安全移除径向快捷菜单回归：存在旧径向持久化配置时正常启动且零悬浮球挂载', async () => {
  const h = harness({
    ag_quick_menu_style: 'floating',
    ag_radial_orb_enabled: 'true',
    ag_radial_topbar_enabled: 'true',
    ag_radial_bottombar_enabled: 'true',
    ag_radial_orb_hidden: 'false'
  });
  const api = h.sandbox.__AGContextMeter;
  try {
    h.finishScan();
    await h.flush();
    assert.equal(typeof api.getRadialMenuStateForTest, 'undefined', '径向测试入口已随功能一并移除');
    assert.equal(h.elements.get('ctx-radial-orb'), undefined, '冷启动不得实例化悬浮球节点');
    assert.equal(h.elements.get('ctx-radial-layer'), undefined, '冷启动不得实例化径向扇形层');
    // 点击顶栏上下文入口和底栏上下文入口直接打开常规上下文面板，不进入径向分支
    h.elements.get('badge').click();
    assert.equal(h.elements.get('panel').hidden, false, '点击顶栏上下文入口应直接打开上下文面板');
    api.toggle(false);
    h.elements.get('csb-group-context').click();
    assert.equal(h.elements.get('panel').hidden, false, '点击底栏上下文入口应直接打开上下文面板');
  } finally {
    api.dispose();
  }
});

test('v0.9.1 模块一 / E: 新增三语词条零括号零禁用词，且分组小标题三语齐全', () => {
  const bracketRegex = /[（）\(\)]/;
  const banned = /驾驶舱|全景驾驶舱|墙钟活跃|子档未知|子檔未知/;
  const keys = [
    'settings.groups.openMode', 'settings.groups.radial', 'settings.groups.display', 'settings.groups.theme',
    'settings.quickActions.title', 'settings.quickActions.desc',
    'settings.radial.orb.title', 'settings.radial.orb.desc',
    'settings.radial.topbar.title', 'settings.radial.topbar.desc',
    'settings.radial.bottombar.title', 'settings.radial.bottombar.desc',
    'settings.quotaBadgeMode.desc', 'settings.palette.desc',
    'settings.topbarMode.label', 'settings.quotaBadgeMode.label',
    'settings.composerQuota.label', 'settings.turnFooter.label',
    'settings.autoHideTopbarDocked.label', 'settings.autoHideTopbarDocked.desc',
    'settings.dock.openRightBtn', 'settings.dock.openExternalBtn',
    'settings.dock.fbCopyUrl', 'settings.dock.fbPage'
  ];
  for (const key of keys) {
    const line = I18N_SOURCE.match(new RegExp(`'${key.replace(/\./g, '\\.')}':\\s*\\{[^}]*\\}`))?.[0] || '';
    assert.ok(line, `缺少三语词条: ${key}`);
    for (const langTag of ["'zh-CN'", "'zh-TW'", 'en']) {
      assert.ok(line.includes(langTag), `${key} 缺少 ${langTag} 语种`);
    }
    assert.doesNotMatch(line, bracketRegex, `${key} 三语词条严禁含中英文括号`);
    assert.doesNotMatch(line, banned, `${key} 三语词条含禁用旧用语`);
  }
  // 可见按钮文案不得残留旧的重复入口长句，仅允许 aria 无障碍名保留完整表述
  assert.equal(I18N_SOURCE.includes("'settings.dock.openRightBtn': { 'zh-CN': '在右侧打开当前会话'"), false,
    '可见按钮文案必须收口为短标签');
});
