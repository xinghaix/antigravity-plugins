import assert from 'node:assert/strict';
import {
  chmodSync,
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  detectAgyCli,
  getMonorepoStatus,
  installPlugins,
  listPlugins,
  runDoctor,
  uninstallPlugins,
} from '../scripts/cli.mjs';
import { runChecks } from '../scripts/check-all.mjs';
import { scaffoldPlugin } from '../scripts/new-plugin.mjs';
import { packageRelease } from '../scripts/package-release.mjs';
import { buildRegistry, scanPlugins } from '../scripts/sync-registry.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const MONOREPO_ROOT = resolve(__dirname, '..');
const tempRoot = mkdtempSync(join(tmpdir(), 'ag-plugins-monorepo-test-'));

try {
  // 1. Registry scan verification
  const reg = buildRegistry(MONOREPO_ROOT);
  assert.ok(reg.plugins.some((p) => p.id === 'mcp-manager'));
  assert.ok(reg.plugins.some((p) => p.id === 'mattpocock-skills'));
  assert.ok(reg.plugins.some((p) => p.id === 'antigravity-context-viewer'));

  // 2. Selective install (--link and --copy) + third-party preservation + uninstall
  const fakeHome = join(tempRoot, 'home');
  const thirdPartyDir = join(fakeHome, '.gemini', 'config', 'plugins', 'some-third-party-plugin');
  mkdirSync(thirdPartyDir, { recursive: true });

  // Selective install mcp-manager (--link)
  const linkRes = installPlugins(['mcp-manager'], { link: true, rootDir: MONOREPO_ROOT, home: fakeHome });
  assert.equal(linkRes.length, 1);
  assert.equal(linkRes[0].mode, 'link');
  assert.equal(lstatSync(linkRes[0].target).isSymbolicLink(), true);
  assert.equal(realpathSync(linkRes[0].target), realpathSync(join(MONOREPO_ROOT, 'plugins', 'mcp-manager')));
  assert.equal(existsSync(join(fakeHome, '.gemini', 'config', 'plugins', 'mattpocock-skills')), false);

  // Selective install mattpocock-skills (--copy, excluding tests/)
  const copyRes = installPlugins(['mattpocock-skills'], { link: false, rootDir: MONOREPO_ROOT, home: fakeHome });
  assert.equal(copyRes[0].mode, 'copy');
  assert.ok(existsSync(join(copyRes[0].target, 'plugin.json')));
  assert.equal(existsSync(join(copyRes[0].target, 'tests')), false);

  const listed = listPlugins({ rootDir: MONOREPO_ROOT, home: fakeHome });
  assert.equal(listed.find((p) => p.id === 'mcp-manager')?.installMode, 'linked-monorepo');
  assert.equal(listed.find((p) => p.id === 'mattpocock-skills')?.installMode, 'copy');

  // Selective install mcp-manager (--copy) includes hooks.json and hooks/
  const mcpCopyRes = installPlugins(['mcp-manager'], { link: false, rootDir: MONOREPO_ROOT, home: fakeHome });
  assert.equal(mcpCopyRes[0].mode, 'copy');
  assert.ok(existsSync(join(mcpCopyRes[0].target, 'hooks.json')));
  assert.ok(existsSync(join(mcpCopyRes[0].target, 'hooks', 'mcp_prompt_hook.mjs')));

  const status = getMonorepoStatus({ rootDir: MONOREPO_ROOT, home: fakeHome });
  assert.equal(status.plugins.length >= 2, true);

  // Install all (--link)
  const allRes = installPlugins([], { all: true, link: true, rootDir: MONOREPO_ROOT, home: fakeHome });
  assert.equal(allRes.length >= 2, true);

  // Uninstall all monorepo plugins (must preserve third-party plugins!)
  const unRes = uninstallPlugins([], { all: true, rootDir: MONOREPO_ROOT, home: fakeHome });
  assert.equal(unRes.every((r) => r.removed), true);
  assert.equal(existsSync(thirdPartyDir), true, 'Third-party plugin dir must NOT be removed');

  // 3. New plugin scaffolding (--ui) + check-all verification in isolated copy
  const mockRepo = join(tempRoot, 'mock-monorepo');
  cpSync(join(MONOREPO_ROOT, 'package.json'), join(mockRepo, 'package.json'));
  cpSync(join(MONOREPO_ROOT, 'scripts'), join(mockRepo, 'scripts'), { recursive: true });
  cpSync(join(MONOREPO_ROOT, 'tests'), join(mockRepo, 'tests'), { recursive: true });
  mkdirSync(join(mockRepo, 'plugins'), { recursive: true });
  cpSync(join(MONOREPO_ROOT, 'plugins', 'mcp-manager'), join(mockRepo, 'plugins', 'mcp-manager'), { recursive: true });

  const scaff = scaffoldPlugin({
    pluginId: 'prompt-vault',
    displayName: 'Prompt Vault',
    description: 'Manage reusable prompts visually.',
    withUi: true,
    rootDir: mockRepo,
  });
  assert.ok(existsSync(join(scaff.pluginDir, 'plugin.json')));
  assert.ok(existsSync(join(scaff.pluginDir, 'sidecars', 'prompt_vault', 'sidecar.json')));
  const scaffAppJs = readFileSync(join(scaff.pluginDir, 'sidecars', 'prompt_vault', 'app.js'), 'utf-8');
  assert.ok(scaffAppJs.includes("theme-change"), 'Scaffold --ui app.js must listen for theme-change');
  assert.ok(scaffAppJs.includes('payload?.themeType'), 'Scaffold --ui app.js must read payload.themeType');
  assert.ok(scaffAppJs.includes('dataset.theme'), 'Scaffold --ui app.js must sync :root[data-theme]');
  const checkRes = runChecks(mockRepo, { checkRegistry: true, runAgyValidate: false });
  assert.equal(checkRes.pluginsCount, 2);

  // 4. Release packaging verification (full + single-plugin isolation, immune to CI GITHUB_REF_NAME)
  const packRes = packageRelease(mockRepo, { refName: '' });
  assert.ok(packRes.archives.includes('mcp-manager.tar.gz'));
  assert.ok(packRes.archives.includes('prompt-vault.zip'));
  assert.ok(existsSync(join(packRes.outDir, 'SHA256SUMS.txt')));
  assert.ok(existsSync(join(packRes.outDir, 'RELEASE_BODY.md')));

  const mcpManifest = JSON.parse(readFileSync(join(MONOREPO_ROOT, 'plugins', 'mcp-manager', 'plugin.json'), 'utf-8'));
  const mcpVer = mcpManifest.version;

  const singlePack = packageRelease(mockRepo, { pluginId: 'mcp-manager', refName: '' });
  assert.equal(singlePack.pluginId, 'mcp-manager');
  assert.equal(singlePack.pluginCount, 1);
  assert.deepEqual(singlePack.archives.sort(), [
    `mcp-manager-v${mcpVer}.tar.gz`,
    `mcp-manager-v${mcpVer}.zip`,
    'mcp-manager.tar.gz',
    'mcp-manager.zip',
  ]);
  assert.equal(existsSync(join(singlePack.outDir, 'prompt-vault.zip')), false);
  assert.equal(existsSync(join(singlePack.outDir, 'antigravity-plugins-bundle-v1.0.0.zip')), false);

  const tagPack = packageRelease(mockRepo, { refName: `mcp-manager-v${mcpVer}` });
  assert.equal(tagPack.pluginId, 'mcp-manager');
  assert.equal(tagPack.pluginCount, 1);

  // 5. __pycache__ / *.pyc exclusion in both --copy install and packageRelease
  const pycacheDir = join(mockRepo, 'plugins', 'mcp-manager', '__pycache__');
  mkdirSync(pycacheDir, { recursive: true });
  writeFileSync(join(pycacheDir, 'junk.pyc'), 'compiled-bytecode');

  const pyCopyHome = join(tempRoot, 'py-copy-home');
  const pyCopyRes = installPlugins(['mcp-manager'], { link: false, rootDir: mockRepo, home: pyCopyHome });
  assert.equal(existsSync(join(pyCopyRes[0].target, '__pycache__')), false, '__copy must exclude __pycache__');

  const pyPackRes = packageRelease(mockRepo, { pluginId: 'mcp-manager', refName: '' });
  const zipRaw = readFileSync(join(pyPackRes.outDir, 'mcp-manager.zip'));
  assert.equal(zipRaw.includes(Buffer.from('junk.pyc')), false, 'packageRelease zip must exclude *.pyc files');

  // 6. runDoctor environment & config.json diagnostics + linked-other check
  const doctorHome = join(tempRoot, 'doctor-home');
  installPlugins([], { all: true, link: true, rootDir: MONOREPO_ROOT, home: doctorHome });

  const externalPluginDir = join(tempRoot, 'external-plugin-target');
  mkdirSync(externalPluginDir, { recursive: true });
  const mcpInstalledPath = join(doctorHome, '.gemini', 'config', 'plugins', 'mcp-manager');
  rmSync(mcpInstalledPath, { recursive: true, force: true });
  symlinkSync(externalPluginDir, mcpInstalledPath, process.platform === 'win32' ? 'junction' : 'dir');

  mkdirSync(join(doctorHome, '.gemini', 'config'), { recursive: true });
  writeFileSync(
    join(doctorHome, '.gemini', 'config', 'config.json'),
    JSON.stringify({ plugins: { 'mattpocock-skills': { enabled: false } } }),
  );

  const mockAppBundle = join(tempRoot, 'Antigravity.app');
  mkdirSync(join(mockAppBundle, 'Contents'), { recursive: true });
  writeFileSync(
    join(mockAppBundle, 'Contents', 'Info.plist'),
    '<?xml version="1.0"?><plist version="1.0"><dict><key>CFBundleShortVersionString</key><string>2.34.0</string></dict></plist>',
  );

  const mockBinDir = join(tempRoot, 'mock-bin');
  mkdirSync(mockBinDir, { recursive: true });
  const mockAgyPath = join(mockBinDir, process.platform === 'win32' ? 'agy.exe' : 'agy');
  writeFileSync(mockAgyPath, '#!/bin/sh\necho ok\n');

  const docReportWithAgy = runDoctor({
    rootDir: MONOREPO_ROOT,
    home: doctorHome,
    platform: process.platform,
    appPath: mockAppBundle,
    envPath: mockBinDir,
  });
  assert.equal(docReportWithAgy.nodeOk, true);
  assert.equal(docReportWithAgy.antigravity.found, true);
  assert.equal(docReportWithAgy.antigravity.version, '2.34.0');
  assert.equal(docReportWithAgy.agyCli.found, true);
  assert.equal(docReportWithAgy.agyCli.path, mockAgyPath);
  assert.equal(docReportWithAgy.plugins.find((p) => p.id === 'mattpocock-skills')?.enabled, false);
  assert.equal(docReportWithAgy.plugins.find((p) => p.id === 'antigravity-context-viewer')?.enabled, true);
  assert.ok(docReportWithAgy.warnings.some((w) => w.code === 'plugin_disabled' && w.pluginId === 'mattpocock-skills'));
  assert.ok(docReportWithAgy.warnings.some((w) => w.code === 'linked_other' && w.pluginId === 'mcp-manager'));

  const docReportNoAgy = runDoctor({
    rootDir: MONOREPO_ROOT,
    home: join(tempRoot, 'empty-home'),
    platform: 'linux',
    envPath: '',
  });
  assert.equal(docReportNoAgy.agyCli.found, false);
  assert.ok(docReportNoAgy.hints.some((h) => h.code === 'agy_not_in_path'));

  // 7. detectAgyCli macOS Gemini.app/Contents/Helpers discovery (system + user) & non-darwin isolation
  const darwinEmptyHome = join(tempRoot, 'darwin-empty-home');
  const mockSystemApps = join(tempRoot, 'mock-system-apps');
  const mockSystemHelpers = join(mockSystemApps, 'Gemini.app', 'Contents', 'Helpers');
  mkdirSync(mockSystemHelpers, { recursive: true });
  const mockSystemAgy = join(mockSystemHelpers, 'agy');
  writeFileSync(mockSystemAgy, '#!/bin/sh\necho system-agy\n');

  const darwinSystemFound = detectAgyCli({
    envPath: '',
    home: darwinEmptyHome,
    platform: 'darwin',
    systemAppsDir: mockSystemApps,
  });
  assert.equal(darwinSystemFound.found, true);
  assert.equal(darwinSystemFound.path, mockSystemAgy);

  const mockDarwinUserHome = join(tempRoot, 'darwin-user-home');
  const mockUserHelpers = join(mockDarwinUserHome, 'Applications', 'Gemini.app', 'Contents', 'Helpers');
  mkdirSync(mockUserHelpers, { recursive: true });
  const mockUserAgy = join(mockUserHelpers, 'agy');
  writeFileSync(mockUserAgy, '#!/bin/sh\necho user-agy\n');

  const darwinUserFound = detectAgyCli({
    envPath: '',
    home: mockDarwinUserHome,
    platform: 'darwin',
    systemAppsDir: join(tempRoot, 'nonexistent-system-apps'),
  });
  assert.equal(darwinUserFound.found, true);
  assert.equal(darwinUserFound.path, mockUserAgy);

  // PATH takes precedence over Gemini.app/Contents/Helpers
  const darwinPathBin = join(tempRoot, 'darwin-path-bin');
  mkdirSync(darwinPathBin, { recursive: true });
  const darwinPathAgy = join(darwinPathBin, 'agy');
  writeFileSync(darwinPathAgy, '#!/bin/sh\necho path-agy\n');
  const darwinPathFound = detectAgyCli({
    envPath: [darwinPathBin],
    home: mockDarwinUserHome,
    platform: 'darwin',
    systemAppsDir: mockSystemApps,
  });
  assert.equal(darwinPathFound.found, true);
  assert.equal(darwinPathFound.path, darwinPathAgy);

  const darwinDelimitedPathFound = detectAgyCli({
    envPath: `${join(tempRoot, 'nonexistent-path-bin')}${delimiter}${darwinPathBin}`,
    pathDelimiter: delimiter,
    home: mockDarwinUserHome,
    platform: 'darwin',
    systemAppsDir: mockSystemApps,
  });
  assert.equal(darwinDelimitedPathFound.found, true);
  assert.equal(darwinDelimitedPathFound.path, darwinPathAgy);

  // Non-darwin platforms must NOT search Gemini.app/Contents/Helpers
  const linuxNoGeminiApp = detectAgyCli({
    envPath: '',
    home: mockDarwinUserHome,
    platform: 'linux',
    systemAppsDir: mockSystemApps,
  });
  assert.equal(linuxNoGeminiApp.found, false);
  assert.equal(linuxNoGeminiApp.path, null);

  if (process.platform === 'darwin' && existsSync('/Applications/Gemini.app/Contents/Helpers/agy')) {
    const liveDarwinAgy = detectAgyCli({ envPath: '', home: darwinEmptyHome, platform: 'darwin' });
    assert.equal(liveDarwinAgy.found, true);
    assert.equal(liveDarwinAgy.path, '/Applications/Gemini.app/Contents/Helpers/agy');
  }

  // 8. sync-registry sidecar view path normalization (missing leading slash)
  const normRepo = join(tempRoot, 'norm-repo');
  const normSidecarDir = join(normRepo, 'plugins', 'norm-plugin', 'sidecars', 'norm_sidecar');
  mkdirSync(normSidecarDir, { recursive: true });
  writeFileSync(
    join(normRepo, 'plugins', 'norm-plugin', 'plugin.json'),
    JSON.stringify({ name: 'norm-plugin', version: '1.0.0', description: 'Normalization test' }),
  );
  writeFileSync(
    join(normSidecarDir, 'sidecar.json'),
    JSON.stringify({
      has_web_ui: true,
      ui_config: {
        views: [
          { path: 'host.html?view=auxpane', entrypoint: 'SIDECAR_UI_ENTRYPOINT_AUX_PANE' },
          { path: '/already-slashed', entrypoint: 'SIDECAR_UI_ENTRYPOINT_AUX_PANE' },
          { path: '', entrypoint: 'SIDECAR_UI_ENTRYPOINT_AUX_PANE' },
        ],
      },
    }),
  );
  const normPlugins = scanPlugins(normRepo);
  assert.deepEqual(normPlugins[0].sidecarLinks, [
    'sidecar://norm-plugin/norm_sidecar/host.html?view=auxpane',
    'sidecar://norm-plugin/norm_sidecar/already-slashed',
    'sidecar://norm-plugin/norm_sidecar/',
  ]);

  // 9. check-all agy validation resolution, execution, findings failure, and graceful skip
  const skippedCheck = runChecks(mockRepo, { checkRegistry: true, runAgyValidate: true, agyPath: null });
  assert.equal(skippedCheck.agyValidatedCount, 0);
  assert.equal(skippedCheck.agyPath, null);

  const mockAgyBinDir = join(tempRoot, 'mock agy validate');
  mkdirSync(mockAgyBinDir, { recursive: true });
  const validateLogPath = join(mockAgyBinDir, 'calls.log');

  function makeMockAgyShim(name, jsBody) {
    const jsPath = join(mockAgyBinDir, `${name}.mjs`);
    writeFileSync(jsPath, jsBody, 'utf-8');
    if (process.platform === 'win32') {
      const cmdPath = join(mockAgyBinDir, `${name}.cmd`);
      writeFileSync(cmdPath, `@echo off\r\n"${process.execPath}" "${jsPath}" %*\r\n`, 'utf-8');
      return cmdPath;
    }
    const shPath = join(mockAgyBinDir, name);
    writeFileSync(shPath, `#!/bin/sh\nexec "${process.execPath}" "${jsPath}" "$@"\n`, 'utf-8');
    chmodSync(shPath, 0o755);
    return shPath;
  }

  const mockAgyPass = makeMockAgyShim(
    'agy-pass',
    `import { appendFileSync } from 'node:fs';
appendFileSync(${JSON.stringify(validateLogPath)}, JSON.stringify(process.argv.slice(2)) + '\\n');
console.log(JSON.stringify({ findings: [] }));
`,
  );
  const passedCheck = runChecks(mockRepo, { checkRegistry: true, runAgyValidate: true, agyPath: mockAgyPass });
  assert.equal(passedCheck.agyValidatedCount, 2);
  assert.equal(passedCheck.agyPath, mockAgyPass);
  const validateCalls = readFileSync(validateLogPath, 'utf-8')
    .trim()
    .split(/\r?\n/)
    .map((line) => JSON.parse(line));
  assert.equal(validateCalls.length, 2);
  assert.ok(validateCalls.every((args) => args[0] === 'plugin' && args[1] === 'validate' && args.includes('--strict') && args.includes('--json')));

  const mockAgyFail = makeMockAgyShim(
    'agy-fail',
    `console.log(JSON.stringify({ findings: [{ severity: 'error', message: 'invalid manifest' }] }));\n`,
  );
  assert.throws(
    () => runChecks(mockRepo, { checkRegistry: true, runAgyValidate: true, agyPath: mockAgyFail }),
    /agy validate findings/,
  );

  console.log('MONOREPO CLI & SCAFFOLD TESTS PASSED');
} finally {
  rmSync(tempRoot, { recursive: true, force: true });
}
