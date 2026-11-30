'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');

const core = require('./meter-core');
const collector = require('./meter-collector');
const localApi = require('./local-api');
const cli = require('./cli');
const launcher = require('./meter-cli-launcher');
const unlock = require('./meter-context-unlock');
const proxy = require('./meter-proxy');
const { createUiHandlers } = require('./sidecars/live-loader/ui-server');

function makeMiniDomNode(tagName = 'div', attrs = {}, textContent = '') {
  const attrMap = new Map(Object.entries(attrs || {}));
  const listeners = new Map();
  let _innerHTML = '';
  const node = {
    tagName: String(tagName || 'div').toUpperCase(),
    id: attrs.id || '',
    className: attrs.class || attrs.className || '',
    textContent,
    hidden: false,
    tabIndex: 0,
    scrollTop: 0,
    parentElement: null,
    children: [],
    isConnected: true,
    get innerHTML() { return _innerHTML; },
    set innerHTML(val) {
      _innerHTML = String(val || '');
      node.children = [];
      const idMatches = [..._innerHTML.matchAll(/<([a-zA-Z0-9_-]+)[^>]*\bid="([^"]+)"/g)];
      for (const m of idMatches) {
        const child = makeMiniDomNode(m[1], { id: m[2] });
        child.parentElement = node;
        node.children.push(child);
      }
    },
    style: {
      display: '',
      setProperty(k, v) { if (k === 'display') this.display = v; },
      removeProperty(k) { if (k === 'display') this.display = ''; },
      getPropertyValue(k) { return k === 'display' ? this.display : ''; }
    },
    classList: {
      contains(c) { return String(node.className || '').split(/\s+/).includes(c); },
      add(...cs) {
        const set = new Set(String(node.className || '').split(/\s+/).filter(Boolean));
        cs.forEach(c => set.add(c));
        node.className = Array.from(set).join(' ');
      },
      remove(...cs) {
        const set = new Set(String(node.className || '').split(/\s+/).filter(Boolean));
        cs.forEach(c => set.delete(c));
        node.className = Array.from(set).join(' ');
      }
    },
    get firstElementChild() { return node.children[0] || null; },
    get nextElementSibling() {
      if (!node.parentElement) return null;
      const idx = node.parentElement.children.indexOf(node);
      return idx >= 0 ? (node.parentElement.children[idx + 1] || null) : null;
    },
    getAttribute(k) {
      if (k === 'id') return node.id || null;
      if (k === 'class') return node.className || null;
      return attrMap.has(k) ? attrMap.get(k) : null;
    },
    setAttribute(k, v) {
      const s = String(v);
      if (k === 'id') node.id = s;
      else if (k === 'class') node.className = s;
      else attrMap.set(k, s);
    },
    hasAttribute(k) {
      if (k === 'id') return Boolean(node.id);
      if (k === 'class') return Boolean(node.className);
      return attrMap.has(k);
    },
    removeAttribute(k) {
      if (k === 'id') node.id = '';
      else if (k === 'class') node.className = '';
      else attrMap.delete(k);
    },
    appendChild(child) {
      if (child.parentElement) {
        const i = child.parentElement.children.indexOf(child);
        if (i >= 0) child.parentElement.children.splice(i, 1);
      }
      child.parentElement = node;
      node.children.push(child);
      return child;
    },
    after(sibling) {
      if (!node.parentElement) return;
      if (sibling.parentElement) {
        const old = sibling.parentElement.children.indexOf(sibling);
        if (old >= 0) sibling.parentElement.children.splice(old, 1);
      }
      const idx = node.parentElement.children.indexOf(node);
      sibling.parentElement = node.parentElement;
      node.parentElement.children.splice(idx + 1, 0, sibling);
    },
    remove() {
      if (!node.parentElement) return;
      const idx = node.parentElement.children.indexOf(node);
      if (idx >= 0) node.parentElement.children.splice(idx, 1);
      node.parentElement = null;
    },
    contains(other) {
      let cur = other;
      while (cur) {
        if (cur === node) return true;
        cur = cur.parentElement;
      }
      return false;
    },
    matches(sel) {
      return matchesSimpleSelector(node, sel);
    },
    closest(sel) {
      let cur = node;
      while (cur) {
        if (matchesSimpleSelector(cur, sel)) return cur;
        cur = cur.parentElement;
      }
      return null;
    },
    querySelectorAll(sel) {
      const out = [];
      const walk = (n) => {
        for (const ch of n.children || []) {
          if (matchesSimpleSelector(ch, sel)) out.push(ch);
          walk(ch);
        }
      };
      walk(node);
      return out;
    },
    querySelector(sel) {
      return node.querySelectorAll(sel)[0] || null;
    },
    addEventListener(ev, fn) {
      if (!listeners.has(ev)) listeners.set(ev, []);
      listeners.get(ev).push(fn);
    },
    click() {
      for (const fn of listeners.get('click') || []) {
        fn({ target: node, stopPropagation() {}, preventDefault() {} });
      }
    },
    cloneNode() {
      return makeMiniDomNode(node.tagName, Object.fromEntries(attrMap), node.textContent);
    },
    getBoundingClientRect() {
      return { width: 120, height: 28, top: 10, left: 10, right: 130, bottom: 38 };
    }
  };
  return node;
}

function matchesSingleAtom(node, atom) {
  const s = atom.trim();
  if (!s) return false;
  let rest = s;
  const tagMatch = rest.match(/^([a-zA-Z0-9_-]+)/);
  if (tagMatch) {
    if (node.tagName !== tagMatch[1].toUpperCase()) return false;
    rest = rest.slice(tagMatch[0].length);
  }
  while (rest.length > 0) {
    if (rest.startsWith('#')) {
      const m = rest.match(/^#([A-Za-z0-9_-]+)/);
      if (!m || node.id !== m[1]) return false;
      rest = rest.slice(m[0].length);
    } else if (rest.startsWith('.')) {
      const m = rest.match(/^\.([^\s.#\[]+)/);
      if (!m || !node.classList.contains(m[1])) return false;
      rest = rest.slice(m[0].length);
    } else if (rest.startsWith('[')) {
      const close = rest.indexOf(']');
      if (close < 0) return false;
      const inside = rest.slice(1, close).trim();
      rest = rest.slice(close + 1);
      const mEq = inside.match(/^([^\s^$*=]+)\s*(\^=|\*=|=)\s*"([^"]*)"(?:\s+i)?$/);
      if (mEq) {
        const [, attr, op, expected] = mEq;
        const actual = node.getAttribute(attr);
        if (actual == null) return false;
        const ci = /\s+i$/.test(inside);
        const a = ci ? actual.toLowerCase() : actual;
        const e = ci ? expected.toLowerCase() : expected;
        if (op === '=' && a !== e) return false;
        if (op === '^=' && !a.startsWith(e)) return false;
        if (op === '*=' && !a.includes(e)) return false;
      } else if (!node.hasAttribute(inside)) {
        return false;
      }
    } else {
      return false;
    }
  }
  return true;
}

function matchesSimpleSelector(node, selectorList) {
  return String(selectorList || '').split(',').some((sel) => {
    const parts = sel.trim().match(/(?:[^\s\[]+|\[[^\]]*\])+/g) || [];
    if (!parts.length) return false;
    if (!matchesSingleAtom(node, parts[parts.length - 1])) return false;
    if (parts.length === 1) return true;
    let cur = node.parentElement;
    for (let i = parts.length - 2; i >= 0; i--) {
      while (cur && !matchesSingleAtom(cur, parts[i])) cur = cur.parentElement;
      if (!cur) return false;
      cur = cur.parentElement;
    }
    return true;
  });
}

test('2.36.0 CDP: resolveDevToolsActivePortPath respects AGY_BROWSER_ACTIVE_PORT_FILE & CheckDevToolsActivePort degrades gracefully', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-v236-cdp-'));
  try {
    const envPortFile = path.join(tmpDir, 'CustomActivePort');
    fs.writeFileSync(envPortFile, '59421\n/devtools/browser/test\n', 'utf8');

    const resolved = localApi.resolveDevToolsActivePortPath({
      env: { AGY_BROWSER_ACTIVE_PORT_FILE: envPortFile }
    });
    assert.equal(resolved.path, envPortFile);
    assert.equal(resolved.source, 'env:AGY_BROWSER_ACTIVE_PORT_FILE');

    const inspected = localApi.inspectDevToolsActivePort({
      env: { AGY_BROWSER_ACTIVE_PORT_FILE: envPortFile }
    });
    assert.equal(inspected.exists, true);
    assert.equal(inspected.valid, true);
    assert.equal(inspected.port, 59421);
    assert.equal(inspected.source, 'env:AGY_BROWSER_ACTIVE_PORT_FILE');

    assert.equal(cli.getDevToolsPort({ env: { AGY_BROWSER_ACTIVE_PORT_FILE: envPortFile } }), 59421);

    // Explicit portFile wins over env
    const explicitFile = path.join(tmpDir, 'ExplicitPort');
    fs.writeFileSync(explicitFile, '61111\n', 'utf8');
    const explicitRes = localApi.resolveDevToolsActivePortPath({
      portFile: explicitFile,
      env: { AGY_BROWSER_ACTIVE_PORT_FILE: envPortFile }
    });
    assert.equal(explicitRes.path, explicitFile);
    assert.equal(explicitRes.source, 'explicit');

    // CheckDevToolsActivePort LS RPC helper (proto: { cascadeId? } -> { exists: bool }, proto3 omits false as {})
    const seenPayloads = [];
    const existsRpc = await localApi.checkDevToolsActivePortViaLs({
      call: async (method, payload) => {
        assert.equal(method, 'CheckDevToolsActivePort');
        seenPayloads.push(payload);
        return { exists: true };
      }
    }, { cascadeId: 'cid-236-active' });
    assert.equal(existsRpc.ok, true);
    assert.equal(existsRpc.supported, true);
    assert.equal(existsRpc.exists, true);
    assert.deepEqual(seenPayloads[0], { cascadeId: 'cid-236-active' });

    const absentRpc = await localApi.checkDevToolsActivePortViaLs({
      call: async (method, payload) => {
        assert.equal(method, 'CheckDevToolsActivePort');
        seenPayloads.push(payload);
        return {};
      }
    });
    assert.equal(absentRpc.ok, true);
    assert.equal(absentRpc.supported, true);
    assert.equal(absentRpc.exists, false);
    assert.deepEqual(seenPayloads[1], {});

    const legacyRpc = await localApi.checkDevToolsActivePortViaLs({
      call: async () => { throw new Error('HTTP 404: unimplemented'); }
    });
    assert.equal(legacyRpc.ok, false);
    assert.equal(legacyRpc.supported, false);
    assert.equal(legacyRpc.exists, false);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('2.36.0 macOS CLI: resolveCliExecutable & detectCliBinary discover Gemini.app/Contents/Helpers/agy', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-v236-cli-'));
  try {
    const geminiApp = path.join(tmpDir, 'Gemini.app');
    const agyBin = path.join(geminiApp, 'Contents', 'Helpers', 'agy');
    fs.mkdirSync(path.dirname(agyBin), { recursive: true });
    fs.writeFileSync(agyBin, '#!/bin/sh\necho 1.5.5\n', 'utf8');

    const res = launcher.resolveCliExecutable(null, {
      platform: 'darwin',
      macAppRoots: [geminiApp],
      homeDir: tmpDir,
      env: { PATH: '' }
    });
    assert.equal(res.ok, true);
    assert.equal(res.cliPath, agyBin);
    assert.equal(res.exePath, agyBin);
    assert.equal(res.source, 'mac_helpers_bin');

    const detected = unlock.detectCliBinary(null, {
      platform: 'darwin',
      macAppRoots: [geminiApp],
      homeDir: tmpDir,
      env: { PATH: '' }
    });
    assert.equal(detected, agyBin);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('2.36.0 Models, Quota & Checkpointer: Orchestrator (Carbon), GPT-OSS, numeric thinkingLevel, checkpointer variants, AI credits & unified Gemini group', () => {
  // 1. Bare gemini-pro-orchestrator maps to Carbon (M667), while -argon / -g1-pro stay Argon and -neon stays Neon
  assert.equal(core.getModelPoolKey('gemini-pro-orchestrator'), 'gemini-4-carbon');
  assert.equal(core.normalizeModelId('gemini-pro-orchestrator'), 'gemini-4-carbon');
  assert.equal(core.getModelPoolKey('gemini-pro-orchestrator-argon'), 'gemini-4-argon');
  assert.equal(core.getModelPoolKey('gemini-pro-orchestrator-g1-pro'), 'gemini-4-argon');
  assert.equal(core.getModelPoolKey('gemini-pro-orchestrator-neon'), 'gemini-4-neon');
  assert.equal(core.normalizeModelId('gemini-pro-orchestrator-xenon'), null);

  // 2. Missing 2.36.0 enums & IDs resolve cleanly
  assert.equal(core.getModelPoolKey('MODEL_OPENAI_GPT_OSS_120B_MEDIUM'), 'gpt-oss-120b');
  assert.equal(core.getModelPoolKey('gpt-oss-120b-medium'), 'gpt-oss-120b');
  assert.equal(core.getModelPoolKey('MODEL_PLACEHOLDER_M21'), 'gemini-3.8-flash');
  assert.equal(core.getModelPoolKey('MODEL_GOOGLE_GEMINI_2_5_FLASH'), 'gemini-3.8-flash');

  // 3. resolveModelQuota honors exact matched config poolKey (2.36.0 gemini-pro-orchestrator -> Carbon M667)
  const v236Configs = [
    { label: 'Orchestrator (Carbon)', modelId: 'gemini-pro-orchestrator', modelOrAlias: { model: 'MODEL_PLACEHOLDER_M667' }, quotaInfo: { remainingFraction: 0.88, resetTime: '2026-12-03T07:00:00Z' } },
    { label: 'Orchestrator (Argon)', modelId: 'gemini-pro-orchestrator-argon', modelOrAlias: { model: 'MODEL_PLACEHOLDER_M681' }, quotaInfo: { remainingFraction: 0.88, resetTime: '2026-12-03T07:00:00Z' } },
    { label: 'Gemini 4 Neon (High)', modelId: 'gemini-4-neon-high', modelOrAlias: { model: 'MODEL_PLACEHOLDER_M532' }, quotaInfo: { remainingFraction: 0.88, resetTime: '2026-12-03T07:00:00Z' } },
    { label: 'GPT-OSS 120B (Medium)', modelId: 'gpt-oss-120b-medium', modelOrAlias: { model: 'MODEL_OPENAI_GPT_OSS_120B_MEDIUM' }, tagTitle: 'Notice', quotaInfo: { remainingFraction: 1, resetTime: '2026-12-03T07:00:00Z' } }
  ];
  const qOrch = core.resolveModelQuota('gemini-pro-orchestrator', v236Configs);
  assert.equal(qOrch.poolKey, 'gemini-4-carbon');
  assert.equal(qOrch.label, 'Orchestrator (Carbon)');

  // 4. Unified 2.36.0 Gemini Models group works even if description omits explicit model list
  const unifiedSummaryNoDesc = {
    response: {
      groups: [
        {
          displayName: 'Gemini Models',
          description: '',
          buckets: [
            { bucketId: 'gemini-weekly', window: 'weekly', remainingFraction: 0.88, resetTime: '2026-12-03T07:00:00Z' },
            { bucketId: 'gemini-5h', window: '5h', remainingFraction: 0.94, resetTime: '2026-11-30T08:00:00Z' }
          ]
        },
        {
          displayName: 'Claude and GPT models',
          description: '',
          buckets: [
            { bucketId: '3p-weekly', window: 'weekly', remainingFraction: 1 }
          ]
        }
      ]
    }
  };
  const snap = core.buildModelQuotaSnapshot({
    cascadeModelConfigs: v236Configs,
    quotaSummaryRes: unifiedSummaryNoDesc,
    nowMs: Date.parse('2026-11-30T03:00:00Z')
  });
  assert.equal(snap.pools.length, 2, '2.36.0 统一 Gemini Models 组应将 Carbon/Argon/Neon 合并至同一 Gemini 池');
  const gemPool = snap.pools.find(p => p.poolKey === 'shared_gemini_main');
  assert.ok(gemPool);
  assert.equal(gemPool.models.length, 3);

  // 5. parseAvailableModelsResponse parses numeric thinkingLevel (1=LOW, 2=MEDIUM, 3=HIGH, 100=XHIGH), contextWindowOptions & CASCADE_USE_EXPERIMENT_CHECKPOINTER variants
  assert.equal(collector.normalizeThinkingLevelValue(1), 'LOW');
  assert.equal(collector.normalizeThinkingLevelValue(2), 'MEDIUM');
  assert.equal(collector.normalizeThinkingLevelValue(3), 'HIGH');
  assert.equal(collector.normalizeThinkingLevelValue(100), 'XHIGH');

  const availCaps = collector.parseAvailableModelsResponse({
    response: {
      models: {
        'claude-opus-5-5-high': {
          displayName: 'Claude Opus 5.5 (High)',
          model: 'MODEL_PLACEHOLDER_M402',
          maxTokens: 1000000,
          maxOutputTokens: 128000,
          thinkingLevel: 3,
          supportsAdaptiveThinking: true,
          contextWindowOptions: [
            { name: '200K', description: 'Standard context' },
            { name: '1M', description: 'Extended context', expensive: true }
          ],
          modelExperiments: {
            experiments: {
              CASCADE_USE_EXPERIMENT_CHECKPOINTER: {
                stringValue: JSON.stringify({ max_token_limit: '256000', max_output_tokens: '32768', session_summary_prompt_override: 'SECRET_PROMPT_DO_NOT_STORE' })
              },
              'CASCADE_USE_EXPERIMENT_CHECKPOINTER/claude-1m_840k': {
                stringValue: JSON.stringify({ max_token_limit: '840000', max_output_tokens: '32768', token_threshold: '50000' })
              }
            }
          }
        },
        'gemini-4-neon-xhigh': {
          displayName: 'Gemini 4 Neon (XHigh)',
          model: 'MODEL_PLACEHOLDER_M535',
          maxTokens: 1000000,
          maxOutputTokens: 65536,
          thinkingLevel: 100,
          modelExperiments: {
            experiments: {
              CASCADE_USE_EXPERIMENT_CHECKPOINTER: {
                stringValue: JSON.stringify({ max_token_limit: '512000', max_output_tokens: '65536' })
              }
            }
          }
        }
      }
    }
  });
  const claudeCap = availCaps['claude-opus-5-5-high'];
  assert.ok(claudeCap);
  assert.equal(claudeCap.thinkingLevel, 'HIGH');
  assert.equal(claudeCap.supportsAdaptiveThinking, true);
  assert.equal(claudeCap.experimentCheckpointerMaxTokens, 256000);
  assert.deepEqual(claudeCap.experimentCheckpointerVariants, [
    { variant: 'claude-1m_840k', maxTokenLimit: 840000, maxOutputTokens: 32768, tokenThreshold: 50000 }
  ]);
  assert.equal(claudeCap.contextWindowOptions?.length, 2);
  assert.equal(JSON.stringify(claudeCap).includes('SECRET_PROMPT_DO_NOT_STORE'), false);

  const neonXhighCap = availCaps['gemini-4-neon-xhigh'];
  assert.ok(neonXhighCap);
  assert.equal(neonXhighCap.thinkingLevel, 'XHIGH');
  assert.equal(neonXhighCap.experimentCheckpointerMaxTokens, 512000);

  const rendererBundle = fs.readFileSync(path.join(__dirname, 'meter-renderer.js'), 'utf8');
  assert.match(rendererBundle, /100:\s*'XHIGH'/);

  // 6. parseUserPlanStatus extracts 2.36.0 userTier.availableCredits & clientExperienceTag
  const plan = core.parseUserPlanStatus({
    userStatus: {
      userTier: {
        id: 'g1-ultra-tier',
        name: 'Google AI Ultra',
        availableCredits: [{ creditType: 'GOOGLE_ONE_AI', minimumCreditAmountForUsage: '50' }],
        clientExperienceTag: 'antigravity-2.36'
      },
      planStatus: { planInfo: { teamsTier: 'TEAMS_TIER_PRO', planName: 'Pro' } }
    }
  });
  assert.equal(plan.tierKey, 'ultra');
  assert.equal(plan.tierName, 'Google AI Ultra 20x');
  assert.deepEqual(plan.availableCredits, [
    { creditType: 'GOOGLE_ONE_AI', creditAmount: null, minimumCreditAmountForUsage: 50 }
  ]);
  assert.equal(plan.clientExperienceTag, 'antigravity-2.36');
});

test('2.36.0 Native Settings: conditional missing Browser, full-screen drawer mode, standalone window & non-settings dialog rejection', () => {
  const hostSettingsSrc = fs.readFileSync(path.join(__dirname, 'src', 'renderer', 'host-settings.js'), 'utf8');

  const runScenario = (buildDom) => {
    const head = makeMiniDomNode('head');
    const body = makeMiniDomNode('body');
    const doc = {
      head,
      body,
      documentElement: body,
      createElement: (tag) => makeMiniDomNode(tag),
      getElementById: (id) => head.querySelector(`#${id}`) || body.querySelector(`#${id}`),
      querySelector: (sel) => body.querySelector(sel),
      querySelectorAll: (sel) => body.querySelectorAll(sel)
    };
    const sandbox = {
      document: doc,
      window: { getComputedStyle: () => ({ backgroundColor: 'rgba(0, 0, 0, 0)', color: '#fff' }) },
      console,
      setTimeout,
      clearTimeout,
      Promise,
      Symbol,
      WeakSet,
      buildNativeSettingsPageCss: () => '',
      buildNativeSettingsPageHtml: () => '<section id="ag-ns-root"></section>',
      initContextSettingsUI: () => {},
      renderContextSettingsUI: () => {}
    };
    vm.runInNewContext(`${hostSettingsSrc}\nthis.createHostSettingsController = createHostSettingsController;`, sandbox);
    const refs = buildDom(body);
    const ctrl = sandbox.createHostSettingsController({});
    return { ctrl, doc, body, ...refs };
  };

  // Scenario 1: Conditional missing Browser (2.36.0 showBrowserSettingsScreen === false)
  {
    const { ctrl, navGroup, modelsBtn } = runScenario((body) => {
      const modal = makeMiniDomNode('div', { class: 'settings-modal-container', role: 'dialog', 'aria-label': 'Settings' });
      const split = makeMiniDomNode('div', { class: 'relative flex w-full h-full' });
      const sidebar = makeMiniDomNode('div', { 'data-testid': 'settings-sidebar' });
      const listRoot = makeMiniDomNode('div');
      const navGroup = makeMiniDomNode('div');
      const genBtn = makeMiniDomNode('button', { 'data-testid': 'settings-nav-item-General' }, 'General');
      const modelsBtn = makeMiniDomNode('button', { 'data-testid': 'settings-nav-item-Models' }, 'Models');
      const devBtn = makeMiniDomNode('button', { 'data-testid': 'settings-nav-item-Developer' }, 'Developer');
      navGroup.appendChild(genBtn);
      navGroup.appendChild(modelsBtn);
      navGroup.appendChild(devBtn);
      listRoot.appendChild(navGroup);
      sidebar.appendChild(listRoot);
      const rightPane = makeMiniDomNode('div', { class: 'flex-1 overflow-y-auto' });
      rightPane.appendChild(makeMiniDomNode('div', {}, 'General content'));
      split.appendChild(sidebar);
      split.appendChild(rightPane);
      modal.appendChild(split);
      body.appendChild(modal);
      return { navGroup, modelsBtn };
    });
    assert.equal(ctrl.syncModalMount(), true);
    const navIdx = navGroup.children.findIndex(c => c.id === 'ag-cm-host-settings-nav');
    const modelsIdx = navGroup.children.indexOf(modelsBtn);
    assert.equal(navIdx, modelsIdx + 1, '缺失 Browser 时应紧贴 Models 锚点挂载');
    ctrl.dispose();
  }

  // Scenario 2: Full-screen Settings slide-out drawer (modalFullScreen === true)
  {
    const { ctrl, mainContentArea } = runScenario((body) => {
      const modal = makeMiniDomNode('div', { class: 'settings-modal-container', role: 'dialog', 'aria-label': 'Settings' });
      const settingsRoot = makeMiniDomNode('div', { class: 'relative w-full h-full flex flex-col overflow-hidden' });
      const breadcrumbBar = makeMiniDomNode('div', { class: 'h-12 w-full bg-background flex items-center px-16 shrink-0 z-20' });
      const menuBtn = makeMiniDomNode('button', { 'aria-label': 'Open settings menu' });
      const backdrop = makeMiniDomNode('div', { class: 'absolute inset-0 bg-black/45 z-40' });
      const drawer = makeMiniDomNode('div', { class: 'surface-opaque absolute left-0 top-0 bottom-0 w-[240px] bg-sidebar z-50 flex flex-col' });
      const drawerCloseRow = makeMiniDomNode('div', { class: 'flex justify-end items-center px-4 py-2' });
      drawerCloseRow.appendChild(makeMiniDomNode('button', { 'aria-label': 'Close' }, '×'));
      const drawerBody = makeMiniDomNode('div', { class: 'flex-1 overflow-hidden min-h-0' });
      const sidebar = makeMiniDomNode('div', { 'data-testid': 'settings-sidebar' });
      const listRoot = makeMiniDomNode('div');
      const navGroup = makeMiniDomNode('div');
      navGroup.appendChild(makeMiniDomNode('button', { 'data-testid': 'settings-nav-item-General' }, 'General'));
      navGroup.appendChild(makeMiniDomNode('button', { 'data-testid': 'settings-nav-item-App' }, 'Application'));
      listRoot.appendChild(navGroup);
      sidebar.appendChild(listRoot);
      drawerBody.appendChild(sidebar);
      drawer.appendChild(drawerCloseRow);
      drawer.appendChild(drawerBody);

      const mainContentArea = makeMiniDomNode('div', { class: 'flex-1 min-h-0 w-full relative' });
      mainContentArea.appendChild(makeMiniDomNode('div', { class: 'overflow-auto' }, 'Settings body'));

      settingsRoot.appendChild(breadcrumbBar);
      settingsRoot.appendChild(menuBtn);
      settingsRoot.appendChild(backdrop);
      settingsRoot.appendChild(drawer);
      settingsRoot.appendChild(mainContentArea);
      modal.appendChild(settingsRoot);
      body.appendChild(modal);
      return { mainContentArea };
    });
    assert.equal(ctrl.syncModalMount(), true);
    assert.equal(ctrl.activateHostPage(), true);
    assert.ok(mainContentArea.querySelector('#ag-cm-host-settings-page'), '全屏抽屉模式下页面必须挂载至真正的主内容区而非抽屉头部');
    ctrl.dispose();
  }

  // Scenario 3: Standalone Settings Window (no .settings-modal-container / [role="dialog"], nested thc wrapper)
  {
    const { ctrl, rightPane } = runScenario((body) => {
      const settingsRoot = makeMiniDomNode('div', { class: 'relative w-full h-full flex flex-col overflow-hidden' });
      const bodyWrap = makeMiniDomNode('div', { class: 'flex-1 min-h-0 w-full relative' });
      const thcSplit = makeMiniDomNode('div', { class: 'flex w-full h-full' });
      const firstPane = makeMiniDomNode('div', { class: 'shrink-0' });
      const sidebar = makeMiniDomNode('div', { 'data-testid': 'settings-sidebar' });
      const listRoot = makeMiniDomNode('div');
      const navGroup = makeMiniDomNode('div');
      navGroup.appendChild(makeMiniDomNode('button', { 'data-testid': 'settings-nav-item-General' }, 'General'));
      navGroup.appendChild(makeMiniDomNode('button', { 'data-testid': 'settings-nav-item-Projects' }, 'Projects'));
      listRoot.appendChild(navGroup);
      sidebar.appendChild(listRoot);
      firstPane.appendChild(sidebar);
      const rightPane = makeMiniDomNode('div', { class: 'relative w-full h-full min-h-0 flex-grow flex flex-col' });
      rightPane.appendChild(makeMiniDomNode('div', {}, 'Projects view'));
      thcSplit.appendChild(firstPane);
      thcSplit.appendChild(rightPane);
      bodyWrap.appendChild(thcSplit);
      settingsRoot.appendChild(bodyWrap);
      body.appendChild(settingsRoot);
      return { rightPane };
    });
    assert.equal(ctrl.syncModalMount(), true);
    assert.equal(ctrl.activateHostPage(), true);
    assert.ok(rightPane.querySelector('#ag-cm-host-settings-page'));
    ctrl.dispose();
  }

  // Scenario 4: Non-settings dialog (Conversation Archived) MUST still be rejected
  {
    const { ctrl, dialog } = runScenario((body) => {
      const dialog = makeMiniDomNode('div', { role: 'dialog', 'aria-label': 'Conversation Archived' });
      const header = makeMiniDomNode('div');
      header.appendChild(makeMiniDomNode('span', {}, 'Conversation Archived'));
      header.appendChild(makeMiniDomNode('button', { 'aria-label': 'Close' }, '×'));
      const footer = makeMiniDomNode('div');
      footer.appendChild(makeMiniDomNode('button', {}, 'Undo'));
      dialog.appendChild(header);
      dialog.appendChild(footer);
      body.appendChild(dialog);
      return { dialog };
    });
    assert.equal(ctrl.syncModalMount(), false);
    assert.equal(dialog.querySelector('#ag-cm-host-settings-nav'), null);
    ctrl.dispose();
  }

  // Scenario 5: Collapsed full-screen Settings triggers button[aria-label="Open settings menu"]
  {
    let menuClicked = false;
    const { ctrl } = runScenario((body) => {
      const settingsRoot = makeMiniDomNode('div', { class: 'relative w-full h-full flex flex-col overflow-hidden' });
      const menuBtn = makeMiniDomNode('button', { 'aria-label': 'Open settings menu' });
      menuBtn.addEventListener('click', () => {
        menuClicked = true;
        const drawer = makeMiniDomNode('div', { class: 'surface-opaque absolute left-0 top-0 bottom-0 w-[240px] bg-sidebar z-50 flex flex-col' });
        const drawerBody = makeMiniDomNode('div', { class: 'flex-1 overflow-hidden min-h-0' });
        const sidebar = makeMiniDomNode('div', { 'data-testid': 'settings-sidebar' });
        const listRoot = makeMiniDomNode('div');
        const navGroup = makeMiniDomNode('div');
        navGroup.appendChild(makeMiniDomNode('button', { 'data-testid': 'settings-nav-item-General' }, 'General'));
        listRoot.appendChild(navGroup);
        sidebar.appendChild(listRoot);
        drawerBody.appendChild(sidebar);
        drawer.appendChild(drawerBody);
        settingsRoot.appendChild(drawer);
      });
      const contentArea = makeMiniDomNode('div', { class: 'flex-1 min-h-0 w-full relative' });
      contentArea.appendChild(makeMiniDomNode('div', {}, 'General content'));
      settingsRoot.appendChild(menuBtn);
      settingsRoot.appendChild(contentArea);
      body.appendChild(settingsRoot);
      return {};
    });
    const res = ctrl.openHostSettingsPage({ autoOpenHost: true });
    assert.equal(menuClicked, true, '全屏设置抽屉未展开时应自动点击 Open settings menu');
    assert.equal(res.ok, true);
    assert.equal(res.mode, 'host');
    ctrl.dispose();
  }
});

test('2.36.0 Renderer extractHostSelectedModel parses data-model-label and data-context-window without breaking effort', () => {
  const mainSrc = fs.readFileSync(path.join(__dirname, 'src', 'renderer', 'main.js'), 'utf8');
  const startIdx = mainSrc.indexOf('  function extractHostSelectedModel() {');
  const endIdx = mainSrc.indexOf('\n  function buildInterceptorContext(', startIdx);
  assert.ok(startIdx > 0 && endIdx > startIdx, 'extractHostSelectedModel function bounds must exist');
  const fnSrc = mainSrc.slice(startIdx, endIdx);

  const trigger1 = makeMiniDomNode('button', {
    'data-testid': 'model-selector-trigger',
    'data-model-label': 'Claude Opus 5.5 High · 1M',
    'data-context-window': '1M'
  }, 'Claude Opus 5.5 High · 1M');

  const trigger2 = makeMiniDomNode('button', {
    'data-testid': 'model-selector-trigger',
    'data-model-label': 'Gemini 4 Neon XHigh · 512K',
    'data-context-window': '512K'
  }, 'Gemini 4 Neon XHigh · 512K');

  let activeTrigger = trigger1;
  const sandbox = {
    document: {
      activeElement: null,
      querySelectorAll: (sel) => sel === '[data-testid="model-selector-trigger"]' ? [activeTrigger] : []
    },
    host: null,
    state: {
      cascadeModelConfigs: [
        { modelId: 'claude-opus-5-5-high', modelOrAlias: { model: 'MODEL_PLACEHOLDER_M402' }, label: 'Claude Opus 5.5 (High)' },
        { modelId: 'gemini-4-neon-xhigh', modelOrAlias: { model: 'MODEL_PLACEHOLDER_M535' }, label: 'Gemini 4 Neon (XHigh)' }
      ]
    },
    __AGContextMeterCore: core,
    resolveStableModelId: core.resolveStableModelId,
    resolveStableModelKeyClient: (c) => c?.modelId || c?.modelOrAlias?.model || null,
    groupProductSafe: (c) => core.groupModelProduct(c)
  };
  vm.runInNewContext(`${fnSrc}\nthis.extractHostSelectedModel = extractHostSelectedModel;`, sandbox);

  const res1 = sandbox.extractHostSelectedModel();
  assert.equal(res1.isUnknownModel, false);
  assert.equal(res1.productLabel, 'Claude Opus 5.5');
  assert.equal(res1.effort, 'High');
  assert.equal(res1.effortUnknown, false);
  assert.equal(res1.contextWindow, '1M');

  activeTrigger = trigger2;
  const res2 = sandbox.extractHostSelectedModel();
  assert.equal(res2.isUnknownModel, false);
  assert.equal(res2.productLabel, 'Gemini 4 Neon');
  assert.equal(res2.effort, 'XHigh');
  assert.equal(res2.effortUnknown, false);
  assert.equal(res2.contextWindow, '512K');
});

test('2.36.0 Renderer & Sidecar: data-context-window parsing, sash-drag-handle selector, Sidecar theme-change postMessage sync & LS RPC allowlist', async () => {
  // 1. Built meter-renderer.js includes 2.36.0 selectors & data-context-window handling
  const builtRenderer = fs.readFileSync(path.join(__dirname, 'meter-renderer.js'), 'utf8');
  assert.ok(builtRenderer.includes('sash-drag-handle'));
  assert.ok(builtRenderer.includes('sash-drag-shield'));
  assert.ok(builtRenderer.includes('data-context-window'));
  assert.ok(builtRenderer.includes('data-model-label'));
  assert.ok(builtRenderer.includes('conversation-row-'));

  // 2. Sidecar ui-server allows RetrieveUserQuotaSummary & CheckDevToolsActivePort and exposes cdpPortFileSource
  const calledMethods = [];
  const handlers = createUiHandlers({
    deps: {
      localApi: {
        normalizeLoopbackOrigin: (u) => u,
        resolveDevToolsActivePortPath: () => ({ path: '/tmp/custom-port', source: 'env:AGY_BROWSER_ACTIVE_PORT_FILE' }),
        connect: async () => ({
          origin: 'https://127.0.0.1:51234',
          origins: ['https://127.0.0.1:51234'],
          call: async (method) => {
            calledMethods.push(method);
            return { ok: true, method };
          }
        })
      },
      cli: { queryLiveWindow: async () => ({ running: true, cdpEnabled: false }) },
      collector: {},
      sidecarLive: {},
      asarEngine: {},
      liveHost: { LIVE_CAPABILITIES: { scan: true } }
    }
  });
  const ov = await handlers.buildOverview({ lightweight: true });
  assert.equal(ov.meta.cdpPortFileSource, 'env:AGY_BROWSER_ACTIVE_PORT_FILE');

  const r1 = await handlers.handleLsRpc({ method: 'RetrieveUserQuotaSummary', body: {} });
  const r2 = await handlers.handleLsRpc({ method: 'CheckDevToolsActivePort', body: {} });
  assert.equal(r1.ok, true);
  assert.equal(r2.ok, true);
  assert.deepEqual(calledMethods.slice(-2), ['RetrieveUserQuotaSummary', 'CheckDevToolsActivePort']);

  // 3. Sidecar app.js listens for host theme-change postMessage and updates :root[data-theme] + embedded meter theme
  const appSrc = fs.readFileSync(path.join(__dirname, 'sidecars', 'live-loader', 'app.js'), 'utf8');
  const messageListeners = [];
  const setThemes = [];
  const docEl = { dataset: {}, appendChild() {} };
  const dummyEl = () => ({
    textContent: '',
    innerHTML: '',
    hidden: false,
    className: '',
    classList: { toggle() {}, add() {}, remove() {} },
    setAttribute() {},
    getAttribute() { return ''; },
    addEventListener() {},
    querySelectorAll() { return []; },
    remove() {}
  });
  const mockWin = {
    fetch: async () => ({ ok: true, status: 200, json: async () => ({ ok: true, meta: {}, conversations: [] }) }),
    addEventListener(ev, fn) { if (ev === 'message') messageListeners.push(fn); },
    matchMedia: () => ({ addEventListener() {} }),
    __AGContextMeter: { setTheme: (th) => setThemes.push(th) }
  };
  const sandbox = {
    window: mockWin,
    globalThis: {},
    document: {
      documentElement: docEl,
      head: { appendChild() {} },
      hidden: true,
      getElementById: () => dummyEl(),
      createElement: () => ({ style: {}, remove() {}, setAttribute() {}, addEventListener() {} }),
      querySelector: () => null,
      querySelectorAll: () => []
    },
    location: { search: '' },
    getComputedStyle: () => ({ color: 'rgb(246, 247, 249)' }),
    MutationObserver: class { observe() {} },
    URLSearchParams,
    setInterval: () => 1,
    clearInterval: () => {},
    setTimeout: () => 1,
    clearTimeout: () => {}
  };
  vm.runInNewContext(appSrc, sandbox);
  assert.ok(messageListeners.length > 0, 'sidecars/live-loader/app.js must register a message listener for theme-change');

  for (const fn of messageListeners) {
    fn({ data: { type: 'theme-change', payload: { theme: 'Dark Modern', themeType: 'dark', cssVariables: {} } } });
  }
  assert.equal(docEl.dataset.theme, 'dark');
  assert.equal(setThemes[setThemes.length - 1], 'dark');

  for (const fn of messageListeners) {
    fn({ data: { type: 'theme-change', payload: { theme: 'Light Modern', themeType: 'light', cssVariables: {} } } });
  }
  assert.equal(docEl.dataset.theme, 'light');
  assert.equal(setThemes[setThemes.length - 1], 'light');
});

test('2.36.0 Proxy Isolation: explicit candidates in applyProxyEnvironment are not hijacked by outer AG_METER_NO_TUN_LAUNCH', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-v236-proxy-'));
  const prevNoTun = process.env.AG_METER_NO_TUN_LAUNCH;
  const prevHttps = process.env.HTTPS_PROXY;
  try {
    process.env.AG_METER_NO_TUN_LAUNCH = '1';
    process.env.HTTPS_PROXY = 'http://127.0.0.1:6152';

    const cfgPath = path.join(tmpDir, 'proxy.json');
    fs.writeFileSync(cfgPath, JSON.stringify({
      enabled: true,
      httpProxy: 'http://127.0.0.1:7890',
      allProxy: 'socks5://127.0.0.1:7890'
    }), 'utf8');

    const envOut = {};
    proxy.applyProxyEnvironment(envOut, { candidates: [cfgPath] });
    assert.equal(envOut.HTTPS_PROXY, 'http://127.0.0.1:7890');
    assert.equal(envOut.ALL_PROXY, 'socks5://127.0.0.1:7890');
  } finally {
    if (prevNoTun === undefined) delete process.env.AG_METER_NO_TUN_LAUNCH; else process.env.AG_METER_NO_TUN_LAUNCH = prevNoTun;
    if (prevHttps === undefined) delete process.env.HTTPS_PROXY; else process.env.HTTPS_PROXY = prevHttps;
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
