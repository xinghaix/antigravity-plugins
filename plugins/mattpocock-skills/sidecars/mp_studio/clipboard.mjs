import { spawnSync } from 'node:child_process';

const MAX_CLIPBOARD_BYTES = 2 * 1024 * 1024;

function buildMacClipboardEnv(baseEnv = process.env) {
  const env = { ...baseEnv };
  if (!/utf-?8/i.test(env.LC_ALL || '')) delete env.LC_ALL;
  if (!/utf-?8/i.test(env.LC_CTYPE || '')) env.LC_CTYPE = 'UTF-8';
  if (!/utf-?8/i.test(env.LANG || '')) env.LANG = 'en_US.UTF-8';
  return env;
}

export function getClipboardCommands(platform = process.platform, env = process.env) {
  if (platform === 'darwin') {
    return [{ cmd: 'pbcopy', args: [], env: buildMacClipboardEnv(env) }];
  }
  if (platform === 'win32') {
    return [
      {
        cmd: 'powershell.exe',
        args: [
          '-NoProfile',
          '-NonInteractive',
          '-Command',
          '[Console]::InputEncoding = [System.Text.Encoding]::UTF8; Set-Clipboard -Value ([Console]::In.ReadToEnd())',
        ],
        env,
      },
      { cmd: 'clip.exe', args: [], env },
    ];
  }
  const cmds = [];
  if (env?.WAYLAND_DISPLAY) {
    cmds.push({ cmd: 'wl-copy', args: [], env });
  }
  cmds.push(
    { cmd: 'xclip', args: ['-selection', 'clipboard'], env },
    { cmd: 'xsel', args: ['--clipboard', '--input'], env },
  );
  if (!env?.WAYLAND_DISPLAY) {
    cmds.push({ cmd: 'wl-copy', args: [], env });
  }
  return cmds;
}

export function writeSystemClipboard(text, {
  platform = process.platform,
  env = process.env,
  spawnSyncImpl = spawnSync,
  timeoutMs = 3000,
} = {}) {
  if (typeof text !== 'string') {
    throw new Error('Clipboard text must be a string');
  }
  if (text.length === 0) {
    return { ok: true, method: 'noop' };
  }
  if (Buffer.byteLength(text, 'utf8') > MAX_CLIPBOARD_BYTES) {
    throw new Error('Clipboard payload exceeds 2 MiB limit');
  }
  const commands = getClipboardCommands(platform, env);
  let lastError = 'No system clipboard utility available';
  for (const spec of commands) {
    const res = spawnSyncImpl(spec.cmd, spec.args, {
      input: text,
      encoding: 'utf8',
      env: spec.env,
      stdio: ['pipe', 'ignore', 'ignore'],
      timeout: timeoutMs,
      windowsHide: true,
    });
    if (res && !res.error && res.status === 0) {
      return { ok: true, method: spec.cmd };
    }
    if (res?.error) {
      lastError = res.error.message || String(res.error);
    } else {
      lastError = `${spec.cmd} exited with status ${res?.status ?? 'unknown'}`;
    }
  }
  throw new Error(lastError);
}
