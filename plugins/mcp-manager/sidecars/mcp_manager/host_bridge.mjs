import {
  diagnoseMcpAppTools,
  extractMcpAppMeta,
  MCP_APP_HTML_CAP_BYTES,
  TRAJECTORY_RESULT_CAP_BYTES,
} from './mcp_probe.mjs';

function isPlainObject(v) {
  return Boolean(v) && typeof v === 'object' && !Array.isArray(v);
}

/**
 * Parse tool input schema from Antigravity 2.36.0 ChatToolDefinition.jsonSchemaString
 * (falling back to legacy object inputSchema if provided).
 */
export function parseToolSchema(tool) {
  if (isPlainObject(tool?.inputSchema)) {
    return tool.inputSchema;
  }
  const raw = tool?.jsonSchemaString;
  if (typeof raw === 'string' && raw.trim()) {
    try {
      const parsed = JSON.parse(raw);
      return isPlainObject(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }
  return null;
}

/**
 * Normalize GetMcpServerStatesResponse (Antigravity 2.36.0 proto) into a server map + loading state.
 */
export function normalizeHostServerStates(payload) {
  const states = {};
  const isLoading = Boolean(payload?.isLoading);
  if (!payload || !Array.isArray(payload.states)) {
    return { states, isLoading };
  }

  for (const st of payload.states) {
    const name = st?.spec?.serverName || st?.name;
    if (!name) continue;
    const status = String(st.status || '');
    const toolUiMeta = isPlainObject(st.toolUiMeta) ? st.toolUiMeta : {};
    const seenUiKeys = new Set();

    const tools = [];
    if (Array.isArray(st.tools)) {
      for (const t of st.tools) {
        if (!t || !t.name) continue;
        const inputSchema = parseToolSchema(t);
        const origKey = typeof t.originalName === 'string' && t.originalName ? t.originalName : '';
        let matchedUiMeta = null;
        if (origKey && isPlainObject(toolUiMeta[origKey])) {
          matchedUiMeta = toolUiMeta[origKey];
          seenUiKeys.add(origKey);
        } else if (isPlainObject(toolUiMeta[t.name])) {
          matchedUiMeta = toolUiMeta[t.name];
          seenUiKeys.add(t.name);
        }
        const appMeta = extractMcpAppMeta({ ...t, inputSchema }, matchedUiMeta);
        const annotations = isPlainObject(t.annotations) ? t.annotations : null;
        tools.push({
          ...appMeta,
          name: String(t.name),
          originalName: origKey || String(t.name),
          serverName: typeof t.serverName === 'string' ? t.serverName : name,
          title: typeof t.title === 'string' ? t.title : '',
          description: typeof t.description === 'string' ? t.description : '',
          inputSchema,
          strict: Boolean(t.strict),
          annotations,
          autoApproveReadOnly: Boolean(annotations?.readOnlyHint === true && annotations?.destructiveHint !== true),
        });
      }
    }

    // Surface App-Only tools present in st.toolUiMeta even when hidden from model st.tools
    for (const [uiToolKey, uiMeta] of Object.entries(toolUiMeta)) {
      if (seenUiKeys.has(uiToolKey) || !isPlainObject(uiMeta)) continue;
      const appMeta = extractMcpAppMeta({ name: uiToolKey }, uiMeta);
      tools.push({
        ...appMeta,
        name: uiToolKey,
        originalName: uiToolKey,
        serverName: name,
        title: '',
        description: '',
        inputSchema: null,
        strict: false,
        annotations: null,
        fromToolUiMetaOnly: true,
      });
    }

    const toolErrors = Array.isArray(st.toolErrors)
      ? st.toolErrors.filter((e) => typeof e === 'string' && e.trim()).map((e) => e.trim())
      : [];
    const resources = Array.isArray(st.resources) ? st.resources : [];
    const uiResourceUris = [...new Set([
      ...resources.map((r) => (typeof r?.uri === 'string' ? r.uri : '')).filter((u) => u.startsWith('ui://')),
      ...tools.map((t) => t.resourceUri).filter((u) => typeof u === 'string' && u.startsWith('ui://')),
    ])];

    states[name] = {
      status,
      ready: status === 'MCP_SERVER_STATUS_READY',
      pending: status === 'MCP_SERVER_STATUS_PENDING',
      disabledByAdmin: status === 'MCP_SERVER_STATUS_DISABLED_BY_ADMIN',
      disabled: Boolean(st.spec?.disabled),
      error: typeof st.error === 'string' ? st.error.trim() : '',
      instructions: typeof st.instructions === 'string' ? st.instructions.trim() : '',
      authUrl: typeof st.authUrl === 'string' ? st.authUrl.trim() : '',
      hasAuthToken: Boolean(st.hasAuthToken),
      needsPluginSignIn: Boolean(st.needsPluginSignIn),
      serverInfo: st.serverInfo || null,
      tools,
      toolUiMeta,
      resources,
      uiResourceUris,
      toolErrors,
      hasToolErrors: toolErrors.length > 0,
    };
  }

  return { states, isLoading };
}

export async function callLsRpcDetailed(
  method,
  body = {},
  { timeoutMs = 1500, fetchImpl = globalThis.fetch, env = process.env } = {},
) {
  const addr = env?.ANTIGRAVITY_LS_ADDRESS;
  if (!addr) {
    return { available: false, ok: false, status: 0, data: null, error: 'ANTIGRAVITY_LS_ADDRESS 未配置' };
  }
  try {
    const res = await fetchImpl(`http://${addr}/exa.language_server_pb.LanguageServerService/${method}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-codeium-csrf-token': env?.ANTIGRAVITY_CSRF_TOKEN || '',
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
    const text = await res.text();
    let parsed = null;
    if (text.trim()) {
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = null;
      }
    }
    if (!res.ok) {
      const errMsg = parsed?.message || parsed?.error || text.trim().slice(0, 240) || `HTTP ${res.status}`;
      return { available: true, ok: false, status: res.status, data: parsed, error: errMsg };
    }
    return { available: true, ok: true, status: res.status, data: parsed ?? {}, error: null };
  } catch (err) {
    return {
      available: true,
      ok: false,
      status: 0,
      data: null,
      error: err?.message || String(err),
    };
  }
}

export async function callLsRpc(method, body = {}, opts = {}) {
  const timeoutMs = typeof opts === 'number' ? opts : (opts?.timeoutMs ?? 1500);
  const resolvedOpts = typeof opts === 'number' ? { timeoutMs } : { ...opts, timeoutMs };
  const res = await callLsRpcDetailed(method, body, resolvedOpts);
  return res.ok ? res.data : null;
}

export async function fetchHostMcpStates(opts = {}) {
  const res = await callLsRpcDetailed('GetMcpServerStates', {}, { timeoutMs: 1200, ...opts });
  if (!res.ok) {
    return { connected: false, states: {}, isLoading: false };
  }
  const normalized = normalizeHostServerStates(res.data);
  return {
    connected: true,
    states: normalized.states,
    isLoading: normalized.isLoading,
  };
}

export async function fetchHostMcpExtras(opts = {}) {
  const env = opts?.env || process.env;
  if (!env?.ANTIGRAVITY_LS_ADDRESS) return null;
  const [resRes, promptsRes, authRes] = await Promise.allSettled([
    callLsRpc('ListMcpResources', {}, { timeoutMs: 1000, ...opts }),
    callLsRpc('ListMcpPrompts', {}, { timeoutMs: 1000, ...opts }),
    callLsRpc('ListPluginAuthProviders', {}, { timeoutMs: 1000, ...opts }),
  ]);
  const resPayload = resRes.status === 'fulfilled' ? resRes.value : null;
  const promptPayload = promptsRes.status === 'fulfilled' ? promptsRes.value : null;
  const authPayload = authRes.status === 'fulfilled' ? authRes.value : null;
  return {
    connected: Boolean(resPayload || promptPayload || authPayload),
    resourcesCount: Array.isArray(resPayload?.resources) ? resPayload.resources.length : 0,
    promptsCount: Array.isArray(promptPayload?.prompts) ? promptPayload.prompts.length : 0,
    authProviders: Array.isArray(authPayload?.providers) ? authPayload.providers : [],
  };
}

export async function refreshHostMcpServers(serverName = '', opts = {}) {
  const env = opts?.env || process.env;
  const cleanName = typeof serverName === 'string' ? serverName.trim() : '';
  const body = cleanName ? { serverName: cleanName } : {};
  const res = await callLsRpcDetailed('RefreshMcpServers', body, { timeoutMs: 2500, ...opts });
  return {
    available: Boolean(env?.ANTIGRAVITY_LS_ADDRESS),
    refreshed: res.ok,
    serverName: cleanName || null,
    error: res.ok ? null : res.error,
  };
}

export async function toggleHostMcpServer(serverName, enabled, opts = {}) {
  const env = opts?.env || process.env;
  const cleanName = typeof serverName === 'string' ? serverName.trim() : '';
  if (!cleanName) {
    throw new Error('缺少 serverName');
  }
  const res = await callLsRpcDetailed(
    'ToggleMcpServer',
    { serverName: cleanName, enabled: Boolean(enabled) },
    { timeoutMs: 2500, ...opts },
  );
  return {
    available: Boolean(env?.ANTIGRAVITY_LS_ADDRESS),
    toggled: res.ok,
    serverName: cleanName,
    enabled: Boolean(enabled),
    error: res.ok ? null : res.error,
  };
}

export async function fetchHostMcpAppResource({ serverName, uri }, opts = {}) {
  const cleanServer = typeof serverName === 'string' ? serverName.trim() : '';
  const cleanUri = typeof uri === 'string' ? uri.trim() : '';
  if (!cleanServer) throw new Error('缺少 serverName');
  if (!cleanUri.startsWith('ui://')) throw new Error('resource uri 必须以 ui:// 开头');

  const start = Date.now();
  const res = await callLsRpcDetailed(
    'GetMcpAppResource',
    { serverName: cleanServer, uri: cleanUri },
    { timeoutMs: 4000, ...opts },
  );
  if (!res.ok) {
    return {
      ok: false,
      available: res.available,
      serverName: cleanServer,
      uri: cleanUri,
      latencyMs: Date.now() - start,
      error: res.error || 'GetMcpAppResource 调用失败',
    };
  }

  const html = typeof res.data?.html === 'string' ? res.data.html : '';
  const mimeType = typeof res.data?.mimeType === 'string' ? res.data.mimeType : '';
  let meta = null;
  if (typeof res.data?.metaJson === 'string' && res.data.metaJson.trim()) {
    try {
      meta = JSON.parse(res.data.metaJson);
    } catch {
      meta = null;
    }
  }
  const htmlBytes = Buffer.byteLength(html, 'utf-8');
  const exceedsHtmlCap = htmlBytes > MCP_APP_HTML_CAP_BYTES;
  const emptyHtml = html.trim().length === 0;
  const warnings = diagnoseMcpAppTools([], [{
    uri: cleanUri,
    mimeType,
    _meta: isPlainObject(meta) ? meta : undefined,
  }]);
  if (mimeType && mimeType !== 'text/html;profile=mcp-app') {
    warnings.push({
      code: 'missing_or_bad_ui_resource',
      level: 'warn',
      resource: cleanUri,
      message: `资源 "${cleanUri}" 的 mimeType 为 "${mimeType}"，Antigravity 2.36+ MCP Apps 要求 "text/html;profile=mcp-app"`,
    });
  }
  if (emptyHtml) {
    warnings.push({
      code: 'empty_ui_html',
      level: 'warn',
      resource: cleanUri,
      message: `资源 "${cleanUri}" 返回的 HTML 内容为空`,
    });
  }
  if (exceedsHtmlCap) {
    warnings.push({
      code: 'exceeds_ui_html_cap',
      level: 'warn',
      resource: cleanUri,
      message: `资源 "${cleanUri}" HTML 体积 (${(htmlBytes / (1024 * 1024)).toFixed(2)} MiB) 超过 Antigravity 2.36+ 10 MiB 上限`,
    });
  }

  const agyUiMeta = isPlainObject(meta?.['com.google.antigravity/ui']) ? meta['com.google.antigravity/ui'] : null;
  const scrollable = typeof agyUiMeta?.scrollable === 'boolean' ? agyUiMeta.scrollable : true;

  return {
    ok: true,
    serverName: cleanServer,
    uri: cleanUri,
    mimeType,
    htmlBytes,
    exceedsHtmlCap,
    emptyHtml,
    scrollable,
    inlineMaxHeightPx: scrollable ? 800 : 10000,
    meta,
    warnings,
    latencyMs: Date.now() - start,
  };
}

export async function launchHostMcpApp({ serverName, toolName, args = {}, cascadeId = '' }, opts = {}) {
  const cleanServer = typeof serverName === 'string' ? serverName.trim() : '';
  const cleanTool = typeof toolName === 'string' ? toolName.trim() : '';
  if (!cleanServer) throw new Error('缺少 serverName');
  if (!cleanTool) throw new Error('缺少 toolName');
  const safeArgs = isPlainObject(args) ? args : {};

  const start = Date.now();
  const body = {
    serverName: cleanServer,
    toolName: cleanTool,
    argumentsJson: JSON.stringify(safeArgs),
    ...(typeof cascadeId === 'string' && cascadeId.trim() ? { cascadeId: cascadeId.trim() } : {}),
  };
  const res = await callLsRpcDetailed('LaunchMcpApp', body, { timeoutMs: 8000, ...opts });
  if (!res.ok) {
    return {
      ok: false,
      available: res.available,
      transport: 'host-ls',
      latencyMs: Date.now() - start,
      error: res.error || 'LaunchMcpApp 调用失败',
    };
  }

  const rawJson = typeof res.data?.callToolResultJson === 'string' ? res.data.callToolResultJson : '{}';
  let parsed = {};
  try {
    parsed = rawJson.trim() ? JSON.parse(rawJson) : {};
  } catch {
    parsed = { content: [{ type: 'text', text: rawJson }] };
  }
  const resultBytes = Buffer.byteLength(rawJson, 'utf-8');
  return {
    ok: true,
    transport: 'host-ls',
    latencyMs: Date.now() - start,
    isError: Boolean(parsed?.isError),
    content: Array.isArray(parsed?.content) ? parsed.content : [],
    structuredContent: parsed?.structuredContent ?? null,
    resultBytes,
    exceedsTrajectoryCap: resultBytes > TRAJECTORY_RESULT_CAP_BYTES,
  };
}
