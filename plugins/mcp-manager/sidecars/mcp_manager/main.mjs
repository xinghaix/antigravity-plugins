import { readFileSync } from 'node:fs';
import { dirname, isAbsolute, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Response, SidecarApp } from 'sidecar_sdk';
import { writeSystemClipboard } from './clipboard.mjs';
import {
  fetchHostMcpAppResource,
  fetchHostMcpExtras,
  fetchHostMcpStates,
  launchHostMcpApp,
  refreshHostMcpServers,
  toggleHostMcpServer,
} from './host_bridge.mjs';
import { callServerTool, probeServer } from './mcp_probe.mjs';
import { createStore } from './mcp_store.mjs';
import { createReconnectWatchdog } from './reconnect_watchdog.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const store = createStore();
const app = new SidecarApp();
const watchdog = createReconnectWatchdog();

const STATIC = {
  '/styles.css': ['styles.css', 'text/css; charset=utf-8'],
  '/app.js': ['app.js', 'application/javascript; charset=utf-8'],
};

function handle(fn) {
  return async (data) => {
    try {
      return await fn(data || {});
    } catch (err) {
      return new Response(
        JSON.stringify({ ok: false, error: err?.message || String(err) }),
        { status: 400, contentType: 'application/json; charset=utf-8' },
      );
    }
  };
}

function pushWorkspaceEntry(list, raw) {
  if (typeof raw !== 'string' || !raw.trim()) return;
  const val = raw.trim();
  if (val.startsWith('file://')) {
    try { list.push(fileURLToPath(val)); } catch { /* ignore */ }
  } else if (isAbsolute(val)) {
    list.push(val);
  }
}

function detectHostWorkspaces(data) {
  const list = [];
  pushWorkspaceEntry(list, data?.workspace);

  let dataUris = data?.workspaceUris;
  if (typeof dataUris === 'string' && dataUris.trim()) {
    try {
      const parsed = JSON.parse(dataUris);
      dataUris = Array.isArray(parsed) ? parsed : dataUris.split(',');
    } catch {
      dataUris = dataUris.split(',');
    }
  }
  if (Array.isArray(dataUris)) {
    for (const u of dataUris) pushWorkspaceEntry(list, u);
  }

  const uris = app.config?.workspaceUris || app.config?.workspaces || [];
  if (Array.isArray(uris)) {
    for (const u of uris) pushWorkspaceEntry(list, u);
  }
  return [...new Set(list)];
}

async function buildFullState(data) {
  const hostWs = detectHostWorkspaces(data);
  const [hostStatesRes, hostExtra] = await Promise.all([
    fetchHostMcpStates(),
    fetchHostMcpExtras(),
  ]);
  const mergedHostExtra = hostExtra || hostStatesRes.connected
    ? {
        ...(hostExtra || { resourcesCount: 0, promptsCount: 0, authProviders: [] }),
        connected: Boolean(hostStatesRes.connected || hostExtra?.connected),
        isLoading: Boolean(hostStatesRes.isLoading),
      }
    : null;
  return {
    ok: true,
    ...store.getState(hostWs, hostStatesRes.states, { hostExtra: mergedHostExtra }),
    watchdog: watchdog.getSnapshot(),
  };
}

app.page('/', () => readFileSync(join(__dirname, 'index.html'), 'utf-8'));
app.page('/sidebar', () => readFileSync(join(__dirname, 'index.html'), 'utf-8'));

for (const [route, [file, contentType]] of Object.entries(STATIC)) {
  app.api(route, () => new Response(readFileSync(join(__dirname, file), 'utf-8'), { contentType }), 'GET');
}

app.api('/api/state', handle(async (data) => buildFullState(data)), 'GET');

app.api('/api/state/query', handle(async (data) => buildFullState(data)));

app.api('/api/sidebar-setting', handle(() => ({ ok: true, ...store.getSidebarSetting() })), 'GET');
app.api('/api/sidebar-setting', handle((data) => store.setSidebarSetting(data)), 'POST');
app.api('/api/clipboard', handle((data) => writeSystemClipboard(data?.text)), 'POST');
app.api('/api/watchdog', handle(() => ({ ok: true, watchdog: watchdog.getSnapshot() })), 'GET');
app.api('/api/watchdog/config', handle((data) => {
  watchdog.updateConfig(data);
  return { ok: true, watchdog: watchdog.getSnapshot() };
}), 'POST');
app.api('/api/watchdog/reset', handle(async (data) => {
  watchdog.resetServer(data?.serverName || '');
  await watchdog.tick();
  return { ok: true, watchdog: watchdog.getSnapshot() };
}), 'POST');

app.api('/api/host/refresh', handle(async (data) => {
  watchdog.onManualAction(data?.serverName || '');
  const refresh = await refreshHostMcpServers(data?.serverName || '');
  const [hostStatesRes, hostExtra] = await Promise.all([
    fetchHostMcpStates(),
    fetchHostMcpExtras(),
  ]);
  const hostSummary = hostExtra || hostStatesRes.connected
    ? {
        ...(hostExtra || { resourcesCount: 0, promptsCount: 0, authProviders: [] }),
        connected: Boolean(hostStatesRes.connected || hostExtra?.connected),
        isLoading: Boolean(hostStatesRes.isLoading),
      }
    : null;
  return { ok: true, refresh, hostStates: hostStatesRes.states, hostSummary, watchdog: watchdog.getSnapshot() };
}));

app.api('/api/host/toggle', handle(async (data) => {
  const toggle = await toggleHostMcpServer(data?.serverName || data?.name || '', Boolean(data?.enabled));
  if (!toggle.toggled) {
    throw new Error(toggle.error || '宿主 ToggleMcpServer 调用失败');
  }
  return { ok: true, toggle };
}));

app.api('/api/host/mcp-app/resource', handle(async (data) => {
  const resource = await fetchHostMcpAppResource({
    serverName: data?.serverName,
    uri: data?.uri,
  });
  return { ok: true, resource };
}));

app.api('/api/host/mcp-app/launch', handle(async (data) => {
  const call = await launchHostMcpApp({
    serverName: data?.serverName,
    toolName: data?.toolName,
    args: data?.args || {},
    cascadeId: data?.cascadeId || app.config?.conversationId || '',
  });
  return { ok: true, call };
}));

app.api('/api/backups', handle(() => ({ ok: true, backups: store.listBackups() })), 'GET');

app.api('/api/backups/restore', handle((data) => {
  const res = store.restoreBackup(data);
  void refreshHostMcpServers();
  return res;
}));

app.api('/api/workspaces/add', handle((data) => {
  const workspaces = store.addWorkspace(data.path);
  return { ok: true, workspaces };
}));

app.api('/api/workspaces/remove', handle((data) => {
  const workspaces = store.removeWorkspace(data.path);
  return { ok: true, workspaces };
}));

app.api('/api/server/save', handle((data) => {
  const res = store.saveServer(data);
  watchdog.onManualAction(data?.name || '');
  void refreshHostMcpServers();
  return res;
}));

app.api('/api/server/toggle', handle(async (data) => {
  watchdog.onManualAction(data?.namespacedName || data?.serverName || data?.name || '');
  if (data?.scope === 'plugin') {
    const targetName = data?.namespacedName || data?.serverName || data?.name || '';
    const toggle = await toggleHostMcpServer(targetName, !data?.disabled);
    if (!toggle.toggled) {
      throw new Error(toggle.error || '宿主 ToggleMcpServer 不可用，无法热切换插件 MCP');
    }
    return { ok: true, name: data?.name || targetName, disabled: Boolean(data?.disabled), hostToggled: true };
  }
  const res = store.toggleServer(data);
  const hostToggle = await toggleHostMcpServer(data?.name || '', !data?.disabled).catch(() => null);
  if (!hostToggle?.toggled) {
    void refreshHostMcpServers(data?.name || '');
  }
  return { ...res, hostToggled: Boolean(hostToggle?.toggled) };
}));

app.api('/api/server/delete', handle((data) => {
  const res = store.deleteServer(data);
  void refreshHostMcpServers();
  return res;
}));

app.api('/api/raw/save', handle((data) => {
  const res = store.saveRawConfig(data);
  void refreshHostMcpServers();
  return res;
}));

app.api('/api/import', handle((data) => {
  const res = store.importSnippet(data);
  void refreshHostMcpServers();
  return res;
}));

app.api('/api/export-plugin', handle((data) => {
  const res = store.exportAsPlugin(data);
  void refreshHostMcpServers();
  return res;
}));

app.api('/api/prompt/save', handle((data) => store.savePrompt(data)));

app.api('/api/prompt/delete', handle((data) => store.deletePrompt(data)));

app.api('/api/probe', handle(async (data) => {
  const result = await probeServer(
    data.config,
    typeof data.timeoutMs === 'number' ? data.timeoutMs : 7000,
    { pluginRoot: data.pluginRoot || '', pluginData: data.pluginData || '' },
  );
  return { ok: true, probe: result };
}));

app.api('/api/probe/call-tool', handle(async (data) => {
  const result = await callServerTool(data.config, {
    toolName: data.toolName,
    args: data.args || {},
    timeoutMs: typeof data.timeoutMs === 'number' ? data.timeoutMs : 8000,
    context: { pluginRoot: data.pluginRoot || '', pluginData: data.pluginData || '' },
  });
  return { ok: true, call: result };
}));

watchdog.start();
app.run();
