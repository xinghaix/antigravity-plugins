import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
  chmodSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  utimesSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getClipboardCommands, writeSystemClipboard } from '../sidecars/mcp_manager/clipboard.mjs';
import {
  analyzeServer,
  createStore,
  expandPluginVariables,
  normalizeSnippetInput,
  resolveAppDataDir,
  resolveExecutable,
} from '../sidecars/mcp_manager/mcp_store.mjs';
import {
  callServerTool,
  diagnoseMcpAppTools,
  extractMcpAppMeta,
  isValidCspOrigin,
  probeHttpServer,
  probeStdioServer,
} from '../sidecars/mcp_manager/mcp_probe.mjs';
import {
  fetchHostMcpAppResource,
  launchHostMcpApp,
  normalizeHostServerStates,
  parseToolSchema,
  toggleHostMcpServer,
} from '../sidecars/mcp_manager/host_bridge.mjs';
import {
  classifyServerHealth,
  computeBackoffDelayMs,
  createReconnectWatchdog,
} from '../sidecars/mcp_manager/reconnect_watchdog.mjs';
import { getStatus, installPlugin, uninstallPlugin } from '../scripts/cli.mjs';
import {
  deleteServerPrompt,
  MAX_PROMPT_LENGTH,
  parseKeywords,
  readPromptsStore,
  renameServerPrompt,
  saveServerPrompt,
} from '../hooks/prompt_store.mjs';
import {
  buildPluginServerAliasMap,
  extractServersFromToolCall,
  extractServersFromTranscript,
  handleHookEvent,
  isPotentialMcpToolCall,
  isServerDisabledInConfigs,
  matchesKeyword,
  resolveEffectiveWorkspacePaths,
  stripWrappingQuotes,
} from '../hooks/mcp_prompt_hook.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const HOOK_SCRIPT_PATH = resolve(__dirname, '..', 'hooks', 'mcp_prompt_hook.mjs');

const tempRoot = mkdtempSync(join(tmpdir(), 'mcp-manager-test-'));

try {
  const homeDir = join(tempRoot, 'home');
  const configRoot = join(homeDir, '.gemini', 'config');
  const dataDir = join(tempRoot, 'data');
  const wsDir = join(tempRoot, 'workspace-a');
  const pluginDir = join(configRoot, 'plugins', 'demo-plugin');

  mkdirSync(configRoot, { recursive: true });
  mkdirSync(wsDir, { recursive: true });
  mkdirSync(pluginDir, { recursive: true });

  writeFileSync(join(pluginDir, 'plugin.json'), JSON.stringify({ name: 'demo-plugin', displayName: 'Demo Plugin' }));
  writeFileSync(join(pluginDir, 'mcp_config.json'), JSON.stringify({
    mcpServers: {
      shared: { url: 'https://plugin.example.com/mcp' },
    },
  }));

  const store = createStore({
    homeDir,
    configRoot,
    dataDir,
    userPluginsDir: join(configRoot, 'plugins'),
    builtinPluginsDir: join(tempRoot, 'no-builtin'),
  });

  // 1. Initial state & plugin discovery
  let st = store.getState();
  assert.equal(st.global.servers.length, 0);
  assert.equal(st.plugins.length, 1);
  assert.equal(st.plugins[0].servers[0].name, 'shared');

  // 2. Save global server + conflict detection
  store.saveServer({
    scope: 'global',
    name: 'shared',
    config: { url: 'https://example.com/sse' },
  });
  st = store.getState();
  assert.equal(st.global.servers.length, 1);
  assert.ok(st.global.servers[0].warnings.some((w) => w.code === 'legacy_sse'));
  assert.ok(st.conflicts.shared);

  // 3. Toggle & rename + hostStates enrichment
  store.toggleServer({ scope: 'global', name: 'shared', disabled: true });
  st = store.getState([], {
    shared: { status: 'MCP_SERVER_STATUS_READY', ready: true, tools: [{ name: 't1', description: '' }] },
  });
  assert.equal(st.global.servers[0].disabled, true);
  assert.equal(st.global.servers[0].hostStatus.ready, true);

  store.saveServer({
    scope: 'global',
    originalScope: 'global',
    originalName: 'shared',
    name: 'my-stdio',
    config: { command: process.execPath, args: ['-v'] },
  });
  st = store.getState();
  assert.equal(st.global.servers[0].name, 'my-stdio');
  assert.equal(st.global.servers[0].transport, 'stdio');
  assert.ok(st.global.servers[0].resolvedCommand);

  // 4. Workspace add + snippet import (VS Code & mcpServers format)
  store.addWorkspace(wsDir);
  const imported = store.importSnippet({
    scope: 'workspace',
    workspacePath: wsDir,
    snippet: JSON.stringify({
      servers: {
        'vs-fetch': { type: 'http', serverUrl: 'https://remote.test/mcp' },
      },
    }),
  });
  assert.deepEqual(imported.imported, ['vs-fetch']);
  st = store.getState();
  assert.equal(st.workspaces.length, 1);
  assert.equal(st.workspaces[0].servers[0].config.url, 'https://remote.test/mcp');
  assert.equal(st.workspaces[0].servers[0].config.type, undefined);

  // 4b. Cross-scope server migration (global -> workspace)
  const moveRes = store.saveServer({
    scope: 'workspace',
    workspacePath: wsDir,
    originalScope: 'global',
    originalName: 'my-stdio',
    name: 'moved-stdio',
    config: { command: process.execPath, args: ['-v'] },
  });
  assert.equal(moveRes.moved, true);
  st = store.getState();
  assert.equal(st.global.servers.length, 0);
  assert.ok(st.workspaces[0].servers.some((s) => s.name === 'moved-stdio'));

  // 4c. Backups list & restore
  const backups = store.listBackups();
  assert.ok(backups.length >= 1, 'Expected automatic backups to be recorded');
  assert.throws(() => store.restoreBackup({ id: '../evil.bak', scope: 'global' }), /无效/);
  const latestGlobalBak = backups.find((b) => b.id.includes('mcp_config.json'));
  assert.ok(latestGlobalBak, 'Expected backup entry for mcp_config.json');
  store.restoreBackup({ id: latestGlobalBak.id, scope: 'global' });

  // 5. Export plugin
  const exp = store.exportAsPlugin({
    serverName: 'my-stdio',
    config: { command: 'node', args: ['-v'] },
    pluginSlug: 'exported-stdio',
    displayName: 'Exported Stdio',
    description: 'Test export',
  });
  assert.ok(existsSync(join(exp.pluginDir, 'plugin.json')));
  assert.ok(existsSync(join(exp.pluginDir, 'mcp_config.json')));

  // 6. Delete server if present after restore
  st = store.getState();
  for (const s of st.global.servers) {
    store.deleteServer({ scope: 'global', name: s.name });
  }
  st = store.getState();
  assert.equal(st.global.servers.length, 0);

  // 7. Snippet normalizer & Windows PATHEXT executable resolution
  assert.throws(() => normalizeSnippetInput('not json'), /JSON|Unexpected|token/i);
  const winBinDir = join(tempRoot, 'win-bin');
  mkdirSync(winBinDir, { recursive: true });
  writeFileSync(join(winBinDir, 'npx.cmd'), '@echo off\r\n');
  const winHit = resolveExecutable(join(winBinDir, 'npx'), homeDir, 'win32');
  assert.equal(winHit.found, true);
  assert.ok(winHit.resolvedPath.endsWith('npx.cmd'));

  // 8. CLI installer (copy, status, uninstall, link)
  const cliTarget = join(tempRoot, 'cli-install', 'mcp-manager');
  const copyRes = installPlugin({ link: false, target: cliTarget });
  assert.equal(copyRes.mode, 'copy');
  assert.ok(existsSync(join(cliTarget, 'plugin.json')));
  assert.ok(existsSync(join(cliTarget, 'hooks.json')));
  assert.ok(existsSync(join(cliTarget, 'hooks', 'mcp_prompt_hook.mjs')));
  assert.ok(existsSync(join(cliTarget, 'hooks', 'prompt_store.mjs')));
  assert.equal(getStatus({ target: cliTarget, home: homeDir }).installMode, 'copy');

  const linkRes = installPlugin({ link: true, target: cliTarget });
  assert.equal(linkRes.mode, 'link');
  assert.ok(lstatSync(cliTarget).isSymbolicLink());
  assert.equal(getStatus({ target: cliTarget, home: homeDir }).installMode, 'symlink');

  const unRes = uninstallPlugin({ target: cliTarget });
  assert.equal(unRes.removed, true);
  assert.equal(getStatus({ target: cliTarget, home: homeDir }).installMode, 'not_installed');

  // 9. Live Stdio Probe (newline-delimited JSON)
  const mockStdioScript = join(tempRoot, 'mock-mcp-stdio.mjs');
  writeFileSync(mockStdioScript, `
    import readline from 'node:readline';
    const rl = readline.createInterface({ input: process.stdin });
    rl.on('line', (line) => {
      const msg = JSON.parse(line);
      if (msg.method === 'initialize') {
        process.stdout.write(JSON.stringify({
          jsonrpc: '2.0',
          id: msg.id,
          result: { protocolVersion: '2025-03-26', serverInfo: { name: 'mock-stdio', version: '0.1.0' }, capabilities: { tools: {} } }
        }) + '\\n');
      } else if (msg.method === 'tools/list') {
        process.stdout.write(JSON.stringify({
          jsonrpc: '2.0',
          id: msg.id,
          result: { tools: [{ name: 'ping', description: 'Ping tool' }] }
        }) + '\\n');
      }
    });
  `);
  const stdioProbe = await probeStdioServer({ command: process.execPath, args: [mockStdioScript] }, 4000);
  assert.equal(stdioProbe.ok, true);
  assert.equal(stdioProbe.serverInfo.name, 'mock-stdio');
  assert.equal(stdioProbe.tools.length, 1);
  assert.equal(stdioProbe.tools[0].name, 'ping');

  // 10. Live HTTP Probe (Streamable HTTP with SSE response + Mcp-Session-Id via mocked fetch)
  const origFetch = globalThis.fetch;
  globalThis.fetch = async (_url, init) => {
    const msg = JSON.parse(init.body || '{}');
    if (msg.method === 'notifications/initialized') {
      return new globalThis.Response('', { status: 202 });
    }
    if (msg.method === 'initialize') {
      return new globalThis.Response(JSON.stringify({
        jsonrpc: '2.0',
        id: msg.id,
        result: { protocolVersion: '2025-03-26', serverInfo: { name: 'mock-http', version: '1.2.0' } },
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json', 'Mcp-Session-Id': 'sess-123' },
      });
    }
    if (msg.method === 'tools/list') {
      assert.equal(init.headers['Mcp-Session-Id'], 'sess-123');
      const sse = `event: message\ndata: ${JSON.stringify({
        jsonrpc: '2.0',
        id: msg.id,
        result: { tools: [{ name: 'http_echo', description: 'Echo over HTTP' }] },
      })}\n\n`;
      return new globalThis.Response(sse, {
        status: 200,
        headers: { 'Content-Type': 'text/event-stream' },
      });
    }
    throw new Error('Unexpected RPC method');
  };
  try {
    const httpProbe = await probeHttpServer({ url: 'https://mock.local/mcp' }, 4000);
    assert.equal(httpProbe.ok, true, httpProbe.error);
    assert.equal(httpProbe.serverInfo.name, 'mock-http');
    assert.equal(httpProbe.tools[0].name, 'http_echo');
  } finally {
    globalThis.fetch = origFetch;
  }

  // 11. Prompt store CRUD, validation, keyword parsing, and rename
  const promptOpts = { homeDir, configRoot };
  assert.deepEqual(parseKeywords('ck, ClickHouse，CK\n sql '), ['ck', 'ClickHouse', 'sql']);
  assert.throws(
    () => saveServerPrompt({ serverName: 'bad name!', prompt: 'x' }, promptOpts),
    /服务名称/,
  );
  assert.throws(
    () => saveServerPrompt({ serverName: 'clickhouse-mcp', prompt: 'x', mode: 'invalid_mode' }, promptOpts),
    /不支持的注入模式/,
  );
  assert.throws(
    () => saveServerPrompt({ serverName: 'clickhouse-mcp', prompt: 'x'.repeat(MAX_PROMPT_LENGTH + 1) }, promptOpts),
    /不能超过/,
  );

  const savedP = saveServerPrompt({
    serverName: 'clickhouse-mcp',
    prompt: '  Always inspect tables before querying.  ',
    mode: 'on_demand',
    keywords: 'ClickHouse, ck',
  }, promptOpts);
  assert.equal(savedP.deleted, false);
  assert.equal(savedP.entry.prompt, 'Always inspect tables before querying.');
  assert.deepEqual(savedP.entry.keywords, ['ClickHouse', 'ck']);
  assert.equal(readPromptsStore(promptOpts).prompts['clickhouse-mcp'].mode, 'on_demand');

  const renRes = renameServerPrompt('clickhouse-mcp', 'ck-renamed', promptOpts);
  assert.equal(renRes.renamed, true);
  assert.equal(readPromptsStore(promptOpts).prompts['clickhouse-mcp'], undefined);
  assert.equal(readPromptsStore(promptOpts).prompts['ck-renamed'].prompt, 'Always inspect tables before querying.');

  const clearedP = saveServerPrompt({ serverName: 'ck-renamed', prompt: '   ' }, promptOpts);
  assert.equal(clearedP.deleted, true);
  assert.equal(readPromptsStore(promptOpts).prompts['ck-renamed'], undefined);

  // 12. mcp_store integration: promptConfig attachment on global/workspace/plugin + rename migration
  store.saveServer({
    scope: 'global',
    name: 'ck-global',
    config: { url: 'https://ck.local/mcp' },
  });
  store.savePrompt({
    serverName: 'ck-global',
    prompt: 'Global CK rule',
    mode: 'on_demand',
    keywords: ['ck'],
  });
  store.savePrompt({
    serverName: 'shared',
    prompt: 'Plugin shared rule',
    mode: 'strict',
  });
  st = store.getState();
  assert.equal(st.global.servers.find((s) => s.name === 'ck-global').promptConfig.prompt, 'Global CK rule');
  assert.equal(st.plugins[0].servers[0].promptConfig.mode, 'strict');
  assert.equal(st.workspaces[0].servers[0].promptConfig, null);

  // Renaming ck-global (across same scope) migrates promptConfig
  store.saveServer({
    scope: 'global',
    originalScope: 'global',
    originalName: 'ck-global',
    name: 'ck-global-v2',
    config: { url: 'https://ck.local/mcp' },
  });
  st = store.getState();
  assert.equal(st.global.servers.find((s) => s.name === 'ck-global-v2').promptConfig.prompt, 'Global CK rule');
  assert.equal(st.prompts['ck-global'], undefined);

  // Cross-scope move + rename also migrates promptConfig
  store.saveServer({
    scope: 'workspace',
    workspacePath: wsDir,
    originalScope: 'global',
    originalName: 'ck-global-v2',
    name: 'ck-ws',
    config: { url: 'https://ck.local/mcp' },
  });
  st = store.getState();
  assert.equal(st.workspaces[0].servers.find((s) => s.name === 'ck-ws').promptConfig.prompt, 'Global CK rule');
  assert.equal(st.prompts['ck-global-v2'], undefined);

  const delPromptRes = store.deletePrompt({ serverName: 'ck-ws' });
  assert.equal(delPromptRes.removed, true);
  store.deletePrompt({ serverName: 'shared' });
  store.deleteServer({ scope: 'workspace', workspacePath: wsDir, name: 'ck-ws' });

  // 13. Hook helpers & fast-path when no prompts configured
  const hookHome = join(tempRoot, 'hook-home');
  const hookConfigRoot = join(hookHome, '.gemini', 'config');
  const hookPromptsFile = join(hookConfigRoot, 'sidecar_data', 'mcp_manager', 'prompts.json');
  const hookStateDir = join(hookConfigRoot, 'sidecar_data', 'mcp_manager', 'hook_sessions');
  const hookOpts = { homeDir: hookHome, configRoot: hookConfigRoot, promptsFile: hookPromptsFile, stateDir: hookStateDir };

  assert.equal(stripWrappingQuotes('"/Users/a/mcp/ck/run_query.json"'), '/Users/a/mcp/ck/run_query.json');
  assert.deepEqual(
    extractServersFromToolCall(
      { name: 'mcp_foo_bar_query', args: {} },
      new Set(['foo', 'foo_bar']),
    ),
    ['foo_bar'],
  );
  assert.deepEqual(
    extractServersFromToolCall(
      { name: 'read_file', args: { Path: '"/Users/xing/.gemini/antigravity/mcp/clickhouse-mcp/run_query.json"' } },
      new Set(['clickhouse-mcp']),
    ),
    ['clickhouse-mcp'],
  );

  // Fast-path when prompts.json is empty
  assert.deepEqual(handleHookEvent({ hookEventName: 'SessionStart', conversationId: 'c0' }, hookOpts), {});
  assert.deepEqual(handleHookEvent({ hookEventName: 'PreInvocation', conversationId: 'c0' }, hookOpts), {});
  assert.deepEqual(handleHookEvent({ hookEventName: 'PostToolUse', conversationId: 'c0', toolCall: { name: 'read_file', args: {} } }, hookOpts), {});
  assert.deepEqual(handleHookEvent({ hookEventName: 'PreToolUse', conversationId: 'c0', toolCall: { name: 'call_mcp_tool', args: { ServerName: 'clickhouse-mcp' } } }, hookOpts), { decision: 'allow' });

  // 14. Hook on_demand lazy schema-read flow + deduplication + live edit re-delivery
  saveServerPrompt({
    serverName: 'clickhouse-mcp',
    prompt: 'Rule v1: Always add LIMIT 100.',
    mode: 'on_demand',
    keywords: ['clickhouse'],
  }, hookOpts);

  const postRead = handleHookEvent({
    hookEventName: 'PostToolUse',
    conversationId: 'conv-ondemand',
    toolCall: {
      name: 'read_file',
      args: { Path: '/Users/xing/.gemini/antigravity/mcp/clickhouse-mcp/run_query.json' },
    },
  }, hookOpts);
  assert.deepEqual(postRead, {});

  const preInv1 = handleHookEvent({
    hookEventName: 'PreInvocation',
    conversationId: 'conv-ondemand',
    lastUserInput: 'check metrics',
  }, hookOpts);
  assert.equal(preInv1.injectSteps.length, 1);
  assert.match(preInv1.injectSteps[0].systemMessage.systemMessage, /Rule v1: Always add LIMIT 100\./);
  assert.match(preInv1.injectSteps[0].systemMessage.systemMessage, /<mcp_instructions server="clickhouse-mcp">/);

  // Second PreInvocation in same conversation must deduplicate
  const preInv2 = handleHookEvent({
    hookEventName: 'PreInvocation',
    conversationId: 'conv-ondemand',
    lastUserInput: 'clickhouse again',
  }, hookOpts);
  assert.deepEqual(preInv2, {});

  // Editing prompt content changes hash and re-triggers delivery on next signal
  saveServerPrompt({
    serverName: 'clickhouse-mcp',
    prompt: 'Rule v2: Always filter by event_date.',
    mode: 'on_demand',
    keywords: ['clickhouse'],
  }, hookOpts);
  const preInvEdited = handleHookEvent({
    hookEventName: 'PreInvocation',
    conversationId: 'conv-ondemand',
    lastUserInput: 'run another ClickHouse query',
  }, hookOpts);
  assert.equal(preInvEdited.injectSteps.length, 1);
  assert.match(preInvEdited.injectSteps[0].systemMessage.systemMessage, /Rule v2: Always filter by event_date\./);

  // 15. Hook keyword early trigger (non-matching ignored, case-insensitive match triggers)
  assert.deepEqual(
    handleHookEvent({ hookEventName: 'PreInvocation', conversationId: 'conv-kw', lastUserInput: 'hello world' }, hookOpts),
    {},
  );
  const kwHit = handleHookEvent({
    hookEventName: 'PreInvocation',
    conversationId: 'conv-kw',
    lastUserInput: 'Please query CLICKHOUSE tables',
  }, hookOpts);
  assert.equal(kwHit.injectSteps.length, 1);
  assert.match(kwHit.injectSteps[0].systemMessage.systemMessage, /Rule v2/);

  // 16. Hook incremental transcript fallback (JSON-quoted args trigger; prose mentions do NOT trigger)
  saveServerPrompt({
    serverName: 'trino-mcp',
    prompt: 'Trino rule: use EXPLAIN first.',
    mode: 'on_demand',
  }, hookOpts);
  const transcriptFile = join(tempRoot, 'transcript.jsonl');
  writeFileSync(transcriptFile, [
    JSON.stringify({ step_index: 0, type: 'USER_INPUT', content: 'Please mention trino-mcp in prose only' }),
    JSON.stringify({ step_index: 1, type: 'PLANNER_RESPONSE', content: 'Thinking about trino-mcp', tool_calls: [] }),
  ].join('\n') + '\n');

  const tr1 = extractServersFromTranscript(transcriptFile, 0, ['trino-mcp']);
  assert.deepEqual(tr1.servers, []);
  const preTr1 = handleHookEvent({
    hookEventName: 'PreInvocation',
    conversationId: 'conv-transcript',
    transcriptPath: transcriptFile,
  }, hookOpts);
  assert.deepEqual(preTr1, {});

  // Append a real PLANNER_RESPONSE tool_call reading trino-mcp schema (with JSON-quoted Path arg)
  const existingTranscript = readFileSync(transcriptFile, 'utf-8');
  writeFileSync(transcriptFile, existingTranscript + JSON.stringify({
    step_index: 2,
    type: 'PLANNER_RESPONSE',
    tool_calls: [
      {
        name: 'read_file',
        args: { Path: '"/Users/xing/.gemini/antigravity/mcp/trino-mcp/execute_query.json"' },
      },
    ],
  }) + '\n');

  const preTr2 = handleHookEvent({
    hookEventName: 'PreInvocation',
    conversationId: 'conv-transcript',
    transcriptPath: transcriptFile,
  }, hookOpts);
  assert.equal(preTr2.injectSteps.length, 1);
  assert.match(preTr2.injectSteps[0].systemMessage.systemMessage, /Trino rule: use EXPLAIN first\./);

  // Direct on_demand fallback on PreToolUse -> returns allow & queues for next PreInvocation
  const preOnDemandDirect = handleHookEvent({
    hookEventName: 'PreToolUse',
    conversationId: 'conv-direct-ondemand',
    toolCall: { name: 'call_mcp_tool', args: { ServerName: 'trino-mcp', ToolName: 'list_catalogs' } },
  }, hookOpts);
  assert.deepEqual(preOnDemandDirect, { decision: 'allow' });
  const preInvAfterDirect = handleHookEvent({
    hookEventName: 'PreInvocation',
    conversationId: 'conv-direct-ondemand',
  }, hookOpts);
  assert.equal(preInvAfterDirect.injectSteps.length, 1);
  assert.match(preInvAfterDirect.injectSteps[0].systemMessage.systemMessage, /Trino rule: use EXPLAIN first\./);

  // 17. Hook strict mode: blocks 1st un-briefed call (call_mcp_tool & eager mcp_<server>_<tool>), allows 2nd, skips block if already briefed
  saveServerPrompt({
    serverName: 'strict-srv',
    prompt: 'Never run DROP TABLE.',
    mode: 'strict',
  }, hookOpts);

  const strictDeny1 = handleHookEvent({
    hookEventName: 'PreToolUse',
    conversationId: 'conv-strict-1',
    toolCall: { name: 'call_mcp_tool', args: { ServerName: 'strict-srv', ToolName: 'exec' } },
  }, hookOpts);
  assert.equal(strictDeny1.decision, 'deny');
  assert.match(strictDeny1.reason, /Never run DROP TABLE\./);

  const strictRetry = handleHookEvent({
    hookEventName: 'PreToolUse',
    conversationId: 'conv-strict-1',
    toolCall: { name: 'call_mcp_tool', args: { ServerName: 'strict-srv', ToolName: 'exec' } },
  }, hookOpts);
  assert.deepEqual(strictRetry, { decision: 'allow' });

  // Eager tool mcp_<serverName>_<toolName>
  const eagerDeny = handleHookEvent({
    hookEventName: 'PreToolUse',
    conversationId: 'conv-strict-eager',
    toolCall: { name: 'mcp_strict-srv_run_query', args: {} },
  }, hookOpts);
  assert.equal(eagerDeny.decision, 'deny');
  assert.match(eagerDeny.reason, /Never run DROP TABLE\./);
  assert.deepEqual(
    handleHookEvent({
      hookEventName: 'PreToolUse',
      conversationId: 'conv-strict-eager',
      toolCall: { name: 'mcp_strict-srv_run_query', args: {} },
    }, hookOpts),
    { decision: 'allow' },
  );

  // If strict-srv was already briefed proactively via schema read + PreInvocation, PreToolUse does NOT deny
  handleHookEvent({
    hookEventName: 'PostToolUse',
    conversationId: 'conv-strict-proactive',
    toolCall: { name: 'read_file', args: { Path: '/tmp/.gemini/antigravity/mcp/strict-srv/exec.json' } },
  }, hookOpts);
  const strictProactiveInv = handleHookEvent({
    hookEventName: 'PreInvocation',
    conversationId: 'conv-strict-proactive',
  }, hookOpts);
  assert.equal(strictProactiveInv.injectSteps.length, 1);
  assert.deepEqual(
    handleHookEvent({
      hookEventName: 'PreToolUse',
      conversationId: 'conv-strict-proactive',
      toolCall: { name: 'call_mcp_tool', args: { ServerName: 'strict-srv', ToolName: 'exec' } },
    }, hookOpts),
    { decision: 'allow' },
  );

  // 18. Hook session_start mode: active vs disabled in mcp_config.json vs prompt enabled: false + stale session cleanup
  mkdirSync(hookConfigRoot, { recursive: true });
  writeFileSync(join(hookConfigRoot, 'mcp_config.json'), JSON.stringify({
    mcpServers: {
      'sess-active': { url: 'https://a.test/mcp' },
      'sess-disabled': { url: 'https://b.test/mcp', disabled: true },
    },
  }));
  assert.equal(isServerDisabledInConfigs('sess-active', hookOpts), false);
  assert.equal(isServerDisabledInConfigs('sess-disabled', hookOpts), true);

  saveServerPrompt({ serverName: 'sess-active', prompt: 'Active session rule', mode: 'session_start' }, hookOpts);
  saveServerPrompt({ serverName: 'sess-disabled', prompt: 'Disabled server rule', mode: 'session_start' }, hookOpts);
  saveServerPrompt({ serverName: 'sess-paused', prompt: 'Paused prompt rule', mode: 'session_start', enabled: false }, hookOpts);

  // Create a stale 8-day-old session file to verify pruning on SessionStart
  mkdirSync(hookStateDir, { recursive: true });
  const staleFile = join(hookStateDir, 'old-session.json');
  writeFileSync(staleFile, '{"conversationId":"old-session"}\n');
  const eightDaysAgoSec = (Date.now() - 8 * 24 * 60 * 60 * 1000) / 1000;
  utimesSync(staleFile, eightDaysAgoSec, eightDaysAgoSec);

  const sessStartRes = handleHookEvent({
    hookEventName: 'SessionStart',
    conversationId: 'conv-sess-1',
  }, hookOpts);
  assert.equal(sessStartRes.injectSteps.length, 1);
  assert.match(sessStartRes.injectSteps[0].systemMessage.systemMessage, /Active session rule/);
  assert.doesNotMatch(sessStartRes.injectSteps[0].systemMessage.systemMessage, /Disabled server rule/);
  assert.doesNotMatch(sessStartRes.injectSteps[0].systemMessage.systemMessage, /Paused prompt rule/);
  assert.equal(existsSync(staleFile), false, 'Expected >7d session state file to be pruned');

  // Catch-up in PreInvocation if added mid-session without SessionStart
  saveServerPrompt({ serverName: 'sess-late', prompt: 'Late session_start rule', mode: 'session_start' }, hookOpts);
  const lateCatchup = handleHookEvent({
    hookEventName: 'PreInvocation',
    conversationId: 'conv-sess-1',
  }, hookOpts);
  assert.equal(lateCatchup.injectSteps.length, 1);
  assert.match(lateCatchup.injectSteps[0].systemMessage.systemMessage, /Late session_start rule/);

  // 19. Real CLI subprocess stdin/stdout smoke test for mcp_prompt_hook.mjs
  const cliOut = execFileSync(process.execPath, [HOOK_SCRIPT_PATH], {
    input: JSON.stringify({
      hookEventName: 'PreToolUse',
      conversationId: 'conv-cli-smoke',
      toolCall: { name: 'call_mcp_tool', args: { ServerName: 'strict-srv', ToolName: 'ping' } },
    }),
    env: {
      ...process.env,
      MCP_MANAGER_PROMPTS_FILE: hookPromptsFile,
      MCP_MANAGER_HOOK_STATE_DIR: hookStateDir,
    },
    encoding: 'utf-8',
  });
  const parsedCliOut = JSON.parse(cliOut);
  assert.equal(parsedCliOut.decision, 'deny');
  assert.match(parsedCliOut.reason, /Never run DROP TABLE\./);

  deleteServerPrompt('strict-srv', hookOpts);

  // 20. Antigravity 2.34+ ${PLUGIN_ROOT} & ${PLUGIN_DATA} expansion & scope warning
  const pRootDir = join(tempRoot, 'plugin-vars-root');
  const pDataDir = join(tempRoot, 'plugin-vars-data');
  mkdirSync(join(pRootDir, 'bin'), { recursive: true });
  mkdirSync(pDataDir, { recursive: true });
  const fakeBin = join(pRootDir, 'bin', 'mock-bin.sh');
  writeFileSync(fakeBin, '#!/bin/sh\nexit 0\n');
  chmodSync(fakeBin, 0o755);

  const expandedCfg = expandPluginVariables(
    {
      command: '${PLUGIN_ROOT}/bin/mock-bin.sh',
      args: ['--data', '${PLUGIN_DATA}'],
      cwd: '${PLUGIN_DATA}',
      env: { DATA_DIR: '${PLUGIN_DATA}' },
    },
    { pluginRoot: pRootDir, pluginData: pDataDir },
  );
  assert.equal(resolve(expandedCfg.command), resolve(fakeBin));
  assert.equal(expandedCfg.args[1], pDataDir);
  assert.equal(expandedCfg.cwd, pDataDir);
  assert.equal(expandedCfg.env.DATA_DIR, pDataDir);

  const pluginScopedAnalysis = analyzeServer(
    'var-srv',
    { command: '${PLUGIN_ROOT}/bin/mock-bin.sh', cwd: '${PLUGIN_DATA}' },
    homeDir,
    { pluginRoot: pRootDir, pluginData: pDataDir },
  );
  assert.equal(pluginScopedAnalysis.usesPluginVars, true);
  assert.equal(pluginScopedAnalysis.warnings.some((w) => w.code === 'command_not_found'), false);
  assert.equal(pluginScopedAnalysis.warnings.some((w) => w.code === 'plugin_vars_outside_plugin'), false);

  const globalVarAnalysis = analyzeServer(
    'global-var-srv',
    { command: '${PLUGIN_ROOT}/bin/mock-bin.sh' },
    homeDir,
  );
  assert.ok(globalVarAnalysis.warnings.some((w) => w.code === 'plugin_vars_outside_plugin'));

  // 21. Antigravity 2.34+ <pluginSlug>_<serverName> host matching & hook alias resolution
  st = store.getState([], {
    'demo-plugin_shared': {
      status: 'MCP_SERVER_STATUS_READY',
      ready: true,
      tools: [
        {
          name: 'open_ui',
          description: 'MCP App tool',
          _meta: {
            ui: { resourceUri: 'ui://demo/view', visibility: ['model', 'app'] },
            'com.google.antigravity/ui': { entrypoints: [{ type: 'aux_pane', title: 'Demo View' }] },
          },
        },
      ],
    },
  });
  const demoPluginSrv = st.plugins[0].servers[0];
  assert.equal(demoPluginSrv.namespacedName, 'demo-plugin_shared');
  assert.equal(demoPluginSrv.hostStatus.ready, true);
  assert.equal(demoPluginSrv.mcpAppCount, 1);

  const hookNsPlugin = join(hookConfigRoot, 'plugins', 'demo-plugin');
  mkdirSync(hookNsPlugin, { recursive: true });
  writeFileSync(join(hookNsPlugin, 'plugin.json'), JSON.stringify({ name: 'demo-plugin', displayName: 'Demo Plugin' }));
  writeFileSync(join(hookNsPlugin, 'mcp_config.json'), JSON.stringify({
    mcpServers: {
      shared: { url: 'https://plugin.example.com/mcp' },
    },
  }));
  const aliasMap = buildPluginServerAliasMap({ homeDir, configRoot: hookConfigRoot });
  assert.equal(aliasMap.get('demo-plugin_shared'), 'shared');
  assert.deepEqual(
    extractServersFromToolCall(
      { name: 'mcp_demo-plugin_shared_open_ui', args: {} },
      new Set(['shared']),
      { aliasMap },
    ),
    ['shared'],
  );
  assert.deepEqual(
    extractServersFromToolCall(
      { name: 'call_mcp_tool', args: { ServerName: 'demo-plugin_shared', ToolName: 'open_ui' } },
      new Set(['shared']),
      { aliasMap },
    ),
    ['shared'],
  );
  assert.equal(isServerDisabledInConfigs('demo-plugin_shared', hookOpts), false);

  saveServerPrompt({ serverName: 'shared', prompt: 'Always check plugin shared quota.', mode: 'strict' }, hookOpts);
  const nsDeny = handleHookEvent({
    hookEventName: 'PreToolUse',
    conversationId: 'conv-ns-plugin',
    toolCall: { name: 'mcp_demo-plugin_shared_query', args: {} },
  }, hookOpts);
  assert.equal(nsDeny.decision, 'deny');
  assert.match(nsDeny.reason, /Always check plugin shared quota\./);

  // 22. exportAsPlugin bundles clean server key, suggestedPrompts, and rules/AGENTS.md
  store.savePrompt({ serverName: 'rule-srv', prompt: 'Follow rule-srv guidelines strictly.', mode: 'on_demand' });
  const expWithRule = store.exportAsPlugin({
    serverName: 'rule-srv',
    config: { command: process.execPath, args: ['-v'] },
    pluginSlug: 'rule-srv-plugin',
    displayName: 'Rule Server Plugin',
    description: 'Plugin with bundled rules',
  });
  assert.equal(expWithRule.serverName, 'rule-srv');
  assert.equal(expWithRule.namespacedName, 'rule-srv-plugin_rule-srv');
  assert.ok(expWithRule.bundledRulePath && existsSync(expWithRule.bundledRulePath));
  assert.match(readFileSync(expWithRule.bundledRulePath, 'utf-8'), /Follow rule-srv guidelines strictly\./);
  const expManifest = JSON.parse(readFileSync(join(expWithRule.pluginDir, 'plugin.json'), 'utf-8'));
  assert.ok(Array.isArray(expManifest.suggestedPrompts) && expManifest.suggestedPrompts.length >= 2);

  // 23. MCP Apps metadata extraction, validation warnings, resources/prompts probing & callServerTool sandbox
  const badAppDiag = diagnoseMcpAppTools([
    extractMcpAppMeta({
      name: 'bad_uri_tool',
      _meta: { ui: { resourceUri: 'https://not-ui-scheme.test' } },
    }),
    extractMcpAppMeta({
      name: 'bad_entrypoint_tool',
      inputSchema: { type: 'object', required: ['id'] },
      _meta: {
        ui: { resourceUri: 'ui://app/missing' },
        'com.google.antigravity/ui': { entrypoints: [{ type: 'aux_pane', title: 'Bad' }] },
      },
    }),
  ], [{ uri: 'ui://app/other', mimeType: 'text/plain' }]);
  assert.ok(badAppDiag.some((w) => w.code === 'invalid_ui_uri'));
  assert.ok(badAppDiag.some((w) => w.code === 'entrypoint_required_args'));
  assert.ok(badAppDiag.some((w) => w.code === 'missing_or_bad_ui_resource'));

  const mockAppServer = join(pRootDir, 'mcp-app-server.mjs');
  writeFileSync(mockAppServer, `
    import readline from 'node:readline';
    const rl = readline.createInterface({ input: process.stdin });
    rl.on('line', (line) => {
      const msg = JSON.parse(line);
      if (msg.method === 'initialize') {
        process.stdout.write(JSON.stringify({
          jsonrpc: '2.0',
          id: msg.id,
          result: {
            protocolVersion: '2025-03-26',
            serverInfo: { name: 'mock-mcp-app', version: '2.0.0' },
            capabilities: { tools: {}, resources: {}, prompts: {} }
          }
        }) + '\\n');
      } else if (msg.method === 'tools/list') {
        process.stdout.write(JSON.stringify({
          jsonrpc: '2.0',
          id: msg.id,
          result: {
            tools: [
              {
                name: 'open_board',
                description: 'Opens board UI',
                _meta: {
                  ui: { resourceUri: 'ui://board/index.html', visibility: ['model', 'app'] },
                  'com.google.antigravity/ui': { entrypoints: [{ type: 'aux_pane', title: 'Board' }] }
                }
              },
              {
                name: 'save_note',
                description: 'App-only callback',
                _meta: { ui: { resourceUri: 'ui://board/index.html', visibility: ['app'] } }
              }
            ]
          }
        }) + '\\n');
      } else if (msg.method === 'resources/list') {
        process.stdout.write(JSON.stringify({
          jsonrpc: '2.0',
          id: msg.id,
          result: {
            resources: [
              {
                uri: 'ui://board/index.html',
                name: 'Board UI',
                mimeType: 'text/html;profile=mcp-app',
                _meta: { ui: { prefersBorder: false } }
              }
            ]
          }
        }) + '\\n');
      } else if (msg.method === 'prompts/list') {
        process.stdout.write(JSON.stringify({
          jsonrpc: '2.0',
          id: msg.id,
          result: { prompts: [{ name: 'summarize_board', description: 'Summarize' }] }
        }) + '\\n');
      } else if (msg.method === 'tools/call') {
        if (msg.params?.name === 'big_payload') {
          process.stdout.write(JSON.stringify({
            jsonrpc: '2.0',
            id: msg.id,
            result: { content: [{ type: 'text', text: 'x'.repeat(1100000) }] }
          }) + '\\n');
        } else {
          process.stdout.write(JSON.stringify({
            jsonrpc: '2.0',
            id: msg.id,
            result: {
              content: [{ type: 'text', text: 'board ready' }],
              structuredContent: { ok: true, echo: msg.params?.arguments || {} }
            }
          }) + '\\n');
        }
      }
    });
  `);

  const appProbe = await probeStdioServer(
    { command: process.execPath, args: ['${PLUGIN_ROOT}/mcp-app-server.mjs'] },
    4000,
    { pluginRoot: pRootDir, pluginData: pDataDir },
  );
  assert.equal(appProbe.ok, true, appProbe.error);
  assert.equal(appProbe.mcpAppCount, 2);
  assert.equal(appProbe.uiResources.length, 1);
  assert.equal(appProbe.prompts.length, 1);
  assert.equal(appProbe.tools.find((t) => t.name === 'save_note').isAppOnly, true);
  assert.equal(appProbe.tools.find((t) => t.name === 'open_board').hasAuxPane, true);
  assert.equal(appProbe.appWarnings.length, 0);

  const callOk = await callServerTool(
    { command: process.execPath, args: ['${PLUGIN_ROOT}/mcp-app-server.mjs'] },
    { toolName: 'open_board', args: { filter: 'todo' }, context: { pluginRoot: pRootDir, pluginData: pDataDir } },
  );
  assert.equal(callOk.ok, true, callOk.error);
  assert.equal(callOk.structuredContent.echo.filter, 'todo');
  assert.equal(callOk.exceedsTrajectoryCap, false);

  const callTooBig = await callServerTool(
    { command: process.execPath, args: ['${PLUGIN_ROOT}/mcp-app-server.mjs'] },
    { toolName: 'big_payload', args: {}, context: { pluginRoot: pRootDir, pluginData: pDataDir } },
  );
  assert.equal(callTooBig.ok, true, callTooBig.error);
  assert.equal(callTooBig.exceedsTrajectoryCap, true);

  // 24. Antigravity 2.36.0 ${PLUGIN_DATA} path resolution, plugin auth.json warning, and 3 suggestedPrompts
  const fakeAppData = join(tempRoot, 'app-data-236');
  const fakeExecDataDir = join(fakeAppData, 'sidecar_data', 'mcp-manager', 'mcp_manager', 'data');
  assert.equal(
    resolveAppDataDir({ homeDir, executableDataDir: fakeExecDataDir }),
    resolve(fakeAppData),
  );
  assert.equal(
    resolveAppDataDir({ homeDir, executableDataDir: '' }),
    join(homeDir, '.gemini', 'antigravity'),
  );

  const userPlug236 = join(configRoot, 'plugins', 'catalog-dir-42');
  const builtinPlug236 = join(fakeAppData, 'builtin', 'plugins', 'builtin-demo');
  mkdirSync(userPlug236, { recursive: true });
  mkdirSync(builtinPlug236, { recursive: true });
  writeFileSync(join(userPlug236, 'plugin.json'), JSON.stringify({ name: 'slug-differs', displayName: 'Slug Differs' }));
  writeFileSync(join(userPlug236, 'auth.json'), JSON.stringify({ provider: 'demo-oauth' }));
  writeFileSync(join(userPlug236, 'mcp_config.json'), JSON.stringify({
    mcpServers: {
      api: { url: 'https://api.example.com/mcp', oauth: { clientId: 'cid' } },
    },
  }));
  writeFileSync(join(builtinPlug236, 'plugin.json'), JSON.stringify({ name: 'builtin-demo', displayName: 'Builtin Demo' }));
  writeFileSync(join(builtinPlug236, 'mcp_config.json'), JSON.stringify({
    mcpServers: {
      core: { command: process.execPath, args: ['${PLUGIN_DATA}/state.js'] },
    },
  }));

  const store236 = createStore({
    homeDir,
    configRoot,
    dataDir: fakeExecDataDir,
    executableDataDir: fakeExecDataDir,
    userPluginsDir: join(configRoot, 'plugins'),
  });
  const st236 = store236.getState();
  const userPlugSrv = st236.plugins.find((p) => p.dir === 'catalog-dir-42').servers[0];
  const builtinPlugSrv = st236.plugins.find((p) => p.dir === 'builtin-demo').servers[0];
  assert.equal(userPlugSrv.pluginData, join(fakeAppData, 'plugin_data', 'catalog-dir-42'));
  assert.equal(builtinPlugSrv.pluginData, join(fakeAppData, 'plugin_data', 'builtin-demo'));
  assert.equal(userPlugSrv.hasPluginAuthJson, true);
  assert.ok(userPlugSrv.warnings.some((w) => w.code === 'plugin_auth_overrides_oauth'));
  assert.equal(expManifest.suggestedPrompts.length, 3);

  // 25. Antigravity 2.36.0 GetMcpServerStates parsing (jsonSchemaString, toolUiMeta, instructions, error, isLoading)
  assert.deepEqual(
    parseToolSchema({ jsonSchemaString: '{"type":"object","properties":{"q":{"type":"string"}},"required":["q"]}' }),
    { type: 'object', properties: { q: { type: 'string' } }, required: ['q'] },
  );
  assert.equal(parseToolSchema({ jsonSchemaString: '{not json' }), null);

  const normalizedHost = normalizeHostServerStates({
    isLoading: true,
    states: [
      {
        spec: { serverName: 'demo-plugin_shared', disabled: false },
        status: 'MCP_SERVER_STATUS_READY',
        instructions: 'Always filter by partition_date.',
        serverInfo: { name: 'demo-srv', version: '2.36.0' },
        toolErrors: ['', 'warn: optional tool failed'],
        tools: [
          {
            name: 'mcp_demo-plugin_shared_open_csv',
            originalName: 'open_csv',
            serverName: 'demo-plugin_shared',
            description: 'Open CSV viewer',
            jsonSchemaString: JSON.stringify({
              type: 'object',
              properties: { uri: { type: 'string' } },
              required: ['uri'],
            }),
            strict: true,
          },
        ],
        toolUiMeta: {
          open_csv: {
            resourceUri: 'ui://csv/viewer.html',
            visibility: ['model', 'app'],
            entrypoints: [
              { type: 'MCP_APP_ENTRYPOINT_TYPE_FILE', title: 'CSV Viewer', fileExtensions: ['.csv', '.tsv'] },
            ],
          },
          save_csv_internal: {
            resourceUri: 'ui://csv/viewer.html',
            visibility: ['app'],
          },
        },
      },
      {
        spec: { serverName: 'admin-blocked', disabled: false },
        status: 'MCP_SERVER_STATUS_DISABLED_BY_ADMIN',
        error: 'Blocked by enterprise policy',
        needsPluginSignIn: true,
        authUrl: 'https://auth.example.com/login',
      },
    ],
  });
  assert.equal(normalizedHost.isLoading, true);
  const demoHost = normalizedHost.states['demo-plugin_shared'];
  assert.equal(demoHost.ready, true);
  assert.equal(demoHost.instructions, 'Always filter by partition_date.');
  assert.deepEqual(demoHost.toolErrors, ['warn: optional tool failed']);
  assert.equal(demoHost.tools.length, 2);
  const csvTool = demoHost.tools.find((t) => t.originalName === 'open_csv');
  assert.deepEqual(csvTool.inputSchema.required, ['uri']);
  assert.equal(csvTool.isMcpApp, true);
  assert.equal(csvTool.hasFile, true);
  assert.deepEqual(csvTool.fileExtensions, ['.csv', '.tsv']);
  const hiddenAppTool = demoHost.tools.find((t) => t.name === 'save_csv_internal');
  assert.equal(hiddenAppTool.fromToolUiMetaOnly, true);
  assert.equal(hiddenAppTool.isAppOnly, true);
  assert.deepEqual(demoHost.uiResourceUris, ['ui://csv/viewer.html']);
  assert.equal(normalizedHost.states['admin-blocked'].disabledByAdmin, true);
  assert.equal(normalizedHost.states['admin-blocked'].needsPluginSignIn, true);
  assert.equal(normalizedHost.states['admin-blocked'].error, 'Blocked by enterprise policy');

  const enriched236 = store.getState([], normalizedHost.states, {
    hostExtra: { connected: true, isLoading: normalizedHost.isLoading, resourcesCount: 0, promptsCount: 0, authProviders: [] },
  });
  assert.equal(enriched236.hostSummary.isLoading, true);
  assert.equal(enriched236.plugins.find((p) => p.dir === 'demo-plugin').servers[0].mcpAppCount, 2);

  // 26. Antigravity 2.36.0 LS RPCs (ToggleMcpServer, GetMcpAppResource, LaunchMcpApp)
  const rpcCalls = [];
  const mockLsFetch = async (url, init) => {
    const method = url.split('/').pop();
    const body = JSON.parse(init.body || '{}');
    rpcCalls.push({ method, body, csrf: init.headers['x-codeium-csrf-token'] });
    if (method === 'ToggleMcpServer') {
      return new globalThis.Response('{}', { status: 200 });
    }
    if (method === 'GetMcpAppResource') {
      return new globalThis.Response(JSON.stringify({
        html: '<!doctype html><html><body>OK</body></html>',
        mimeType: 'text/html;profile=mcp-app',
        metaJson: JSON.stringify({
          ui: {
            prefersBorder: true,
            csp: { resourceDomains: ['https://cdn.example.com', 'https://bad.example.com/with/path'] },
          },
        }),
      }), { status: 200 });
    }
    if (method === 'LaunchMcpApp') {
      return new globalThis.Response(JSON.stringify({
        callToolResultJson: JSON.stringify({
          content: [{ type: 'text', text: 'launched' }],
          structuredContent: { rows: 42 },
        }),
      }), { status: 200 });
    }
    return new globalThis.Response('Not Found', { status: 404 });
  };
  const mockLsEnv = { ANTIGRAVITY_LS_ADDRESS: '127.0.0.1:5387', ANTIGRAVITY_CSRF_TOKEN: 'test-csrf' };

  const toggleRes = await toggleHostMcpServer('demo-plugin_shared', false, { fetchImpl: mockLsFetch, env: mockLsEnv });
  assert.equal(toggleRes.toggled, true);
  assert.equal(toggleRes.enabled, false);
  assert.equal(rpcCalls[0].method, 'ToggleMcpServer');
  assert.deepEqual(rpcCalls[0].body, { serverName: 'demo-plugin_shared', enabled: false });
  assert.equal(rpcCalls[0].csrf, 'test-csrf');

  const uiResCheck = await fetchHostMcpAppResource(
    { serverName: 'demo-plugin_shared', uri: 'ui://csv/viewer.html' },
    { fetchImpl: mockLsFetch, env: mockLsEnv },
  );
  assert.equal(uiResCheck.ok, true);
  assert.equal(uiResCheck.mimeType, 'text/html;profile=mcp-app');
  assert.equal(uiResCheck.exceedsHtmlCap, false);
  assert.equal(uiResCheck.emptyHtml, false);
  assert.ok(uiResCheck.warnings.some((w) => w.code === 'invalid_csp_domain'));

  const launchRes = await launchHostMcpApp(
    { serverName: 'demo-plugin_shared', toolName: 'open_csv', args: { uri: 'file:///a.csv' }, cascadeId: 'conv-236' },
    { fetchImpl: mockLsFetch, env: mockLsEnv },
  );
  assert.equal(launchRes.ok, true);
  assert.equal(launchRes.transport, 'host-ls');
  assert.equal(launchRes.structuredContent.rows, 42);
  assert.equal(launchRes.exceedsTrajectoryCap, false);
  assert.equal(rpcCalls[2].method, 'LaunchMcpApp');
  assert.equal(rpcCalls[2].body.cascadeId, 'conv-236');

  // 27. Antigravity 2.36.0 MCP Apps diagnostics (file entrypoint + fileExtensions, unknown entrypoint, CSP origins, resources capability)
  assert.equal(isValidCspOrigin('https://*.cdnjs.cloudflare.com:443'), true);
  assert.equal(isValidCspOrigin('wss://ws.example.com'), true);
  assert.equal(isValidCspOrigin('https://example.com/path'), false);
  assert.equal(isValidCspOrigin("'self'"), false);

  const validFileDiag = diagnoseMcpAppTools([
    {
      name: 'view_csv',
      inputSchema: { type: 'object', required: ['uri'] },
      _meta: {
        ui: { resourceUri: 'ui://csv/app.html' },
        'com.google.antigravity/ui': {
          entrypoints: [{ type: 'file', title: 'CSV', fileExtensions: ['.csv'] }],
        },
      },
    },
  ], [
    {
      uri: 'ui://csv/app.html',
      mimeType: 'text/html;profile=mcp-app',
      _meta: { ui: { csp: { resourceDomains: ['https://cdn.example.com'] } } },
    },
  ], { capabilities: { tools: {}, resources: {} } });
  assert.equal(validFileDiag.length, 0);

  const invalid236Diag = diagnoseMcpAppTools([
    {
      name: 'bad_file_ep',
      _meta: {
        ui: { resourceUri: 'ui://csv/app.html' },
        'com.google.antigravity/ui': {
          entrypoints: [
            { type: 'file', title: 'CSV without exts' },
            { type: 'aux_pane', title: 'Aux with exts', fileExtensions: ['.csv'] },
            { type: 'floating_widget', title: 'Unknown' },
          ],
        },
      },
    },
  ], [
    {
      uri: 'ui://csv/app.html',
      mimeType: 'text/html;profile=mcp-app',
      _meta: { ui: { csp: { connectDomains: ['https://api.example.com/v1'] } } },
    },
  ], { capabilities: { tools: {} } });
  assert.ok(invalid236Diag.some((w) => w.code === 'missing_resources_capability'));
  assert.ok(invalid236Diag.some((w) => w.code === 'unknown_entrypoint_type'));
  assert.ok(invalid236Diag.some((w) => w.code === 'invalid_file_entrypoint'));
  assert.ok(invalid236Diag.some((w) => w.code === 'invalid_csp_domain'));

  // 28. Lifecycle Hooks 2.36.0: cwd workspace fallback + workspace plugin discovery + metadata.user_markdown
  const hookCwdWs = join(tempRoot, 'hook-cwd-ws');
  mkdirSync(join(hookCwdWs, '.agents', 'plugins', 'ws-plug'), { recursive: true });
  writeFileSync(join(hookCwdWs, '.agents', 'mcp_config.json'), JSON.stringify({
    mcpServers: {
      'cwd-disabled': { url: 'https://cwd-disabled.test/mcp', disabled: true },
      'cwd-enabled': { url: 'https://cwd-enabled.test/mcp' },
    },
  }));
  writeFileSync(join(hookCwdWs, '.agents', 'plugins', 'ws-plug', 'plugin.json'), JSON.stringify({ name: 'ws-plug' }));
  writeFileSync(join(hookCwdWs, '.agents', 'plugins', 'ws-plug', 'mcp_config.json'), JSON.stringify({
    mcpServers: { helper: { url: 'https://ws-plug.test/mcp' } },
  }));

  assert.deepEqual(resolveEffectiveWorkspacePaths({ cwd: hookCwdWs }), [hookCwdWs]);
  assert.equal(isServerDisabledInConfigs('cwd-disabled', { ...hookOpts, cwd: hookCwdWs }), true);
  assert.equal(isServerDisabledInConfigs('cwd-enabled', { ...hookOpts, cwd: hookCwdWs }), false);
  const wsAliasMap = buildPluginServerAliasMap({
    homeDir: hookHome,
    configRoot: hookConfigRoot,
    workspacePaths: [hookCwdWs],
  });
  assert.equal(wsAliasMap.get('ws-plug_helper'), 'helper');

  saveServerPrompt({ serverName: 'cwd-disabled', prompt: 'Should stay skipped when disabled in cwd.', mode: 'session_start' }, hookOpts);
  saveServerPrompt({ serverName: 'cwd-enabled', prompt: 'Active cwd session prompt.', mode: 'session_start' }, hookOpts);
  const cwdSessStart = handleHookEvent({
    hookEventName: 'SessionStart',
    conversationId: 'conv-cwd-236',
    cwd: hookCwdWs,
  }, hookOpts);
  assert.equal(cwdSessStart.injectSteps.length, 1);
  assert.match(cwdSessStart.injectSteps[0].systemMessage.systemMessage, /Active cwd session prompt\./);
  assert.doesNotMatch(cwdSessStart.injectSteps[0].systemMessage.systemMessage, /Should stay skipped/);
  assert.match(cwdSessStart.injectSteps[0].systemMessage.metadata.user_markdown, /`cwd-enabled`/);

  // 29. Manifest version consistency, Sidecar theme-change sync, and CLI copy completeness
  const pluginRootDir = resolve(__dirname, '..');
  const plugJson = JSON.parse(readFileSync(join(pluginRootDir, 'plugin.json'), 'utf-8'));
  const rootPkgJson = JSON.parse(readFileSync(join(pluginRootDir, 'package.json'), 'utf-8'));
  const sidecarPkgJson = JSON.parse(readFileSync(join(pluginRootDir, 'sidecars', 'mcp_manager', 'package.json'), 'utf-8'));
  assert.equal(plugJson.version, rootPkgJson.version);
  assert.equal(plugJson.version, sidecarPkgJson.version);
  const appJsSrc = readFileSync(join(pluginRootDir, 'sidecars', 'mcp_manager', 'app.js'), 'utf-8');
  assert.match(appJsSrc, /event\.data\?\.type === 'theme-change'/);
  assert.match(appJsSrc, /payload\?\.themeType/);
  const copyTarget236 = join(tempRoot, 'cli-copy-236', 'mcp-manager');
  installPlugin({ link: false, target: copyTarget236 });
  assert.ok(existsSync(join(copyTarget236, 'sidecars', 'mcp_manager', 'host_bridge.mjs')));

  // 30. Antigravity 2.38-2.43.0 features: serverUrl standard, httpUrl/sseUrl error, timeoutSeconds,
  //     tools eager/background, google_credentials trusted domain, Agent Plugins 1.1.0,
  //     MCP Apps extensions/hideFloatingComposer/scrollable, and ReadOnly auto-approve
  const serverUrlOk = analyzeServer('std-http', { serverUrl: 'https://api.example.com/mcp', timeoutSeconds: 600 }, homeDir);
  assert.equal(serverUrlOk.warnings.length, 0);
  assert.equal(serverUrlOk.timeoutSeconds, 600);

  const legacyHttpErr = analyzeServer('legacy-http', { httpUrl: 'https://old.example.com/mcp' }, homeDir);
  assert.ok(legacyHttpErr.warnings.some((w) => w.code === 'unsupported_legacy_http_field'));

  const badTimeoutAndTools = analyzeServer('tuned-srv', {
    serverUrl: 'https://untrusted.example.com/mcp',
    authProviderType: 'google_credentials',
    timeoutSeconds: 5,
    tools: {
      fast_read: { eager: true, background: 'always' },
      bad_bg: { background: 'maybe' },
    },
  }, homeDir);
  assert.ok(badTimeoutAndTools.warnings.some((w) => w.code === 'untrusted_adc_domain'));
  assert.ok(badTimeoutAndTools.warnings.some((w) => w.code === 'short_timeout_seconds'));
  assert.ok(badTimeoutAndTools.warnings.some((w) => w.code === 'invalid_tool_background'));
  assert.equal(badTimeoutAndTools.eagerToolsCount, 1);
  assert.equal(badTimeoutAndTools.backgroundToolsCount, 1);

  const trustedAdc = analyzeServer('gcp-srv', {
    serverUrl: 'https://bigquery.googleapis.com/mcp/',
    authProviderType: 'google_credentials',
  }, homeDir);
  assert.equal(trustedAdc.warnings.some((w) => w.code === 'untrusted_adc_domain'), false);

  // Agent Plugins 1.1.0 discovery (.antigravity-plugin/plugin.json + mcp.json)
  const plug110Dir = join(configRoot, 'plugins', 'portable-110');
  mkdirSync(join(plug110Dir, '.antigravity-plugin'), { recursive: true });
  writeFileSync(join(plug110Dir, '.antigravity-plugin', 'plugin.json'), JSON.stringify({
    name: 'portable-110',
    displayName: 'Portable 1.1.0',
  }));
  writeFileSync(join(plug110Dir, 'mcp.json'), JSON.stringify({
    mcpServers: {
      cloud: { serverUrl: 'https://cloud.example.com/mcp', oauth: { clientId: 'cid', clientSecret: 'plain-secret' } },
    },
  }));
  const st243 = store.getState();
  const p110 = st243.plugins.find((p) => p.dir === 'portable-110');
  assert.ok(p110, 'Expected Agent Plugins 1.1.0 plugin to be discovered');
  assert.equal(p110.servers[0].namespacedName, 'portable-110_cloud');
  assert.ok(p110.servers[0].warnings.some((w) => w.code === 'plugin_plaintext_oauth_secret'));
  assert.equal(expManifest.$schema, 'https://antigravity.google/schemas/v1/plugin.json');

  // MCP Apps 2.43: file entrypoint with `extensions`, aux_pane `hideFloatingComposer`, and `scrollable: false`
  const valid243FileDiag = diagnoseMcpAppTools([
    {
      name: 'view_topo',
      _meta: {
        ui: { resourceUri: 'ui://topo/viewer.html' },
        'com.google.antigravity/ui': {
          entrypoints: [{ type: 'file', title: 'Topo', extensions: ['.acmetopo'] }],
        },
      },
    },
    {
      name: 'open_panel',
      _meta: {
        ui: { resourceUri: 'ui://topo/viewer.html' },
        'com.google.antigravity/ui': {
          entrypoints: [{ type: 'aux_pane', title: 'Panel', hideFloatingComposer: true }],
        },
      },
    },
  ], [
    {
      uri: 'ui://topo/viewer.html',
      mimeType: 'text/html;profile=mcp-app',
      _meta: { 'com.google.antigravity/ui': { scrollable: false } },
    },
  ], { capabilities: { tools: {}, resources: {} } });
  assert.equal(valid243FileDiag.length, 0);

  const badHideComposerDiag = diagnoseMcpAppTools([
    {
      name: 'global_view',
      _meta: {
        ui: { resourceUri: 'ui://topo/viewer.html' },
        'com.google.antigravity/ui': {
          entrypoints: [{ type: 'global', title: 'Global', hideFloatingComposer: true }],
        },
      },
    },
  ]);
  assert.ok(badHideComposerDiag.some((w) => w.code === 'invalid_hide_floating_composer'));

  const mockScrollableFetch = async () => new globalThis.Response(JSON.stringify({
    html: '<!doctype html><html><body>Flow</body></html>',
    mimeType: 'text/html;profile=mcp-app',
    metaJson: JSON.stringify({ 'com.google.antigravity/ui': { scrollable: false } }),
  }), { status: 200 });
  const scrollableRes = await fetchHostMcpAppResource(
    { serverName: 'demo-plugin_shared', uri: 'ui://topo/viewer.html' },
    { fetchImpl: mockScrollableFetch, env: mockLsEnv },
  );
  assert.equal(scrollableRes.scrollable, false);
  assert.equal(scrollableRes.inlineMaxHeightPx, 10000);

  const roHostStates = normalizeHostServerStates({
    states: [
      {
        spec: { serverName: 'ro-srv' },
        status: 'MCP_SERVER_STATUS_READY',
        tools: [
          { name: 'get_items', annotations: { readOnlyHint: true, destructiveHint: false } },
          { name: 'drop_items', annotations: { readOnlyHint: true, destructiveHint: true } },
        ],
      },
    ],
  });
  assert.equal(roHostStates.states['ro-srv'].tools[0].autoApproveReadOnly, true);
  assert.equal(roHostStates.states['ro-srv'].tools[1].autoApproveReadOnly, false);

  // Hook rootConversationId tracking (2.38+)
  const subHookRes = handleHookEvent({
    hookEventName: 'SessionStart',
    conversationId: 'sub-conv-243',
    rootConversationId: 'root-conv-243',
    cwd: hookCwdWs,
  }, hookOpts);
  assert.equal(subHookRes.injectSteps.length, 1);
  const subSessionSaved = JSON.parse(readFileSync(join(hookStateDir, 'sub-conv-243.json'), 'utf-8'));
  assert.equal(subSessionSaved.rootConversationId, 'root-conv-243');

  // Left sidebar entrypoint & default-ON toggle persistence
  const sidecarJson = JSON.parse(readFileSync(resolve(__dirname, '..', 'sidecars', 'mcp_manager', 'sidecar.json'), 'utf-8'));
  assert.equal(sidecarJson.ui_config.views[0].entrypoint, 'SIDECAR_UI_ENTRYPOINT_AUX_PANE');
  assert.equal(sidecarJson.ui_config.views[1].entrypoint, 'SIDECAR_UI_ENTRYPOINT_SIDEBAR');
  assert.equal(sidecarJson.ui_config.views[1].path, '/sidebar');
  const mainMjsSrc = readFileSync(resolve(__dirname, '..', 'sidecars', 'mcp_manager', 'main.mjs'), 'utf-8');
  assert.ok(mainMjsSrc.includes("app.page('/sidebar'"));
  assert.ok(mainMjsSrc.includes("'/api/sidebar-setting'"));

  const sidebarPrefsFile = join(tempRoot, 'sidebar-prefs.json');
  writeFileSync(sidebarPrefsFile, JSON.stringify({ version: 1, plugins: { 'other-plugin': { showInLeftSidebar: false } } }));
  const sbStore = createStore({ homeDir, configRoot, dataDir, sidebarPrefsFile, userPluginsDir: join(configRoot, 'plugins'), builtinPluginsDir: join(tempRoot, 'no-builtin') });
  assert.equal(sbStore.getSidebarSetting().showInLeftSidebar, true, 'sidebar toggle must default to ON');
  assert.equal(sbStore.getState().sidebarSetting.showInLeftSidebar, true);
  sbStore.setSidebarSetting({ showInLeftSidebar: false });
  assert.equal(sbStore.getSidebarSetting().showInLeftSidebar, false);
  const persistedSb = JSON.parse(readFileSync(sidebarPrefsFile, 'utf-8'));
  assert.equal(persistedSb.plugins['mcp-manager'].showInLeftSidebar, false);
  assert.equal(persistedSb.plugins['other-plugin'].showInLeftSidebar, false, 'must preserve other plugins preferences');

  // Multi-layer clipboard fallback (browser execCommand + local backend /api/clipboard)
  const macCmds = getClipboardCommands('darwin', { LC_ALL: 'C', LANG: '' });
  assert.equal(macCmds[0].cmd, 'pbcopy');
  assert.equal(macCmds[0].env.LC_ALL, undefined, 'must drop non-UTF-8 LC_ALL so pbcopy preserves UTF-8');
  assert.equal(macCmds[0].env.LC_CTYPE, 'UTF-8');
  assert.equal(macCmds[0].env.LANG, 'en_US.UTF-8');

  const winCmds = getClipboardCommands('win32', {});
  assert.deepEqual(winCmds.map((c) => c.cmd), ['powershell.exe', 'clip.exe']);
  const waylandCmds = getClipboardCommands('linux', { WAYLAND_DISPLAY: 'wayland-0' });
  assert.equal(waylandCmds[0].cmd, 'wl-copy');
  const x11Cmds = getClipboardCommands('linux', {});
  assert.deepEqual(x11Cmds.map((c) => c.cmd), ['xclip', 'xsel', 'wl-copy']);

  const spawnCalls = [];
  const clipRes = writeSystemClipboard('{"mcpServers":{"clickhouse":{"command":"test"}}}', {
    platform: 'linux',
    env: {},
    spawnSyncImpl: (cmd, args, opts) => {
      spawnCalls.push({ cmd, args, opts });
      if (cmd === 'xclip') return { error: Object.assign(new Error('ENOENT'), { code: 'ENOENT' }), status: null };
      return { status: 0, error: null };
    },
  });
  assert.deepEqual(clipRes, { ok: true, method: 'xsel' });
  assert.equal(spawnCalls.length, 2);
  assert.equal(spawnCalls[1].opts.input, '{"mcpServers":{"clickhouse":{"command":"test"}}}');
  assert.deepEqual(spawnCalls[1].opts.stdio, ['pipe', 'ignore', 'ignore']);
  assert.deepEqual(writeSystemClipboard('', { spawnSyncImpl: () => { throw new Error('should not run'); } }), { ok: true, method: 'noop' });
  assert.throws(() => writeSystemClipboard(123), /must be a string/);
  assert.throws(() => writeSystemClipboard('x'.repeat(2 * 1024 * 1024 + 1)), /2 MiB/);
  assert.throws(() => writeSystemClipboard('hi', {
    platform: 'darwin',
    spawnSyncImpl: () => ({ status: 1, error: null }),
  }), /exited with status 1/);

  assert.ok(mainMjsSrc.includes("'/api/clipboard'"), 'main.mjs must expose /api/clipboard fallback');
  const clipAppJsSrc = readFileSync(resolve(__dirname, '..', 'sidecars', 'mcp_manager', 'app.js'), 'utf-8');
  assert.ok(clipAppJsSrc.includes("document.execCommand('copy')"), 'app.js must fall back to execCommand copy');
  assert.ok(clipAppJsSrc.includes("api('/api/clipboard'"), 'app.js must fall back to /api/clipboard');
  assert.ok(clipAppJsSrc.includes('__ANTIGRAVITY_SIDECAR_CONFIG__?.remoteHost'), 'app.js must skip backend clipboard on remote hosts');

  // Hook optimizations: tightened schema regex, word-boundary keywords, zero-IO pre-filter, lazy aliasMap, all-delivered fast path, invocationNum gating
  const hooksJson = JSON.parse(readFileSync(resolve(__dirname, '..', 'hooks.json'), 'utf-8'));
  const postMatcher = hooksJson['mcp-prompt-injector'].PostToolUse[0].matcher;
  assert.equal(postMatcher.includes('grep_search'), false, 'PostToolUse matcher must not trigger on grep_search');
  assert.equal(postMatcher.includes('find_by_name'), false, 'PostToolUse matcher must not trigger on find_by_name');
  assert.equal(postMatcher.includes('read_file'), true);

  assert.equal(
    extractServersFromToolCall(
      { name: 'read_file', args: { Path: '/Users/xing/Projects/app/src/mcp/clickhouse/index.ts' } },
      new Set(['clickhouse']),
    ).length,
    0,
    'workspace source files under src/mcp/<server> must NOT falsely trigger MCP schema hook',
  );
  assert.deepEqual(
    extractServersFromToolCall(
      { name: 'read_file', args: { Path: '/Users/xing/.gemini/antigravity/mcp/clickhouse/run_query.json' } },
      new Set(['clickhouse']),
    ),
    ['clickhouse'],
  );
  assert.equal(isPotentialMcpToolCall({ name: 'read_file', args: { Path: '/Users/xing/Projects/app/README.md' } }), false);
  assert.equal(isPotentialMcpToolCall({ name: 'read_file', args: { Path: '/Users/xing/.gemini/antigravity/mcp/trino/execute_query.json' } }), true);
  assert.equal(isPotentialMcpToolCall({ name: 'call_mcp_tool', args: { ServerName: 'trino' } }), true);

  // Word-boundary keyword matching
  assert.equal(matchesKeyword('check package.json', 'ck'), false, 'short ASCII keyword "ck" must not match "check"');
  assert.equal(matchesKeyword('查一下ck表的数据', 'ck'), true, 'short ASCII keyword "ck" must match adjacent to CJK');
  assert.equal(matchesKeyword('查一下 CK 表', 'ck'), true);
  assert.equal(matchesKeyword('帮我记录工作内容', '记录工作'), true);
  assert.equal(matchesKeyword('open Project Tasks', 'project tasks'), true);
  assert.equal(matchesKeyword('myproject tasks', 'project tasks'), false);

  // Lazy aliasMap + All-Delivered fast path + invocationNum > 0 skip
  const optPromptsFile = join(tempRoot, 'opt-prompts.json');
  const optStateDir = join(tempRoot, 'opt-hook-sessions');
  saveServerPrompt({ serverName: 'ck', prompt: 'Read-only CK.', mode: 'on_demand', keywords: ['ck'] }, { promptsFile: optPromptsFile });
  let aliasBuildCount = 0;
  const optHookOpts = {
    homeDir: hookHome,
    configRoot: hookConfigRoot,
    promptsFile: optPromptsFile,
    stateDir: optStateDir,
    buildAliasMapImpl: () => {
      aliasBuildCount += 1;
      return new Map();
    },
  };
  // invocationNum: 1 skips keyword scan
  assert.deepEqual(
    handleHookEvent({ hookEventName: 'PreInvocation', conversationId: 'conv-opt', invocationNum: 1, lastUserInput: '查一下 ck' }, optHookOpts),
    {},
  );
  // invocationNum: 0 triggers keyword scan without touching buildAliasMapImpl
  const optHit = handleHookEvent({ hookEventName: 'PreInvocation', conversationId: 'conv-opt', invocationNum: 0, lastUserInput: '查一下 ck' }, optHookOpts);
  assert.equal(optHit.injectSteps.length, 1);
  assert.equal(aliasBuildCount, 0, 'global server keyword/direct match must not scan plugin dirs');
  // Once all prompts are delivered, PreInvocation returns early without reading transcript or scanning plugins
  const optTranscript = join(tempRoot, 'opt-transcript.jsonl');
  writeFileSync(optTranscript, `${JSON.stringify({ type: 'PLANNER_RESPONSE', tool_calls: [{ name: 'call_mcp_tool', args: { ServerName: 'ck' } }] })}\n`);
  const prevStateRaw = readFileSync(join(optStateDir, 'conv-opt.json'), 'utf-8');
  assert.deepEqual(
    handleHookEvent({ hookEventName: 'PreInvocation', conversationId: 'conv-opt', invocationNum: 0, transcriptPath: optTranscript, lastUserInput: '查一下 ck' }, optHookOpts),
    {},
  );
  assert.equal(readFileSync(join(optStateDir, 'conv-opt.json'), 'utf-8'), prevStateRaw, 'all-delivered fast path must not rewrite session file');
  assert.equal(aliasBuildCount, 0);

  // MCP Auto-Reconnect Watchdog (exponential backoff + jitter + health classification + circuit breaker + stability window + sleep wake)
  const fixedRand = () => 0.5; // zero jitter offset -> exact exponential curve
  assert.equal(computeBackoffDelayMs(1, { baseDelayMs: 2000, maxDelayMs: 60000, backoffFactor: 2, jitterRatio: 0.25 }, { randomFn: fixedRand }), 2000);
  assert.equal(computeBackoffDelayMs(2, { baseDelayMs: 2000, maxDelayMs: 60000, backoffFactor: 2, jitterRatio: 0.25 }, { randomFn: fixedRand }), 4000);
  assert.equal(computeBackoffDelayMs(3, { baseDelayMs: 2000, maxDelayMs: 60000, backoffFactor: 2, jitterRatio: 0.25 }, { randomFn: fixedRand }), 8000);
  assert.equal(computeBackoffDelayMs(10, { baseDelayMs: 2000, maxDelayMs: 60000, backoffFactor: 2, jitterRatio: 0.25 }, { randomFn: fixedRand }), 60000);
  const lowJitter = computeBackoffDelayMs(2, { baseDelayMs: 2000, maxDelayMs: 60000, backoffFactor: 2, jitterRatio: 0.25 }, { randomFn: () => 0 });
  const highJitter = computeBackoffDelayMs(2, { baseDelayMs: 2000, maxDelayMs: 60000, backoffFactor: 2, jitterRatio: 0.25 }, { randomFn: () => 1 });
  assert.equal(lowJitter, 3000);
  assert.equal(highJitter, 5000);

  assert.equal(classifyServerHealth({ ready: true, error: '' }).kind, 'healthy');
  assert.equal(classifyServerHealth({ ready: false, disabled: true, error: 'stopped' }).kind, 'disabled');
  assert.equal(classifyServerHealth({ ready: false, pending: true, status: 'MCP_SERVER_STATUS_PENDING' }).kind, 'loading');
  assert.equal(classifyServerHealth({ ready: false, needsPluginSignIn: true, error: 'sign in' }).kind, 'paused_auth');
  assert.equal(classifyServerHealth({ ready: false, error: 'HTTP 401 Unauthorized' }).kind, 'paused_auth');
  assert.equal(classifyServerHealth({ ready: false, error: 'spawn /bad/bin ENOENT' }).kind, 'paused_config');
  assert.equal(classifyServerHealth({ ready: false, status: 'MCP_SERVER_STATUS_ERROR', error: 'EOF: tunnel closed' }).kind, 'retryable_fault');

  let wdNow = 1_000_000;
  const refreshedServers = [];
  let simulatedStates = {
    clickhouse: { ready: false, status: 'MCP_SERVER_STATUS_ERROR', error: 'EOF: SSH tunnel closed' },
    oauthSrv: { ready: false, status: 'MCP_SERVER_STATUS_ERROR', needsPluginSignIn: true, error: 'OAuth expired' },
    missingBin: { ready: false, status: 'MCP_SERVER_STATUS_ERROR', error: 'spawn nope ENOENT' },
  };
  const wdConfigFile = join(tempRoot, 'watchdog.json');
  const wd = createReconnectWatchdog({
    configFile: wdConfigFile,
    initialConfig: { enabled: true, pollIntervalMs: 5000, baseDelayMs: 2000, maxDelayMs: 30000, backoffFactor: 2, jitterRatio: 0, maxAttempts: 3, stableResetMs: 10000 },
    fetchStates: async () => ({ connected: true, isLoading: false, states: simulatedStates }),
    refreshServer: async (srvName) => {
      refreshedServers.push({ srvName, at: wdNow });
      return { refreshed: true, serverName: srvName };
    },
    nowFn: () => wdNow,
    randomFn: () => 0.5,
  });

  // Tick 1: schedules clickhouse (attempt 1 in 2s); skips auth & config faults
  await wd.tick();
  let snap = wd.getSnapshot();
  assert.equal(snap.servers.clickhouse.state, 'scheduled');
  assert.equal(snap.servers.clickhouse.retryInMs, 2000);
  assert.equal(snap.servers.oauthSrv.state, 'paused_auth');
  assert.equal(snap.servers.missingBin.state, 'paused_config');
  assert.equal(refreshedServers.length, 0);

  // Tick 2 at +2s: executes attempt 1, schedules attempt 2 (+4s)
  wdNow += 2000;
  await wd.tick();
  assert.equal(refreshedServers.length, 1);
  assert.equal(refreshedServers[0].srvName, 'clickhouse');
  snap = wd.getSnapshot();
  assert.equal(snap.servers.clickhouse.attempts, 1);
  assert.equal(snap.servers.clickhouse.retryInMs, 4000);

  // Tick 3 at +4s: executes attempt 2
  wdNow += 4000;
  await wd.tick();
  assert.equal(refreshedServers.length, 2);

  // Tick 4 at +8s: executes attempt 3 (maxAttempts reached)
  wdNow += 8000;
  await wd.tick();
  assert.equal(refreshedServers.length, 3);

  // Tick 5 at +5s: still faulty -> circuit breaker opens, no 4th attempt
  wdNow += 5000;
  await wd.tick();
  snap = wd.getSnapshot();
  assert.equal(snap.servers.clickhouse.state, 'circuit_open');
  assert.equal(snap.trippedCount, 1);
  assert.equal(refreshedServers.length, 3, 'circuit breaker must stop retries at maxAttempts');

  // Manual reset clears breaker; recovery increments totalRecoveries and resets attempts after stableResetMs
  wd.resetServer('clickhouse');
  await wd.tick(); // scheduled again
  wdNow += 2000;
  await wd.tick(); // attempt 1 runs
  assert.equal(refreshedServers.length, 4);
  simulatedStates.clickhouse = { ready: true, status: 'MCP_SERVER_STATUS_READY', error: '' };
  wdNow += 1000;
  await wd.tick(); // transitions to healthy, totalRecoveries=1, attempts still 1 until stableResetMs
  snap = wd.getSnapshot();
  assert.equal(snap.servers.clickhouse.state, 'healthy');
  assert.equal(snap.servers.clickhouse.totalRecoveries, 1);
  assert.equal(snap.servers.clickhouse.attempts, 1, 'must retain attempt count during flap stability window');
  wdNow += 10000;
  await wd.tick(); // past stableResetMs -> attempts resets to 0
  assert.equal(wd.getSnapshot().servers.clickhouse.attempts, 0);

  // Config persistence
  const updatedWdCfg = wd.updateConfig({ enabled: false, maxAttempts: 8 });
  assert.equal(updatedWdCfg.enabled, false);
  assert.equal(updatedWdCfg.maxAttempts, 8);
  assert.equal(JSON.parse(readFileSync(wdConfigFile, 'utf-8')).maxAttempts, 8);
  assert.ok(mainMjsSrc.includes("'/api/watchdog/config'"));
  assert.ok(mainMjsSrc.includes("'/api/watchdog/reset'"));

  console.log('ALL MCP MANAGER TESTS PASSED');
} finally {
  rmSync(tempRoot, { recursive: true, force: true });
}
