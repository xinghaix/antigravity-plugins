#!/usr/bin/env node
import {
  closeSync,
  existsSync,
  mkdirSync,
  openSync,
  readdirSync,
  readFileSync,
  readSync,
  realpathSync,
  renameSync,
  statSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  computePromptHash,
  readPromptsStore,
  resolveConfigRoot,
  resolveHookStateDir,
} from './prompt_store.mjs';

const MAX_TRANSCRIPT_TAIL_BYTES = 512 * 1024;
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const DIRECT_MCP_TOOL_NAMES = new Set([
  'call_mcp_tool',
  'mcp_tool',
  'list_resources',
  'read_resource',
]);

const READ_LIST_TOOL_NAMES = new Set([
  'view_file',
  'read_file',
]);

const PATH_ARG_KEYS = [
  'Path',
  'AbsolutePath',
  'path',
  'file_path',
  'filePath',
  'absolutePath',
];

const MCP_SCHEMA_PATH_RE = /(?:^|[\\/])\.gemini[\\/](?:antigravity|antigravity-cli|antigravity-ide)[\\/]mcp[\\/]([^\\/]+)[\\/](?:[^\\/]+\.json|instructions\.md)$/i;
const ASCII_WORD_CHAR_RE = /[a-z0-9_]/i;

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Word-boundary-aware keyword matching: prevents short ASCII tokens (e.g. "ck", "sql")
 * from falsely matching inside unrelated English words ("check", "sqlite"), while
 * supporting CJK substrings and mixed phrases seamlessly.
 */
export function matchesKeyword(userInput, keyword) {
  const text = typeof userInput === 'string' ? userInput : '';
  const kw = typeof keyword === 'string' ? keyword.trim() : '';
  if (!text || !kw) return false;
  const startsAsciiWord = ASCII_WORD_CHAR_RE.test(kw[0]);
  const endsAsciiWord = ASCII_WORD_CHAR_RE.test(kw[kw.length - 1]);
  if (!startsAsciiWord && !endsAsciiWord) {
    return text.toLowerCase().includes(kw.toLowerCase());
  }
  const prefix = startsAsciiWord ? '(?<![a-zA-Z0-9_])' : '';
  const suffix = endsAsciiWord ? '(?![a-zA-Z0-9_])' : '';
  return new RegExp(`${prefix}${escapeRegex(kw)}${suffix}`, 'i').test(text);
}

/**
 * Zero-IO pre-filter for PostToolUse: immediately skips unrelated read_file/view_file calls
 * (e.g. normal workspace source files) before touching prompts.json or session state files.
 */
export function isPotentialMcpToolCall(toolCall) {
  if (!isPlainObject(toolCall)) return false;
  const toolName = String(toolCall.name || '').trim();
  if (!toolName) return false;
  if (DIRECT_MCP_TOOL_NAMES.has(toolName) || toolName.startsWith('mcp_')) {
    return true;
  }
  if (READ_LIST_TOOL_NAMES.has(toolName)) {
    const args = isPlainObject(toolCall.args) ? toolCall.args : {};
    for (const key of PATH_ARG_KEYS) {
      const candidate = stripWrappingQuotes(args[key]);
      if (candidate && MCP_SCHEMA_PATH_RE.test(candidate)) {
        return true;
      }
    }
  }
  return false;
}

function isPlainObject(v) {
  return Boolean(v) && typeof v === 'object' && !Array.isArray(v);
}

function readJsonObjSafe(filePath) {
  if (!existsSync(filePath)) return null;
  try {
    const raw = readFileSync(filePath, 'utf-8').replace(/^\uFEFF/, '').trim();
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return isPlainObject(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/**
 * Strip matching wrapping single or double quotes (transcript.jsonl stores JSON-encoded arg strings).
 */
export function stripWrappingQuotes(val) {
  if (typeof val !== 'string') return '';
  let s = val.trim();
  while (
    s.length >= 2
    && ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'")))
  ) {
    s = s.slice(1, -1).trim();
  }
  return s;
}

function normalizeNameSet(configuredNames) {
  if (configuredNames instanceof Set) return configuredNames;
  if (Array.isArray(configuredNames)) return new Set(configuredNames);
  if (configuredNames && typeof configuredNames[Symbol.iterator] === 'function') {
    return new Set(configuredNames);
  }
  return new Set();
}

/**
 * Collect deduplicated normalized workspace paths from hook payload (`workspacePaths` + `cwd` fallback).
 */
export function resolveEffectiveWorkspacePaths(payload = {}) {
  const out = [];
  const push = (raw) => {
    const p = normalizeWorkspacePath(raw);
    if (p && !out.includes(p)) out.push(p);
  };
  if (Array.isArray(payload?.workspacePaths)) {
    for (const ws of payload.workspacePaths) push(ws);
  }
  if (typeof payload?.cwd === 'string' && payload.cwd.trim()) {
    push(payload.cwd);
  }
  return out;
}

/**
 * Scan installed, workspace, and builtin plugin mcp_config.json files to map Antigravity 2.36+
 * `<pluginSlug>_<serverName>` host identifiers back to their raw server names.
 */
export function buildPluginServerAliasMap({ homeDir = homedir(), configRoot, workspacePaths = [] } = {}) {
  const root = resolveConfigRoot({ homeDir, configRoot });
  const map = new Map();
  const pluginRoots = [];
  if (Array.isArray(workspacePaths)) {
    for (const rawWs of workspacePaths) {
      const ws = normalizeWorkspacePath(rawWs);
      if (ws) pluginRoots.push(join(ws, '.agents', 'plugins'));
    }
  }
  pluginRoots.push(
    join(root, 'plugins'),
    join(homeDir, '.gemini', 'antigravity', 'builtin', 'plugins'),
  );
  for (const pRoot of pluginRoots) {
    if (!existsSync(pRoot)) continue;
    let dirs = [];
    try {
      dirs = readdirSync(pRoot, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const ent of dirs) {
      if (!ent.isDirectory() && !ent.isSymbolicLink()) continue;
      const pDir = join(pRoot, ent.name);
      const mcpObj = readJsonObjSafe(join(pDir, 'mcp_config.json')) || readJsonObjSafe(join(pDir, 'mcp.json'));
      if (!mcpObj || !isPlainObject(mcpObj.mcpServers)) continue;
      const manifest = readJsonObjSafe(join(pDir, '.antigravity-plugin', 'plugin.json'))
        || readJsonObjSafe(join(pDir, 'plugin.json'))
        || {};
      const pluginSlug = typeof manifest.name === 'string' && manifest.name.trim()
        ? manifest.name.trim()
        : ent.name;
      for (const rawSrv of Object.keys(mcpObj.mcpServers)) {
        map.set(`${pluginSlug}_${rawSrv}`, rawSrv);
        if (ent.name !== pluginSlug) {
          map.set(`${ent.name}_${rawSrv}`, rawSrv);
        }
      }
    }
  }
  return map;
}

function resolveAliasMap(aliasMapOrFn) {
  if (!aliasMapOrFn) return null;
  if (aliasMapOrFn instanceof Map) return aliasMapOrFn;
  if (typeof aliasMapOrFn === 'function') {
    const resolved = aliasMapOrFn();
    return resolved instanceof Map ? resolved : null;
  }
  return null;
}

function resolveAliasedServer(candidate, nameSet, aliasMapOrFn) {
  if (!candidate) return '';
  if (nameSet.has(candidate)) return candidate;
  const aliasMap = resolveAliasMap(aliasMapOrFn);
  if (aliasMap && aliasMap.has(candidate)) {
    const raw = aliasMap.get(candidate);
    if (nameSet.has(raw)) return raw;
  }
  return '';
}

/**
 * Extract matching configured MCP server names referenced by a single toolCall object.
 * Resolves plugin aliasMap lazily so global-only servers avoid scanning plugin directories.
 */
export function extractServersFromToolCall(
  toolCall,
  configuredNames,
  { includeSchemaReads = true, aliasMap = null } = {},
) {
  const nameSet = normalizeNameSet(configuredNames);
  if (nameSet.size === 0 || !isPlainObject(toolCall)) return [];

  const toolName = String(toolCall.name || '').trim();
  if (!toolName) return [];
  const args = isPlainObject(toolCall.args) ? toolCall.args : {};
  const matched = [];
  const addMatch = (candidate) => {
    const srv = resolveAliasedServer(candidate, nameSet, aliasMap);
    if (srv && !matched.includes(srv)) {
      matched.push(srv);
    }
  };

  if (DIRECT_MCP_TOOL_NAMES.has(toolName)) {
    const rawSrv = args.ServerName ?? args.serverName ?? args.server_name;
    addMatch(stripWrappingQuotes(rawSrv));
  }

  if (toolName.startsWith('mcp_')) {
    let bestPrefixLen = -1;
    let bestResolved = '';
    for (const srv of nameSet) {
      if (toolName.startsWith(`mcp_${srv}_`) && srv.length > bestPrefixLen) {
        bestPrefixLen = srv.length;
        bestResolved = srv;
      }
    }
    if (!bestResolved) {
      const resolvedAliases = resolveAliasMap(aliasMap);
      if (resolvedAliases) {
        for (const [namespaced, rawSrv] of resolvedAliases.entries()) {
          if (!nameSet.has(rawSrv)) continue;
          if (toolName.startsWith(`mcp_${namespaced}_`) && namespaced.length > bestPrefixLen) {
            bestPrefixLen = namespaced.length;
            bestResolved = rawSrv;
          }
        }
      }
    }
    if (bestResolved) addMatch(bestResolved);
  }

  if (includeSchemaReads && READ_LIST_TOOL_NAMES.has(toolName)) {
    for (const key of PATH_ARG_KEYS) {
      const candidate = stripWrappingQuotes(args[key]);
      if (!candidate) continue;
      const m = MCP_SCHEMA_PATH_RE.exec(candidate);
      if (m && m[1]) {
        addMatch(m[1]);
      }
    }
  }

  return matched;
}

/**
 * Incrementally scan new complete JSONL lines in transcriptPath for PLANNER_RESPONSE tool_calls.
 */
export function extractServersFromTranscript(
  transcriptPath,
  fromOffset = 0,
  configuredNames = [],
  { aliasMap = null } = {},
) {
  const nameSet = normalizeNameSet(configuredNames);
  const startOffset = typeof fromOffset === 'number' && fromOffset >= 0 ? fromOffset : 0;
  if (!transcriptPath || !existsSync(transcriptPath)) {
    return { servers: [], nextOffset: startOffset };
  }

  let size = 0;
  try {
    size = statSync(transcriptPath).size;
  } catch {
    return { servers: [], nextOffset: startOffset };
  }

  let offset = startOffset;
  if (size < offset) offset = 0;
  if (offset === 0 && size > MAX_TRANSCRIPT_TAIL_BYTES) {
    offset = size - MAX_TRANSCRIPT_TAIL_BYTES;
  }
  if (size <= offset || nameSet.size === 0) {
    return { servers: [], nextOffset: size < startOffset ? 0 : offset };
  }

  const len = size - offset;
  const buf = Buffer.allocUnsafe(len);
  let fd;
  let bytesRead = 0;
  try {
    fd = openSync(transcriptPath, 'r');
    bytesRead = readSync(fd, buf, 0, len, offset);
  } catch {
    return { servers: [], nextOffset: offset };
  } finally {
    if (fd !== undefined) {
      try { closeSync(fd); } catch { /* ignore */ }
    }
  }

  if (bytesRead <= 0) {
    return { servers: [], nextOffset: offset };
  }

  const slice = buf.subarray(0, bytesRead);
  const lastNl = slice.lastIndexOf(0x0a);
  if (lastNl === -1) {
    return { servers: [], nextOffset: offset };
  }

  const text = slice.subarray(0, lastNl + 1).toString('utf-8');
  const nextOffset = offset + lastNl + 1;
  const servers = [];

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    let rec;
    try {
      rec = JSON.parse(line);
    } catch {
      continue;
    }
    if (rec?.type !== 'PLANNER_RESPONSE' || !Array.isArray(rec.tool_calls)) continue;
    for (const tc of rec.tool_calls) {
      for (const srv of extractServersFromToolCall(tc, nameSet, { includeSchemaReads: true, aliasMap })) {
        if (!servers.includes(srv)) servers.push(srv);
      }
    }
  }

  return { servers, nextOffset };
}

function readPluginDisabledMap(configRoot) {
  const map = {};
  const cfg = readJsonObjSafe(join(configRoot, 'config.json'));
  if (!cfg || !isPlainObject(cfg.plugins)) return map;
  for (const [dir, val] of Object.entries(cfg.plugins)) {
    if (isPlainObject(val) && typeof val.enabled === 'boolean') {
      map[dir] = !val.enabled;
    }
  }
  return map;
}

function normalizeWorkspacePath(ws) {
  if (typeof ws !== 'string') return '';
  const trimmed = ws.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('file://')) {
    try {
      return fileURLToPath(trimmed);
    } catch {
      return '';
    }
  }
  return trimmed;
}

/**
 * Determine whether a server is disabled across all discovered mcp_config.json files.
 * Returns true ONLY if the server appears at least once and every occurrence is disabled.
 */
export function isServerDisabledInConfigs(
  serverName,
  { homeDir = homedir(), configRoot, workspacePaths = [], cwd = '' } = {},
) {
  const root = resolveConfigRoot({ homeDir, configRoot });
  const effectiveWorkspaces = resolveEffectiveWorkspacePaths({ workspacePaths, cwd });
  let foundCount = 0;
  let enabledCount = 0;

  const inspectMcpMap = (mcpObj, parentDisabled = false, pluginPrefixes = []) => {
    if (!mcpObj || !isPlainObject(mcpObj.mcpServers)) return;
    let candidateKey = Object.prototype.hasOwnProperty.call(mcpObj.mcpServers, serverName)
      ? serverName
      : '';
    if (!candidateKey && pluginPrefixes.length > 0) {
      for (const prefix of pluginPrefixes) {
        if (prefix && serverName.startsWith(`${prefix}_`)) {
          const stripped = serverName.slice(prefix.length + 1);
          if (Object.prototype.hasOwnProperty.call(mcpObj.mcpServers, stripped)) {
            candidateKey = stripped;
            break;
          }
        }
      }
    }
    if (!candidateKey) return;
    const entry = mcpObj.mcpServers[candidateKey];
    if (!isPlainObject(entry)) return;
    foundCount += 1;
    if (!parentDisabled && !entry.disabled) {
      enabledCount += 1;
    }
  };

  for (const ws of effectiveWorkspaces) {
    inspectMcpMap(readJsonObjSafe(join(ws, '.agents', 'mcp_config.json')), false);
  }

  inspectMcpMap(readJsonObjSafe(join(root, 'mcp_config.json')), false);

  const disabledOverride = readPluginDisabledMap(root);
  const pluginRoots = [
    ...effectiveWorkspaces.map((ws) => join(ws, '.agents', 'plugins')),
    join(root, 'plugins'),
    join(homeDir, '.gemini', 'antigravity', 'builtin', 'plugins'),
  ];
  for (const pRoot of pluginRoots) {
    if (!existsSync(pRoot)) continue;
    let dirs = [];
    try {
      dirs = readdirSync(pRoot, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const ent of dirs) {
      if (!ent.isDirectory() && !ent.isSymbolicLink()) continue;
      const pDir = join(pRoot, ent.name);
      const mcpObj = readJsonObjSafe(join(pDir, 'mcp_config.json')) || readJsonObjSafe(join(pDir, 'mcp.json'));
      if (!mcpObj) continue;
      const manifest = readJsonObjSafe(join(pDir, '.antigravity-plugin', 'plugin.json'))
        || readJsonObjSafe(join(pDir, 'plugin.json'))
        || {};
      const pluginSlug = typeof manifest.name === 'string' && manifest.name.trim()
        ? manifest.name.trim()
        : ent.name;
      const pluginDisabled = typeof disabledOverride[ent.name] === 'boolean'
        ? disabledOverride[ent.name]
        : Boolean(manifest.disabled);
      inspectMcpMap(mcpObj, pluginDisabled, [pluginSlug, ent.name]);
    }
  }

  return foundCount > 0 && enabledCount === 0;
}

/**
 * Format one or more per-server instructions into a single concise systemMessage block.
 */
export function formatInjectedSystemMessage(entries) {
  const blocks = entries.map(({ serverName, entry }) => (
    `<mcp_instructions server="${serverName}">\n${entry.prompt}\n</mcp_instructions>`
  ));
  return [
    '[MCP Manager — Active Per-Server Instructions]',
    'Follow these user-configured instructions whenever using the MCP server(s) below:',
    '',
    ...blocks.flatMap((b, i) => (i === 0 ? [b] : ['', b])),
  ].join('\n');
}

/**
 * Format concise user-facing markdown badge for Antigravity 2.36+ `metadata.user_markdown`.
 */
export function formatInjectedUserMarkdown(entries) {
  const labels = entries.map(({ serverName }) => `\`${serverName}\``).join(', ');
  return `**MCP Manager**: Injected custom instructions for ${labels}`;
}

/**
 * Format the one-time PreToolUse deny reason in strict mode.
 */
export function formatStrictDenyReason(serverName, entry) {
  return [
    `[MCP Manager — Mandatory Server Instructions for "${serverName}"]`,
    `Before calling "${serverName}", read and follow these user-configured instructions, then immediately retry your tool call:`,
    '',
    `<mcp_instructions server="${serverName}">`,
    entry.prompt,
    '</mcp_instructions>',
  ].join('\n');
}

function sessionFilePath(stateDir, conversationId) {
  const raw = String(conversationId || 'default').trim() || 'default';
  const safe = raw.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 128) || 'default';
  return join(stateDir, `${safe}.json`);
}

function loadSessionState(filePath, conversationId, rootConversationId = '') {
  const empty = {
    conversationId: String(conversationId || 'default'),
    ...(rootConversationId && rootConversationId !== conversationId ? { rootConversationId } : {}),
    delivered: {},
    pending: [],
    transcriptOffset: 0,
    updatedAt: 0,
  };
  if (!existsSync(filePath)) return empty;
  try {
    const parsed = JSON.parse(readFileSync(filePath, 'utf-8'));
    if (!isPlainObject(parsed)) return empty;
    const resolvedRoot = rootConversationId || (typeof parsed.rootConversationId === 'string' ? parsed.rootConversationId : '');
    return {
      conversationId: typeof parsed.conversationId === 'string' ? parsed.conversationId : empty.conversationId,
      ...(resolvedRoot && resolvedRoot !== conversationId ? { rootConversationId: resolvedRoot } : {}),
      delivered: isPlainObject(parsed.delivered) ? { ...parsed.delivered } : {},
      pending: Array.isArray(parsed.pending) ? [...new Set(parsed.pending.filter((s) => typeof s === 'string'))] : [],
      transcriptOffset: typeof parsed.transcriptOffset === 'number' && parsed.transcriptOffset >= 0
        ? parsed.transcriptOffset
        : 0,
      updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : 0,
    };
  } catch {
    return empty;
  }
}

function saveSessionState(filePath, state, nowMs) {
  mkdirSync(join(filePath, '..'), { recursive: true });
  const payload = {
    ...state,
    updatedAt: nowMs,
  };
  const tmp = `${filePath}.tmp-${process.pid}-${Date.now()}`;
  writeFileSync(tmp, `${JSON.stringify(payload, null, 2)}\n`, { encoding: 'utf-8', mode: 0o600 });
  renameSync(tmp, filePath);
}

function pruneOldSessionFiles(stateDir, nowMs) {
  if (!existsSync(stateDir)) return;
  try {
    for (const ent of readdirSync(stateDir, { withFileTypes: true })) {
      if (!ent.isFile() || !ent.name.endsWith('.json')) continue;
      const full = join(stateDir, ent.name);
      try {
        const st = statSync(full);
        if (nowMs - st.mtimeMs > SESSION_TTL_MS) {
          unlinkSync(full);
        }
      } catch { /* ignore */ }
    }
  } catch { /* ignore */ }
}

function isDelivered(sessionState, serverName, entry) {
  return sessionState.delivered?.[serverName] === computePromptHash(entry);
}

function markDelivered(sessionState, serverName, entry) {
  sessionState.delivered[serverName] = computePromptHash(entry);
  sessionState.pending = sessionState.pending.filter((s) => s !== serverName);
}

/**
 * Core hook event handler shared by unit tests and the CLI entrypoint.
 */
export function handleHookEvent(payload, opts = {}) {
  const event = String(payload?.hookEventName || '').trim();
  // Return "allow" on PreToolUse passthrough so Antigravity 2.41+/2.43+ normal permission checks
  // and Auto-mode read-only MCP auto-approval remain intact.
  const passthrough = () => (event === 'PreToolUse' ? { decision: 'allow' } : {});

  // Zero-IO fast exit for unrelated PostToolUse calls (e.g. reading ordinary source files).
  if (event === 'PostToolUse' && !isPotentialMcpToolCall(payload?.toolCall)) {
    return {};
  }

  const homeDir = opts.homeDir || homedir();
  const configRoot = resolveConfigRoot({ homeDir, configRoot: opts.configRoot });
  const stateDir = resolveHookStateDir({ homeDir, configRoot, stateDir: opts.stateDir });
  const nowMs = typeof opts.nowMs === 'number' ? opts.nowMs : Date.now();

  const { prompts } = readPromptsStore({
    homeDir,
    configRoot,
    promptsFile: opts.promptsFile,
  });

  const activeMap = new Map();
  for (const [serverName, entry] of Object.entries(prompts)) {
    if (entry?.enabled && entry?.prompt) {
      activeMap.set(serverName, entry);
    }
  }
  if (activeMap.size === 0) {
    return passthrough();
  }

  const effectiveWorkspaces = resolveEffectiveWorkspacePaths(payload);
  const aliasBuilder = typeof opts.buildAliasMapImpl === 'function'
    ? opts.buildAliasMapImpl
    : buildPluginServerAliasMap;
  let cachedAliasMap = null;
  const getAliasMap = () => {
    if (cachedAliasMap === null) {
      cachedAliasMap = aliasBuilder({
        homeDir,
        configRoot,
        workspacePaths: effectiveWorkspaces,
      });
    }
    return cachedAliasMap;
  };

  const convId = payload?.conversationId || 'default';
  const rootConvId = typeof payload?.rootConversationId === 'string' ? payload.rootConversationId.trim() : '';
  const sPath = sessionFilePath(stateDir, convId);
  const sessionState = loadSessionState(sPath, convId, rootConvId);
  let stateDirty = false;

  const undeliveredNames = new Set();
  for (const [serverName, entry] of activeMap.entries()) {
    if (!isDelivered(sessionState, serverName, entry)) {
      undeliveredNames.add(serverName);
    }
  }

  if (event === 'SessionStart') {
    pruneOldSessionFiles(stateDir, nowMs);
    const toInject = [];
    for (const serverName of undeliveredNames) {
      const entry = activeMap.get(serverName);
      if (entry.mode !== 'session_start') continue;
      if (isServerDisabledInConfigs(serverName, {
        homeDir,
        configRoot,
        workspacePaths: effectiveWorkspaces,
      })) {
        continue;
      }
      toInject.push({ serverName, entry });
    }
    if (toInject.length === 0) {
      return {};
    }
    for (const item of toInject) {
      markDelivered(sessionState, item.serverName, item.entry);
    }
    saveSessionState(sPath, sessionState, nowMs);
    return {
      injectSteps: [
        {
          systemMessage: {
            systemMessage: formatInjectedSystemMessage(toInject),
            metadata: {
              user_markdown: formatInjectedUserMarkdown(toInject),
            },
          },
        },
      ],
    };
  }

  // All-Delivered Fast Path: skip alias scanning, transcript reads, and disk writes once done.
  if (undeliveredNames.size === 0 && sessionState.pending.length === 0) {
    return passthrough();
  }

  if (event === 'PostToolUse') {
    if (undeliveredNames.size === 0) {
      return {};
    }
    const matched = extractServersFromToolCall(payload?.toolCall, undeliveredNames, {
      includeSchemaReads: true,
      aliasMap: getAliasMap,
    });
    for (const srv of matched) {
      if (!sessionState.pending.includes(srv)) {
        sessionState.pending.push(srv);
        stateDirty = true;
      }
    }
    if (stateDirty) {
      saveSessionState(sPath, sessionState, nowMs);
    }
    return {};
  }

  if (event === 'PreInvocation') {
    const candidates = [];
    const addCandidate = (srv) => {
      if (!candidates.includes(srv)) candidates.push(srv);
    };

    const nextPending = [];
    for (const srv of sessionState.pending) {
      if (!undeliveredNames.has(srv)) {
        stateDirty = true;
        continue;
      }
      nextPending.push(srv);
      addCandidate(srv);
    }
    if (nextPending.length !== sessionState.pending.length) {
      sessionState.pending = nextPending;
    }

    if (undeliveredNames.size > 0 && payload?.transcriptPath) {
      const { servers: transcriptServers, nextOffset } = extractServersFromTranscript(
        payload.transcriptPath,
        sessionState.transcriptOffset,
        undeliveredNames,
        { aliasMap: getAliasMap },
      );
      if (nextOffset !== sessionState.transcriptOffset) {
        sessionState.transcriptOffset = nextOffset;
        stateDirty = true;
      }
      for (const srv of transcriptServers) {
        if (undeliveredNames.has(srv)) {
          addCandidate(srv);
        }
      }
    }

    // Only scan lastUserInput keywords on turn entry (invocationNum === 0) or when omitted.
    const shouldScanKeywords = payload?.invocationNum === undefined || payload.invocationNum === 0;
    const userInput = typeof payload?.lastUserInput === 'string' ? payload.lastUserInput : '';
    if (shouldScanKeywords && userInput && undeliveredNames.size > 0) {
      for (const srv of undeliveredNames) {
        const entry = activeMap.get(srv);
        if (!Array.isArray(entry?.keywords) || entry.keywords.length === 0) continue;
        if (entry.keywords.some((kw) => matchesKeyword(userInput, kw))) {
          addCandidate(srv);
        }
      }
    }

    for (const srv of undeliveredNames) {
      const entry = activeMap.get(srv);
      if (entry.mode !== 'session_start') continue;
      if (isServerDisabledInConfigs(srv, {
        homeDir,
        configRoot,
        workspacePaths: effectiveWorkspaces,
      })) {
        continue;
      }
      addCandidate(srv);
    }

    const toInject = candidates
      .filter((srv) => undeliveredNames.has(srv))
      .map((srv) => ({ serverName: srv, entry: activeMap.get(srv) }));

    if (toInject.length > 0) {
      for (const item of toInject) {
        markDelivered(sessionState, item.serverName, item.entry);
      }
      saveSessionState(sPath, sessionState, nowMs);
      return {
        injectSteps: [
          {
            systemMessage: {
              systemMessage: formatInjectedSystemMessage(toInject),
              metadata: {
                user_markdown: formatInjectedUserMarkdown(toInject),
              },
            },
          },
        ],
      };
    }

    if (stateDirty) {
      saveSessionState(sPath, sessionState, nowMs);
    }
    return {};
  }

  if (event === 'PreToolUse') {
    if (undeliveredNames.size === 0) {
      return { decision: 'allow' };
    }
    const matched = extractServersFromToolCall(payload?.toolCall, undeliveredNames, {
      includeSchemaReads: false,
      aliasMap: getAliasMap,
    });
    for (const srv of matched) {
      const entry = activeMap.get(srv);
      if (!entry) continue;

      if (entry.mode === 'strict') {
        markDelivered(sessionState, srv, entry);
        saveSessionState(sPath, sessionState, nowMs);
        return {
          decision: 'deny',
          reason: formatStrictDenyReason(srv, entry),
        };
      }

      if (!sessionState.pending.includes(srv)) {
        sessionState.pending.push(srv);
        stateDirty = true;
      }
    }

    if (stateDirty) {
      saveSessionState(sPath, sessionState, nowMs);
    }
    return { decision: 'allow' };
  }

  return passthrough();
}

function isMainModule() {
  if (!process.argv[1]) return false;
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return resolve(process.argv[1]) === fileURLToPath(import.meta.url);
  }
}

if (isMainModule()) {
  let payload = {};
  try {
    const stdinText = readFileSync(0, 'utf-8').trim();
    if (stdinText) {
      payload = JSON.parse(stdinText);
    }
    const output = handleHookEvent(payload);
    process.stdout.write(`${JSON.stringify(output)}\n`);
  } catch {
    const fallback = payload?.hookEventName === 'PreToolUse' ? { decision: 'allow' } : {};
    process.stdout.write(`${JSON.stringify(fallback)}\n`);
  }
}
