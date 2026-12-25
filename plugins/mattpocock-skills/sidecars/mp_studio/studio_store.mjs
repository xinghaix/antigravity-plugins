import { execFileSync } from 'node:child_process';
import {
  chmodSync,
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  readlinkSync,
  renameSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, isAbsolute, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defaultPluginTarget, defaultStateDir, installPlugin } from '../../scripts/cli.mjs';
import { ORCHESTRATION_RECIPES } from '../../overrides/metadata.mjs';
import { fetchAndCompileUpstream, materializeSkillDir, parseSkillMarkdown } from './upstream_sync.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = resolve(__dirname, '../..');
export const WORKFLOW_MODEL_TIERS = ['inherit', 'flash_lite', 'flash', 'pro'];
export const RULE_FILE_MAX_BYTES = 24_000;
export const RULES_AGGREGATE_TOKEN_BUDGET = 20_000;

function readJsonSafe(filePath, fallback = null) {
  if (!existsSync(filePath)) return fallback;
  try {
    return JSON.parse(readFileSync(filePath, 'utf-8'));
  } catch {
    return fallback;
  }
}

function atomicWriteText(filePath, text, mode = 0o644) {
  mkdirSync(dirname(filePath), { recursive: true });
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  writeFileSync(tmpPath, text, { encoding: 'utf-8', mode });
  renameSync(tmpPath, filePath);
  try {
    chmodSync(filePath, mode);
  } catch {
    // ignore on platforms without chmod
  }
}

function atomicWriteJson(filePath, obj, mode = 0o600) {
  atomicWriteText(filePath, `${JSON.stringify(obj, null, 2)}\n`, mode);
}

function expandHome(rawPath, homeDir) {
  const s = String(rawPath || '').trim();
  if (!s) return '';
  if (s === '~') return homeDir;
  if (s.startsWith('~/') || s.startsWith('~\\')) {
    return join(homeDir, s.slice(2));
  }
  return resolve(s);
}

function detectGitRemote(workspacePath) {
  try {
    const out = execFileSync('git', ['-C', workspacePath, 'remote', '-v'], {
      stdio: 'pipe',
      encoding: 'utf-8',
      timeout: 2500,
    });
    const line = out.split('\n').find((l) => l.trim());
    if (!line) return { hasGit: true, provider: 'none', remoteUrl: '' };
    const m = line.match(/\S+\s+(\S+)/);
    const url = m ? m[1] : '';
    let provider = 'other';
    if (/github\.com/i.test(url)) provider = 'github';
    else if (/gitlab/i.test(url)) provider = 'gitlab';
    return { hasGit: true, provider, remoteUrl: url };
  } catch {
    const hasGit = existsSync(join(workspacePath, '.git'));
    return { hasGit, provider: 'none', remoteUrl: '' };
  }
}

function detectMonorepo(workspacePath) {
  if (existsSync(join(workspacePath, 'pnpm-workspace.yaml'))) return true;
  const pkg = readJsonSafe(join(workspacePath, 'package.json'), null);
  if (pkg && pkg.workspaces) return true;
  const pkgsDir = join(workspacePath, 'packages');
  if (existsSync(pkgsDir)) {
    try {
      const subdirs = readdirSync(pkgsDir, { withFileTypes: true }).filter((d) => d.isDirectory());
      if (subdirs.some((d) => existsSync(join(pkgsDir, d.name, 'src')))) return true;
    } catch {
      // ignore
    }
  }
  return false;
}

export function parseScratchTickets(workspacePath) {
  const scratchDir = join(workspacePath, '.scratch');
  const features = [];
  if (!existsSync(scratchDir)) return { features, tickets: [] };

  const allTickets = [];
  let featureDirs = [];
  try {
    featureDirs = readdirSync(scratchDir, { withFileTypes: true }).filter((d) => d.isDirectory());
  } catch {
    return { features, tickets: [] };
  }

  for (const fDir of featureDirs.sort((a, b) => a.name.localeCompare(b.name))) {
    const issuesDir = join(scratchDir, fDir.name, 'issues');
    const specExists = existsSync(join(scratchDir, fDir.name, 'spec.md'));
    const mapExists = existsSync(join(scratchDir, fDir.name, 'map.md'));
    if (!existsSync(issuesDir) && !specExists && !mapExists) continue;

    const featureTickets = [];
    if (existsSync(issuesDir)) {
      const files = readdirSync(issuesDir)
        .filter((n) => n.endsWith('.md'))
        .sort((a, b) => a.localeCompare(b));

      for (const file of files) {
        const fullPath = join(issuesDir, file);
        const content = readFileSync(fullPath, 'utf-8');
        const heading = content.match(/^#\s+(.+)$/m)?.[1]?.trim() || file.replace(/\.md$/, '');
        const numMatch = file.match(/^(\d+)/);
        const num = numMatch ? numMatch[1] : file.replace(/\.md$/, '');

        const statusRaw = (
          content.match(/^\*\*Status:\*\*\s*(.+)$/im)?.[1] ||
          content.match(/^Status:\s*(.+)$/im)?.[1] ||
          'ready-for-agent'
        ).trim().toLowerCase();

        const blockedRaw = (
          content.match(/^\*\*Blocked by:\*\*\s*(.+)$/im)?.[1] ||
          content.match(/^Blocked by:\s*(.+)$/im)?.[1] ||
          'None'
        ).trim();

        const blockers = [];
        if (!/^none\b/i.test(blockedRaw) && blockedRaw !== '-' && blockedRaw !== '无') {
          for (const part of blockedRaw.split(/[,，]/)) {
            const cleaned = part.trim();
            if (!cleaned) continue;
            const idMatch = cleaned.match(/#?(\d+)/);
            blockers.push(idMatch ? idMatch[1].padStart(2, '0') : cleaned);
          }
        }

        const totalChecks = (content.match(/^- \[[ xX]\]/gm) || []).length;
        const doneChecks = (content.match(/^- \[[xX]\]/gm) || []).length;
        const isDone =
          statusRaw === 'done' ||
          statusRaw === 'closed' ||
          statusRaw === 'resolved' ||
          statusRaw === 'completed' ||
          (totalChecks > 0 && doneChecks === totalChecks);

        featureTickets.push({
          feature: fDir.name,
          file,
          relPath: `.scratch/${fDir.name}/issues/${file}`,
          num: num.padStart(2, '0'),
          title: heading,
          statusRaw,
          blockers,
          totalChecks,
          doneChecks,
          isDone,
          state: isDone ? 'done' : 'pending',
        });
      }
    }

    const doneSet = new Set(featureTickets.filter((t) => t.isDone).map((t) => t.num));
    const hasNumIn = (set, b) => set.has(b) || set.has(b.replace(/^0+/, '')) || set.has(String(b).padStart(2, '0'));
    for (const t of featureTickets) {
      if (t.isDone) {
        t.state = 'done';
        t.unresolvedBlockers = [];
        t.wave = 0;
      } else {
        t.unresolvedBlockers = t.blockers.filter((b) => !hasNumIn(doneSet, b));
        t.state = t.unresolvedBlockers.length === 0 ? 'ready' : 'blocked';
        t.wave = null;
      }
    }

    // Topological wave computation across unfinished tickets
    const waves = [];
    const satisfied = new Set(doneSet);
    let remaining = featureTickets.filter((t) => !t.isDone);
    let waveIdx = 1;
    while (remaining.length > 0) {
      const readyWave = remaining.filter((t) => t.blockers.every((b) => hasNumIn(satisfied, b)));
      if (readyWave.length === 0) break;
      for (const t of readyWave) {
        t.wave = waveIdx;
        satisfied.add(t.num);
      }
      waves.push({
        wave: waveIdx,
        tickets: readyWave.map((t) => t.num),
      });
      const readySet = new Set(readyWave.map((t) => t.num));
      remaining = remaining.filter((t) => !readySet.has(t.num));
      waveIdx += 1;
    }

    const cycles = remaining.map((t) => ({ num: t.num, title: t.title, unresolved: t.blockers.filter((b) => !hasNumIn(satisfied, b)) }));
    for (const t of featureTickets) allTickets.push(t);

    features.push({
      slug: fDir.name,
      hasSpec: specExists,
      hasMap: mapExists,
      specRelPath: specExists ? `.scratch/${fDir.name}/spec.md` : null,
      mapRelPath: mapExists ? `.scratch/${fDir.name}/map.md` : null,
      total: featureTickets.length,
      ready: featureTickets.filter((t) => t.state === 'ready').length,
      blocked: featureTickets.filter((t) => t.state === 'blocked').length,
      done: featureTickets.filter((t) => t.state === 'done').length,
      waves,
      cycles,
    });
  }

  return { features, tickets: allTickets };
}

function normalizeWorkflowModelTier(rawTier) {
  const val = String(rawTier || '').trim();
  return WORKFLOW_MODEL_TIERS.includes(val) ? val : 'inherit';
}

export function buildOrchestrationPlan({
  workspacePath,
  feature = '',
  recipeId = '',
  baseBranch = 'main',
  modelTier = 'inherit',
  reviewerModelTier = 'inherit',
} = {}) {
  const implModel = normalizeWorkflowModelTier(modelTier);
  const reviewModel = normalizeWorkflowModelTier(reviewerModelTier);

  if (recipeId && !feature) {
    const recipe = ORCHESTRATION_RECIPES.find((r) => r.id === recipeId);
    if (!recipe) throw new Error(`Unknown orchestration recipe: ${recipeId}`);
    return {
      ok: true,
      mode: 'recipe',
      recipe,
      modelTier: implModel,
      reviewerModelTier: reviewModel,
      workflowScript: recipe.workflowTemplate,
      workflowDispatchPrompt: workspacePath
        ? `Workspace: ${workspacePath} (base branch: ${baseBranch})\n\n${recipe.dispatchPrompt}`
        : recipe.dispatchPrompt,
    };
  }

  if (!workspacePath) {
    throw new Error('缺少 workspacePath 参数');
  }
  const absWs = expandHome(workspacePath, homedir());
  const board = parseScratchTickets(absWs);
  if (board.features.length === 0) {
    throw new Error('未在当前工作区检测到 .scratch/<feature>/ 票据目录');
  }

  const featObj = (feature
    ? board.features.find((f) => f.slug === feature)
    : board.features.find((f) => f.waves.length > 0)) || board.features[0];
  if (!featObj) {
    throw new Error(`未找到特性目录: ${feature}`);
  }

  const featTickets = board.tickets.filter((t) => t.feature === featObj.slug);
  const unfinishedTickets = featTickets.filter((t) => !t.isDone);
  const byNum = new Map(featTickets.map((t) => [t.num, t]));
  const wavesDetail = featObj.waves.map((w) => ({
    wave: w.wave,
    items: w.tickets.map((num) => {
      const tk = byNum.get(num);
      return {
        id: tk.num,
        title: tk.title,
        path: tk.relPath,
        spec_path: featObj.specRelPath || '',
      };
    }),
  }));

  const ticketPrompts = [];
  for (const w of wavesDetail) {
    for (const item of w.items) {
      const ptrs = [
        item.spec_path ? `spec: \`${item.spec_path}\`` : '',
        'Check `GLOSSARY.md` / `docs/agents/issue-tracker.md` if present.',
      ].filter(Boolean).join(' ');
      ticketPrompts.push({
        num: item.id,
        title: item.title,
        relPath: item.path,
        wave: w.wave,
        prompt: `/implement — Implement ticket \`${item.path}\`. ${ptrs} Follow red-green TDD and update ticket status to done when verified.`,
      });
    }
  }

  const serializedWaves = JSON.stringify(JSON.stringify(wavesDetail));
  const serializedBranch = JSON.stringify(baseBranch || 'main');
  const serializedImplModel = JSON.stringify(implModel);
  const serializedReviewModel = JSON.stringify(reviewModel);
  const workflowScript = [
    `# Auto-generated Antigravity 2.43+ run_workflow script for feature: ${featObj.slug}`,
    'import json',
    '',
    `BASE_BRANCH = ${serializedBranch}`,
    `IMPL_MODEL = ${serializedImplModel}      # "inherit" | "flash_lite" | "flash" | "pro"`,
    `REVIEW_MODEL = ${serializedReviewModel}    # "inherit" | "flash_lite" | "flash" | "pro"`,
    'MAX_WAVE_TOKENS = 800_000  # includes cache_read_tokens',
    'MAX_WAVE_SECONDS = 1200',
    `WAVES = json.loads(${serializedWaves})`,
    '',
    'ticket_schema = {',
    '    "type": "object",',
    '    "properties": {',
    '        "ticket_id": {"type": "string"},',
    '        "branch_or_summary": {"type": "string"},',
    '        "tests_passed": {"type": "boolean"},',
    '    },',
    '    "required": ["ticket_id", "branch_or_summary", "tests_passed"],',
    '}',
    '',
    '# Optional: mine prior failed command output via `await trajectory(tools=["run_command"], last=10)`',
    'for wave_info in WAVES:',
    '    w_num = wave_info["wave"]',
    '    phase(f"Wave {w_num}: Parallel Ticket Implementation")',
    '    async def run_wave(scope, items=wave_info["items"]):',
    '        res = await parallel(',
    '            items,',
    '            lambda item: agent(',
    '                (',
    '                    f"Read and follow `implement` & `tdd` skills.\\n"',
    '                    f"Implement ticket {item[\'path\']} (spec: {item[\'spec_path\'] or \'none\'}).\\n"',
    '                    "Consult GLOSSARY.md and docs/agents/ if present. Finish only after tests pass."',
    '                ),',
    '                schema=ticket_schema,',
    '                role=f"Ticket #{item[\'id\']}: {item[\'title\'][:28]}",',
    '                workspace="share",',
    '                model=IMPL_MODEL,',
    '            ),',
    '        )',
    '        log(f"Wave {w_num} tokens:", tokens_used(scope)["total_tokens"])',
    '        return res',
    '    results = await with_budget(run_wave, max_tokens=MAX_WAVE_TOKENS, max_agents=max(4, len(wave_info["items"])), max_seconds=MAX_WAVE_SECONDS)',
    '    for r in results:',
    '        log(f"Ticket {r[\'ticket_id\']} passed={r[\'tests_passed\']}: {r[\'branch_or_summary\']}")',
    '',
    '    phase(f"Wave {w_num}: Merge & Regression Check")',
    '    merge_summary = await agent(',
    '        f"Verify and integrate Wave {w_num} ticket outputs ({results}) in the workspace, ensure tests pass, and mark completed tickets as done.",',
    '        schema={"type": "string"},',
    '        role=f"Wave {w_num} Merger",',
    '        workspace="inherit",',
    '        model=IMPL_MODEL,',
    '    )',
    '    log(f"Wave {w_num} merge: {merge_summary}")',
    '',
    'phase("Final Two-Axis Stateful Code Review")',
    'review_schema = {',
    '    "type": "object",',
    '    "properties": {"verdict": {"type": "string"}, "findings": {"type": "array", "items": {"type": "string"}}},',
    '    "required": ["verdict", "findings"],',
    '}',
    'standards_reviewer = agent(',
    '    f"You are the Standards reviewer comparing the branch against {BASE_BRANCH}.",',
    '    schema=review_schema,',
    '    type_name="mp-standards-reviewer",',
    '    role="Standards Review",',
    '    workspace="inherit",',
    '    model=REVIEW_MODEL,',
    ')',
    'spec_reviewer = agent(',
    '    f"You are the Spec compliance reviewer comparing the branch against {BASE_BRANCH}.",',
    '    schema=review_schema,',
    '    type_name="mp-spec-reviewer",',
    '    role="Spec Review",',
    '    workspace="inherit",',
    '    model=REVIEW_MODEL,',
    ')',
    'std_review, spec_review = await parallel(',
    '    [standards_reviewer, spec_reviewer],',
    '    lambda rev: rev(f"Review current changes against {BASE_BRANCH} thoroughly."),',
    ')',
    'if std_review["findings"] or spec_review["findings"]:',
    '    phase("Fix Review Findings & Re-Verify")',
    '    fix_note = await agent(',
    '        f"Fix all review findings:\\nStandards: {std_review[\'findings\']}\\nSpec: {spec_review[\'findings\']}",',
    '        schema={"type": "string"},',
    '        role="Review Fixer",',
    '        workspace="inherit",',
    '        model=IMPL_MODEL,',
    '    )',
    '    std_review, spec_review = await parallel(',
    '        [standards_reviewer, spec_reviewer],',
    '        lambda rev: rev(f"Re-verify changes after fixes ({fix_note}) and confirm findings are resolved."),',
    '    )',
    'del standards_reviewer, spec_reviewer',
    'log("Standards verdict:", std_review)',
    'log("Spec verdict:", spec_review)',
    'log("Workflow total tokens:", tokens_used()["total_tokens"])',
  ].join('\n');

  const wave1Items = wavesDetail[0]?.items || [];
  // Keep swarm_pane threads within 1..6 outcome groups per 2.36.0 swarm_pane spec
  const swarmThreads = [];
  if (wavesDetail.length <= 6) {
    for (const w of wavesDetail) {
      swarmThreads.push({
        id: `wave-${w.wave}`,
        title: `Wave ${w.wave} Frontier`,
        goal: `Deliver ${w.items.map((i) => `#${i.id}`).join(', ')} with passing tests`,
        tasks: w.items.map((i) => `ticket-${i.id}`),
      });
    }
  } else {
    for (const w of wavesDetail.slice(0, 5)) {
      swarmThreads.push({
        id: `wave-${w.wave}`,
        title: `Wave ${w.wave} Frontier`,
        goal: `Deliver ${w.items.map((i) => `#${i.id}`).join(', ')} with passing tests`,
        tasks: w.items.map((i) => `ticket-${i.id}`),
      });
    }
    const tailWaves = wavesDetail.slice(5);
    const tailItems = tailWaves.flatMap((w) => w.items);
    swarmThreads.push({
      id: 'wave-6-plus',
      title: `Waves 6-${wavesDetail.length} Tail`,
      goal: `Deliver remaining ${tailItems.length} tickets with passing tests`,
      tasks: tailItems.map((i) => `ticket-${i.id}`),
    });
  }

  const swarmPlanJson = {
    goal: {
      title: `Ship ${featObj.slug} feature waves`,
      line: 'Execute parallel shared-worktree ticket waves then two-axis review.',
    },
    tasks: Object.fromEntries(
      unfinishedTickets.map((t) => [`ticket-${t.num}`, `${t.title}`.slice(0, 60)]),
    ),
    threads: swarmThreads,
  };

  const recommendedChannels = unfinishedTickets.length > 8 || board.features.length >= 2;
  const channelAreaSlug = featObj.slug.toLowerCase().replace(/[^a-z0-9_-]+/g, '-').slice(0, 20) || 'feature';

  const workflowDispatchPrompt = [
    `Read and follow the \`run-workflow\` and \`implement-spec\` skills for workspace \`${absWs}\` (feature \`${featObj.slug}\`).`,
    `Execute the ${wavesDetail.length}-wave topological ticket plan below via \`run_workflow\` (impl model: \`${implModel}\`, review model: \`${reviewModel}\`):`,
    '',
    '```python',
    workflowScript,
    '```',
  ].join('\n');

  const swarmDispatchLines = [
    `Read and follow \`implement-spec\` and \`swarm_pane\` skills for feature \`${featObj.slug}\` in \`${absWs}\`.`,
    wave1Items.length
      ? `Spawn Wave 1 parallel workers via \`swarm{action:"add", workspace="share"}\` for: ${wave1Items.map((i) => `\`${i.path}\``).join(', ')} (pass \`fork:"coordinator"\` if workers need warm spec/architecture context, or \`tasks:[...]\` for sharded pools).`
      : 'Check current `.scratch/` ticket states on the swarm board.',
    'Important 2.43+ Swarm discipline:',
    '- Do **not** add a `narrator` when writing `swarm_pane` `plan.json` (the Overview UI replaces it unless the user explicitly asks).',
    recommendedChannels
      ? `- **Channels recommended** (${unfinishedTickets.length} unfinished tickets / ${board.features.length} feature area(s)): create area channels via \`swarm{action:"channel", op:"create", channel:"${channelAreaSlug}", topic:"..."}\`, assign workers with \`channels:["${channelAreaSlug}"]\`, and use \`@#${channelAreaSlug}\` for cross-area asks (never \`@#main\`; use \`@all\`).`
      : '- For >8 workers or >=2 independent areas, split traffic with `swarm{action:"channel"}` and `@#<area>` so `main` stays quiet.',
    '- Peer-to-peer handoffs: workers post `@<next-peer> [done] <summary>` citing earlier posts by `#seq` (tag `@coordinator` only for final deliverables or blockers).',
    '- Quota recovery: on quota exhaustion or `[quota]` warning, inspect `swarm{action:"models"}` and switch via `swarm{action:"model", name, model}` — never `kill` and re-`add`.',
    '- UI tickets: flag visual progress screenshots on their own line as `Screenshot: <abs path under worker brain dir> | <caption <=10 words>`.',
    '',
    'Write `<appData>/brain/<conversationId>/.system_generated/swarm/plan.json` using:',
    '',
    '```json',
    JSON.stringify(swarmPlanJson, null, 2),
    '```',
  ];
  const swarmDispatchPrompt = swarmDispatchLines.join('\n');

  return {
    ok: true,
    mode: 'feature',
    feature: featObj.slug,
    modelTier: implModel,
    reviewerModelTier: reviewModel,
    recommendedChannels,
    waves: wavesDetail,
    cycles: featObj.cycles || [],
    workflowScript,
    workflowDispatchPrompt,
    swarmPlanJson,
    swarmDispatchPrompt,
    ticketPrompts,
  };
}

function upsertAgentSkillsSection(existingContent, newSection) {
  const norm = String(existingContent || '').replace(/\r\n/g, '\n');
  const sectionRe = /^## Agent skills\b[\s\S]*?(?=^## (?!#)|(?![\s\S]))/m;
  if (sectionRe.test(norm)) {
    return norm.replace(sectionRe, `${newSection.trim()}\n\n`).replace(/\n{3,}/g, '\n\n');
  }
  const trimmed = norm.trimEnd();
  return trimmed ? `${trimmed}\n\n${newSection.trim()}\n` : `${newSection.trim()}\n`;
}

function matchesManifestPattern(skillName, pattern) {
  const pat = String(pattern || '').trim();
  if (!pat) return false;
  if (skillName === pat) return true;
  try {
    return new RegExp(`^(?:${pat})$`).test(skillName);
  } catch {
    return false;
  }
}

function resolveManifestEntryPath(rawEntryPath, dotDirParent, workspaceRoot, homeDir) {
  const s = String(rawEntryPath || '').trim();
  if (!s) return '';
  if (s === '~' || s.startsWith('~/') || s.startsWith('~\\')) {
    return expandHome(s, homeDir);
  }
  if (isAbsolute(s)) {
    return resolve(s);
  }
  const fromDotParent = resolve(dotDirParent, s);
  if (existsSync(fromDotParent)) return fromDotParent;
  return resolve(workspaceRoot, s);
}

function formatManifestEntryPath(absTarget, homeDir) {
  const cleanTarget = resolve(absTarget);
  const cleanHome = resolve(homeDir);
  if (cleanTarget === cleanHome) return '~';
  if (cleanTarget.startsWith(`${cleanHome}/`) || cleanTarget.startsWith(`${cleanHome}\\`)) {
    return `~/${cleanTarget.slice(cleanHome.length + 1).replace(/\\/g, '/')}`;
  }
  return cleanTarget;
}

/**
 * Inspect hierarchical `.agents/skills.json`, `.agents/rules.json` & `.agents/plugins.json`
 * manifests walking upward from `workspacePath` to the repository root (`.git`) per Antigravity 2.36+.
 */
export function inspectSkillsManifests(workspacePath, homeDir = homedir()) {
  const absWs = expandHome(workspacePath, homeDir);
  if (!absWs || !existsSync(absWs)) {
    return {
      hasSkillsJson: false,
      hasRulesJson: false,
      hasPluginsJson: false,
      skillsJsonPath: null,
      rulesJsonPath: null,
      pluginsJsonPath: null,
      entries: [],
      inherits: [],
      resolvedSkills: [],
      ancestors: [],
      parseError: null,
    };
  }

  const dirsToCheck = [];
  let cur = absWs;
  for (let i = 0; i < 12; i++) {
    dirsToCheck.push(cur);
    if (existsSync(join(cur, '.git'))) break;
    const parent = dirname(cur);
    if (!parent || parent === cur) break;
    cur = parent;
  }

  const DOT_DIRS = ['.agents', '.agent', '_agents', '_agent'];
  const ancestors = [];
  const seenResolved = new Set();
  const resolvedSkills = [];
  let rootSkillsInfo = null;
  let rootRulesPath = null;
  let rootPluginsPath = null;

  const collectFromManifest = (
    manifestFile,
    dotParentDir,
    depth = 0,
    inheritedVisited = new Set(),
    filterIncludeSets = [],
    filterExcludePatterns = [],
  ) => {
    const absManifest = resolve(manifestFile);
    if (depth > 4 || inheritedVisited.has(absManifest) || !existsSync(absManifest)) return;
    inheritedVisited.add(absManifest);

    let parsed = null;
    try {
      parsed = JSON.parse(readFileSync(absManifest, 'utf-8'));
    } catch {
      return;
    }
    if (!parsed || typeof parsed !== 'object') return;

    const processEntries = (entryList) => {
      if (!Array.isArray(entryList)) return;
      for (const item of entryList) {
        if (!item || typeof item !== 'object' || typeof item.path !== 'string') continue;
        const targetDir = resolveManifestEntryPath(item.path, dotParentDir, absWs, homeDir);
        if (!targetDir || !existsSync(targetDir)) continue;
        const includeOnly = Array.isArray(item.include_only) ? item.include_only : null;
        const exclude = Array.isArray(item.exclude) ? item.exclude : null;
        let ents = [];
        try {
          ents = readdirSync(targetDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
        } catch {
          ents = [];
        }
        for (const ent of ents) {
          if (!ent.isDirectory() && !ent.isSymbolicLink()) continue;
          const skillName = ent.name;
          if (!existsSync(join(targetDir, skillName, 'SKILL.md'))) continue;
          if (includeOnly && !includeOnly.some((pat) => matchesManifestPattern(skillName, pat))) continue;
          if (exclude && exclude.some((pat) => matchesManifestPattern(skillName, pat))) continue;
          if (filterIncludeSets.some((set) => !set.some((pat) => matchesManifestPattern(skillName, pat)))) continue;
          if (filterExcludePatterns.some((pat) => matchesManifestPattern(skillName, pat))) continue;
          const dedupeKey = `${skillName}:${targetDir}`;
          if (seenResolved.has(dedupeKey)) continue;
          seenResolved.add(dedupeKey);
          resolvedSkills.push({
            name: skillName,
            sourceDir: targetDir,
            manifestPath: absManifest,
          });
        }
      }
    };

    if (Array.isArray(parsed.inherits)) {
      for (const inh of parsed.inherits) {
        if (!inh || typeof inh !== 'object' || typeof inh.path !== 'string') continue;
        const inhFile = resolveManifestEntryPath(inh.path, dotParentDir, absWs, homeDir);
        if (!inhFile || !existsSync(inhFile)) continue;
        const parentName = basename(dirname(inhFile));
        const inhDotParent = DOT_DIRS.includes(parentName) ? dirname(dirname(inhFile)) : dirname(inhFile);
        const nextInc = Array.isArray(inh.include_only) ? [...filterIncludeSets, inh.include_only] : filterIncludeSets;
        const nextExc = Array.isArray(inh.exclude) ? [...filterExcludePatterns, ...inh.exclude] : filterExcludePatterns;
        collectFromManifest(inhFile, inhDotParent, depth + 1, new Set(inheritedVisited), nextInc, nextExc);
      }
    }
    processEntries(parsed.entries);
  };

  for (const baseDir of dirsToCheck) {
    let foundDot = null;
    for (const d of DOT_DIRS) {
      if (existsSync(join(baseDir, d))) {
        foundDot = d;
        break;
      }
    }
    if (!foundDot) continue;
    const dotPath = join(baseDir, foundDot);
    const sPath = join(dotPath, 'skills.json');
    const rPath = join(dotPath, 'rules.json');
    const pPath = join(dotPath, 'plugins.json');
    const hasS = existsSync(sPath);
    const hasR = existsSync(rPath);
    const hasP = existsSync(pPath);
    if (!hasS && !hasR && !hasP) continue;

    let parsedSkills = null;
    let parseError = null;
    if (hasS) {
      try {
        parsedSkills = JSON.parse(readFileSync(sPath, 'utf-8'));
      } catch (err) {
        parseError = err?.message || 'Invalid JSON';
      }
      collectFromManifest(sPath, baseDir);
    }

    const relPrefix = baseDir === absWs ? '' : `${baseDir}/`;
    const itemSummary = {
      dir: baseDir,
      dotDir: foundDot,
      skillsJsonPath: hasS ? sPath : null,
      skillsJsonRel: hasS ? `${relPrefix}${foundDot}/skills.json` : null,
      rulesJsonPath: hasR ? rPath : null,
      rulesJsonRel: hasR ? `${relPrefix}${foundDot}/rules.json` : null,
      pluginsJsonPath: hasP ? pPath : null,
      pluginsJsonRel: hasP ? `${relPrefix}${foundDot}/plugins.json` : null,
      entries: Array.isArray(parsedSkills?.entries) ? parsedSkills.entries : [],
      inherits: Array.isArray(parsedSkills?.inherits) ? parsedSkills.inherits : [],
      parseError,
    };
    ancestors.push(itemSummary);
    if (baseDir === absWs) {
      rootSkillsInfo = itemSummary;
      rootRulesPath = hasR ? rPath : null;
      rootPluginsPath = hasP ? pPath : null;
    }
  }

  return {
    hasSkillsJson: Boolean(rootSkillsInfo?.skillsJsonPath || ancestors.some((a) => a.skillsJsonPath)),
    hasRulesJson: Boolean(rootRulesPath || ancestors.some((a) => a.rulesJsonPath)),
    hasPluginsJson: Boolean(rootPluginsPath || ancestors.some((a) => a.pluginsJsonPath)),
    skillsJsonPath: rootSkillsInfo?.skillsJsonRel || ancestors.find((a) => a.skillsJsonRel)?.skillsJsonRel || null,
    rulesJsonPath: rootRulesPath ? `${rootRulesPath}` : (ancestors.find((a) => a.rulesJsonRel)?.rulesJsonRel || null),
    pluginsJsonPath: rootPluginsPath ? `${rootPluginsPath}` : (ancestors.find((a) => a.pluginsJsonRel)?.pluginsJsonRel || null),
    entries: rootSkillsInfo?.entries || [],
    inherits: rootSkillsInfo?.inherits || [],
    resolvedSkills,
    ancestors,
    parseError: rootSkillsInfo?.parseError || null,
  };
}

/**
 * Inspect workspace rule files walking upward to `.git` root against Antigravity 2.36+
 * limits: 24,000 bytes per rule file and 20,000-token aggregate always-on rules budget.
 */
export function inspectWorkspaceRulesBudget(workspacePath, homeDir = homedir()) {
  const absWs = expandHome(workspacePath, homeDir);
  if (!absWs || !existsSync(absWs)) {
    return {
      perFileCapBytes: RULE_FILE_MAX_BYTES,
      budgetTokens: RULES_AGGREGATE_TOKEN_BUDGET,
      fileCount: 0,
      totalBytes: 0,
      approxTokens: 0,
      pctOfBudget: 0,
      overPerFileCount: 0,
      nearPerFileCount: 0,
      overBudget: false,
      nearBudget: false,
      files: [],
    };
  }

  const dirsToCheck = [];
  let cur = absWs;
  for (let i = 0; i < 12; i++) {
    dirsToCheck.push(cur);
    if (existsSync(join(cur, '.git'))) break;
    const parent = dirname(cur);
    if (!parent || parent === cur) break;
    cur = parent;
  }

  const DOT_DIRS = ['.agents', '.agent', '_agents', '_agent'];
  const seen = new Set();
  const files = [];

  const recordRuleFile = (absPath, displayPath) => {
    const key = resolve(absPath);
    if (seen.has(key) || !existsSync(key)) return;
    seen.add(key);
    let bytes = 0;
    try {
      bytes = Buffer.byteLength(readFileSync(key, 'utf-8'), 'utf-8');
    } catch {
      return;
    }
    const approxTokens = Math.ceil(bytes / 4);
    const pctOfCap = Math.round((bytes / RULE_FILE_MAX_BYTES) * 100);
    files.push({
      relPath: displayPath,
      absPath: key,
      bytes,
      approxTokens,
      pctOfCap,
      overCap: bytes > RULE_FILE_MAX_BYTES,
      nearCap: bytes >= Math.floor(RULE_FILE_MAX_BYTES * 0.8) && bytes <= RULE_FILE_MAX_BYTES,
    });
  };

  for (const baseDir of dirsToCheck) {
    const prefix = baseDir === absWs ? '' : `${baseDir}/`;
    for (const rootRule of ['AGENTS.md', 'GEMINI.md']) {
      const full = join(baseDir, rootRule);
      if (existsSync(full)) recordRuleFile(full, `${prefix}${rootRule}`);
    }
    for (const dotDir of DOT_DIRS) {
      const rulesDir = join(baseDir, dotDir, 'rules');
      if (!existsSync(rulesDir)) continue;
      let ents = [];
      try {
        ents = readdirSync(rulesDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
      } catch {
        ents = [];
      }
      for (const ent of ents) {
        if (!ent.isFile() || !ent.name.endsWith('.md')) continue;
        recordRuleFile(join(rulesDir, ent.name), `${prefix}${dotDir}/rules/${ent.name}`);
      }
    }
  }

  const totalBytes = files.reduce((acc, f) => acc + f.bytes, 0);
  const approxTokens = Math.ceil(totalBytes / 4);
  const pctOfBudget = Math.round((approxTokens / RULES_AGGREGATE_TOKEN_BUDGET) * 100);
  return {
    perFileCapBytes: RULE_FILE_MAX_BYTES,
    budgetTokens: RULES_AGGREGATE_TOKEN_BUDGET,
    fileCount: files.length,
    totalBytes,
    approxTokens,
    pctOfBudget,
    overPerFileCount: files.filter((f) => f.overCap).length,
    nearPerFileCount: files.filter((f) => f.nearCap).length,
    overBudget: approxTokens > RULES_AGGREGATE_TOKEN_BUDGET,
    nearBudget: approxTokens >= Math.floor(RULES_AGGREGATE_TOKEN_BUDGET * 0.8) && approxTokens <= RULES_AGGREGATE_TOKEN_BUDGET,
    files,
  };
}

export function createStore({
  homeDir = homedir(),
  repoRoot = REPO_ROOT,
  pluginTarget = defaultPluginTarget(homeDir),
  stateDir = defaultStateDir(homeDir),
  appDataDir,
  sidebarPrefsFile,
} = {}) {
  const statePath = join(stateDir, 'state.json');
  const backupsDir = join(stateDir, 'backups');
  const resolvedAppDataDir = (() => {
    if (typeof appDataDir === 'string' && appDataDir.trim()) return resolve(appDataDir.trim());
    const execDir = process.env.ANTIGRAVITY_EXECUTABLE_DATA_DIR;
    if (typeof execDir === 'string' && execDir.trim()) {
      for (let d = resolve(execDir.trim()); d !== dirname(d); d = dirname(d)) {
        if (basename(d) === 'sidecar_data') return dirname(d);
      }
    }
    return join(homeDir, '.gemini', 'antigravity');
  })();
  const resolvedSidebarPrefsFile = sidebarPrefsFile || join(resolvedAppDataDir, 'antigravity-plugins-sidebar.json');

  function getSidebarSetting() {
    let showInLeftSidebar = true;
    const parsed = readJsonSafe(resolvedSidebarPrefsFile, null);
    const entry = parsed?.plugins?.['mattpocock-skills'];
    if (entry && typeof entry === 'object' && typeof entry.showInLeftSidebar === 'boolean') {
      showInLeftSidebar = entry.showInLeftSidebar;
    }
    return {
      pluginId: 'mattpocock-skills',
      showInLeftSidebar,
      prefsFile: resolvedSidebarPrefsFile,
    };
  }

  function setSidebarSetting({ showInLeftSidebar } = {}) {
    const enabled = showInLeftSidebar !== false;
    const raw = readJsonSafe(resolvedSidebarPrefsFile, null);
    const doc = {
      version: Number(raw?.version) || 1,
      plugins: (raw?.plugins && typeof raw.plugins === 'object' && !Array.isArray(raw.plugins))
        ? { ...raw.plugins }
        : {},
    };
    doc.plugins['mattpocock-skills'] = {
      ...(doc.plugins['mattpocock-skills'] && typeof doc.plugins['mattpocock-skills'] === 'object' ? doc.plugins['mattpocock-skills'] : {}),
      showInLeftSidebar: enabled,
      updatedAt: new Date().toISOString(),
    };
    atomicWriteJson(resolvedSidebarPrefsFile, doc, 0o600);
    return {
      ok: true,
      pluginId: 'mattpocock-skills',
      showInLeftSidebar: enabled,
      prefsFile: resolvedSidebarPrefsFile,
    };
  }

  function loadUserState() {
    const raw = readJsonSafe(statePath, null) || {};
    return {
      workspaces: Array.isArray(raw.workspaces) ? raw.workspaces.filter((p) => typeof p === 'string' && p.trim()) : [],
      slashHiddenSkills: Array.isArray(raw.slashHiddenSkills) ? raw.slashHiddenSkills : [],
      lastPreset: typeof raw.lastPreset === 'string' ? raw.lastPreset : 'promoted',
      backups: Array.isArray(raw.backups) ? raw.backups : [],
    };
  }

  function saveUserState(st) {
    mkdirSync(stateDir, { recursive: true });
    atomicWriteJson(statePath, st, 0o600);
  }

  function detectInstallInfo() {
    let installMode = 'not_installed';
    let linkedTo = null;
    try {
      const st = lstatSync(pluginTarget);
      if (st.isSymbolicLink()) {
        installMode = 'symlink';
        linkedTo = readlinkSync(pluginTarget);
      } else if (st.isDirectory()) {
        installMode = 'copy';
      }
    } catch {
      installMode = 'not_installed';
    }
    const activePluginRoot = installMode === 'not_installed' ? repoRoot : pluginTarget;
    return { installMode, target: pluginTarget, linkedTo, activePluginRoot };
  }

  function readCatalog() {
    const indexPath = join(repoRoot, 'catalog', 'index.json');
    const data = readJsonSafe(indexPath, null);
    if (!data) {
      throw new Error('Catalog index.json not found. Run `npm run sync:upstream` first.');
    }
    return data;
  }

  function readActiveSkillsMap(activePluginRoot) {
    const skillsDir = join(activePluginRoot, 'skills');
    const active = new Map();
    if (!existsSync(skillsDir)) return active;
    for (const ent of readdirSync(skillsDir, { withFileTypes: true })) {
      if (!ent.isDirectory() || ent.name === 'mp-studio') continue;
      const skillMd = join(skillsDir, ent.name, 'SKILL.md');
      let disableSlashCommand = false;
      if (existsSync(skillMd)) {
        const parsed = parseSkillMarkdown(readFileSync(skillMd, 'utf-8'));
        disableSlashCommand = parsed.disableSlashCommand;
      }
      active.set(ent.name, { disableSlashCommand });
    }
    return active;
  }

  function mergeWorkspaces(hostWorkspaces = []) {
    const st = loadUserState();
    const seen = new Set();
    const merged = [];
    for (const raw of [...hostWorkspaces, ...st.workspaces]) {
      if (!raw || typeof raw !== 'string') continue;
      const abs = expandHome(raw, homeDir);
      if (!abs || seen.has(abs)) continue;
      if (existsSync(abs)) {
        seen.add(abs);
        merged.push(abs);
      }
    }
    return merged;
  }

  function inspectWorkspace(workspacePath) {
    const abs = expandHome(workspacePath, homeDir);
    if (!abs || !existsSync(abs)) {
      return { path: abs, exists: false };
    }

    const git = detectGitRemote(abs);
    const isMonorepo = detectMonorepo(abs);
    const hasAgentsMd = existsSync(join(abs, 'AGENTS.md'));
    const hasGeminiMd = existsSync(join(abs, 'GEMINI.md'));
    const hasClaudeMd = existsSync(join(abs, 'CLAUDE.md'));
    const hasRuleFile = existsSync(join(abs, '.agents', 'rules', 'mattpocock-skills.md'));

    const trackerDocPath = join(abs, 'docs', 'agents', 'issue-tracker.md');
    const labelsDocPath = join(abs, 'docs', 'agents', 'triage-labels.md');
    const domainDocPath = join(abs, 'docs', 'agents', 'domain.md');

    let detectedTracker = git.provider === 'github' ? 'github' : (git.provider === 'gitlab' ? 'gitlab' : 'local');
    if (existsSync(trackerDocPath)) {
      const txt = readFileSync(trackerDocPath, 'utf-8');
      if (/Issue tracker:\s*GitHub/i.test(txt)) detectedTracker = 'github';
      else if (/Issue tracker:\s*GitLab/i.test(txt)) detectedTracker = 'gitlab';
      else if (/Issue tracker:\s*Local Markdown/i.test(txt)) detectedTracker = 'local';
      else detectedTracker = 'custom';
    }

    const labels = {
      'needs-triage': 'needs-triage',
      'needs-info': 'needs-info',
      'ready-for-agent': 'ready-for-agent',
      'ready-for-human': 'ready-for-human',
      'wontfix': 'wontfix',
    };
    if (existsSync(labelsDocPath)) {
      const txt = readFileSync(labelsDocPath, 'utf-8');
      for (const role of Object.keys(labels)) {
        const re = new RegExp(`\\|\\s*\`${role}\`\\s*\\|\\s*\`([^\`]+)\`\\s*\\|`);
        const m = txt.match(re);
        if (m) labels[role] = m[1].trim();
      }
    }

    let domainLayout = isMonorepo ? 'multi-context' : 'single-context';
    if (existsSync(join(abs, 'GLOSSARY-MAP.md'))) domainLayout = 'multi-context';

    // Workspace delivered skills under .agents/skills/
    const wsSkillsDir = join(abs, '.agents', 'skills');
    const deliveredSkills = [];
    if (existsSync(wsSkillsDir)) {
      for (const ent of readdirSync(wsSkillsDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
        const full = join(wsSkillsDir, ent.name);
        let isSymlink = false;
        try {
          isSymlink = lstatSync(full).isSymbolicLink();
        } catch {
          isSymlink = false;
        }
        if (ent.isDirectory() || isSymlink) {
          deliveredSkills.push({
            name: ent.name,
            mode: isSymlink ? 'symlink' : 'copy',
          });
        }
      }
    }

    // Domain docs: GLOSSARY.md, ADRs, reports
    const glossaryPath = join(abs, 'GLOSSARY.md');
    const glossaryContent = existsSync(glossaryPath) ? readFileSync(glossaryPath, 'utf-8') : '';

    const adrDir = join(abs, 'docs', 'adr');
    const adrs = existsSync(adrDir)
      ? readdirSync(adrDir)
          .filter((n) => n.endsWith('.md'))
          .sort()
          .map((n) => {
            const firstLine = readFileSync(join(adrDir, n), 'utf-8').split('\n').find((l) => l.startsWith('#')) || n;
            return { file: n, path: `docs/adr/${n}`, title: firstLine.replace(/^#+\s*/, '').trim() };
          })
      : [];

    const reportsDir = join(abs, '.scratch', 'reports');
    const reports = existsSync(reportsDir)
      ? readdirSync(reportsDir)
          .filter((n) => n.endsWith('.html'))
          .sort()
          .reverse()
          .map((n) => ({ file: n, path: `.scratch/reports/${n}` }))
      : [];

    const workflowsDir = join(abs, 'workflows');
    const workflowFiles = existsSync(workflowsDir)
      ? readdirSync(workflowsDir)
          .filter((n) => n.endsWith('.md'))
          .sort()
          .map((n) => ({ file: n, path: `workflows/${n}` }))
      : [];

    const board = parseScratchTickets(abs);

    return {
      path: abs,
      name: basename(abs),
      exists: true,
      git,
      isMonorepo,
      steering: {
        hasAgentsMd,
        hasGeminiMd,
        hasClaudeMd,
        hasRuleFile,
        recommendedRuleTarget: hasAgentsMd ? 'AGENTS.md' : '.agents/rules/mattpocock-skills.md',
      },
      setup: {
        configured: existsSync(trackerDocPath) && existsSync(domainDocPath),
        hasTrackerDoc: existsSync(trackerDocPath),
        hasLabelsDoc: existsSync(labelsDocPath),
        hasDomainDoc: existsSync(domainDocPath),
        trackerType: detectedTracker,
        labels,
        domainLayout,
      },
      deliveredSkills,
      manifests: inspectSkillsManifests(abs, homeDir),
      rulesBudget: inspectWorkspaceRulesBudget(abs, homeDir),
      glossary: {
        exists: existsSync(glossaryPath),
        content: glossaryContent,
      },
      adrs,
      reports,
      workflowFiles,
      board,
    };
  }

  function getState(hostWorkspaces = [], selectedWorkspace = '') {
    const catalog = readCatalog();
    const install = detectInstallInfo();
    const userState = loadUserState();
    const hiddenSet = new Set(userState.slashHiddenSkills);
    const activeMap = readActiveSkillsMap(install.activePluginRoot);

    const skills = catalog.skills.map((s) => {
      const activeEntry = activeMap.get(s.name);
      return {
        ...s,
        enabled: Boolean(activeEntry),
        disableSlashCommand: activeEntry ? activeEntry.disableSlashCommand : hiddenSet.has(s.name),
      };
    });

    const buckets = catalog.buckets.map((b) => {
      const bucketSkills = skills.filter((s) => s.bucket === b.id);
      const enabledCount = bucketSkills.filter((s) => s.enabled).length;
      return {
        ...b,
        totalCount: bucketSkills.length,
        enabledCount,
      };
    });

    const workspaces = mergeWorkspaces(hostWorkspaces).map((p) => ({
      path: p,
      name: basename(p),
      isHostDetected: hostWorkspaces.includes(p),
    }));

    const targetWs = selectedWorkspace && existsSync(expandHome(selectedWorkspace, homeDir))
      ? expandHome(selectedWorkspace, homeDir)
      : (workspaces[0]?.path || '');

    return {
      install: {
        ...install,
        repoRoot,
      },
      upstream: catalog.upstream,
      buckets,
      scenarios: catalog.scenarios,
      presets: catalog.presets,
      workflow: catalog.workflow,
      orchestrationRecipes: catalog.orchestrationRecipes || ORCHESTRATION_RECIPES,
      skills,
      workspaces,
      activeWorkspace: targetWs ? inspectWorkspace(targetWs) : null,
      backupsCount: userState.backups.length,
      sidebarSetting: getSidebarSetting(),
    };
  }

  function getSkillPreview({ name }) {
    const catalog = readCatalog();
    const skill = catalog.skills.find((s) => s.name === name);
    if (!skill) throw new Error(`Unknown skill: ${name}`);

    const adaptedDir = join(repoRoot, 'catalog', 'adapted', skill.bucket, skill.name);
    const upstreamFile = join(repoRoot, 'catalog', 'upstream', skill.bucket, skill.name, 'SKILL.md');
    const install = detectInstallInfo();
    const activeSkillFile = join(install.activePluginRoot, 'skills', skill.name, 'SKILL.md');

    const adaptedSkillMd = existsSync(activeSkillFile)
      ? readFileSync(activeSkillFile, 'utf-8')
      : readFileSync(join(adaptedDir, 'SKILL.md'), 'utf-8');
    const upstreamSkillMd = existsSync(upstreamFile) ? readFileSync(upstreamFile, 'utf-8') : '';

    const companionFiles = [];
    for (const rel of skill.companionFiles || []) {
      const full = join(adaptedDir, rel);
      if (existsSync(full)) {
        companionFiles.push({
          name: rel,
          content: readFileSync(full, 'utf-8'),
        });
      }
    }

    return {
      skill,
      adaptedSkillMd,
      upstreamSkillMd,
      companionFiles,
    };
  }

  function resolveDependencies(skillName, catalogSkills, visited = new Set()) {
    if (visited.has(skillName)) return [];
    visited.add(skillName);
    const skill = catalogSkills.find((s) => s.name === skillName);
    if (!skill) return [];
    const deps = [];
    for (const dep of skill.dependsOnSkills || []) {
      deps.push(dep);
      deps.push(...resolveDependencies(dep, catalogSkills, visited));
    }
    return [...new Set(deps)];
  }

  function toggleSkill({ name, enabled, disableSlashCommand }) {
    const catalog = readCatalog();
    const skill = catalog.skills.find((s) => s.name === name);
    if (!skill) throw new Error(`Unknown skill: ${name}`);

    const install = detectInstallInfo();
    const activeSkillsDir = join(install.activePluginRoot, 'skills');
    mkdirSync(activeSkillsDir, { recursive: true });

    const userState = loadUserState();
    const hiddenSet = new Set(userState.slashHiddenSkills);
    if (typeof disableSlashCommand === 'boolean') {
      if (disableSlashCommand) hiddenSet.add(name);
      else hiddenSet.delete(name);
      userState.slashHiddenSkills = [...hiddenSet];
      saveUserState(userState);
    }

    const autoEnabled = [];
    const dependentsWarning = [];

    if (enabled) {
      const targets = [name, ...resolveDependencies(name, catalog.skills)];
      for (const targetName of targets) {
        const meta = catalog.skills.find((s) => s.name === targetName);
        if (!meta) continue;
        const dst = join(activeSkillsDir, targetName);
        const already = existsSync(dst);
        if (targetName !== name && !already) {
          autoEnabled.push(targetName);
        }
        if (targetName === name || !already) {
          materializeSkillDir({
            adaptedDir: join(repoRoot, 'catalog', 'adapted', meta.bucket, targetName),
            targetDir: dst,
            disableSlashCommand: hiddenSet.has(targetName),
          });
        }
      }
    } else {
      rmSync(join(activeSkillsDir, name), { recursive: true, force: true });
      const activeMap = readActiveSkillsMap(install.activePluginRoot);
      for (const other of catalog.skills) {
        if (activeMap.has(other.name) && (other.dependsOnSkills || []).includes(name)) {
          dependentsWarning.push(other.name);
        }
      }
    }

    return { ok: true, name, enabled, autoEnabled, dependentsWarning };
  }

  function toggleBucket({ bucket, enabled }) {
    const catalog = readCatalog();
    const targets = catalog.skills.filter((s) => s.bucket === bucket);
    if (targets.length === 0) throw new Error(`Unknown bucket: ${bucket}`);

    const install = detectInstallInfo();
    const activeSkillsDir = join(install.activePluginRoot, 'skills');
    const userState = loadUserState();
    const hiddenSet = new Set(userState.slashHiddenSkills);
    mkdirSync(activeSkillsDir, { recursive: true });

    const autoEnabled = [];
    for (const s of targets) {
      if (enabled) {
        materializeSkillDir({
          adaptedDir: join(repoRoot, 'catalog', 'adapted', s.bucket, s.name),
          targetDir: join(activeSkillsDir, s.name),
          disableSlashCommand: hiddenSet.has(s.name),
        });
        for (const dep of resolveDependencies(s.name, catalog.skills)) {
          const depMeta = catalog.skills.find((x) => x.name === dep);
          if (depMeta && !existsSync(join(activeSkillsDir, dep))) {
            materializeSkillDir({
              adaptedDir: join(repoRoot, 'catalog', 'adapted', depMeta.bucket, dep),
              targetDir: join(activeSkillsDir, dep),
              disableSlashCommand: hiddenSet.has(dep),
            });
            autoEnabled.push(dep);
          }
        }
      } else {
        rmSync(join(activeSkillsDir, s.name), { recursive: true, force: true });
      }
    }

    return { ok: true, bucket, enabled, count: targets.length, autoEnabled: [...new Set(autoEnabled)] };
  }

  function applyPreset({ preset }) {
    const catalog = readCatalog();
    const spec = catalog.presets[preset];
    if (!spec) throw new Error(`Unknown preset: ${preset}`);

    const enableSet = new Set();
    if (Array.isArray(spec.skills)) {
      for (const n of spec.skills) {
        enableSet.add(n);
        for (const d of resolveDependencies(n, catalog.skills)) enableSet.add(d);
      }
    } else if (Array.isArray(spec.buckets)) {
      for (const s of catalog.skills) {
        if (spec.buckets.includes(s.bucket)) {
          enableSet.add(s.name);
          for (const d of resolveDependencies(s.name, catalog.skills)) enableSet.add(d);
        }
      }
    }

    const install = detectInstallInfo();
    const activeSkillsDir = join(install.activePluginRoot, 'skills');
    const userState = loadUserState();
    const hiddenSet = new Set(userState.slashHiddenSkills);
    mkdirSync(activeSkillsDir, { recursive: true });

    for (const s of catalog.skills) {
      const dst = join(activeSkillsDir, s.name);
      if (enableSet.has(s.name)) {
        materializeSkillDir({
          adaptedDir: join(repoRoot, 'catalog', 'adapted', s.bucket, s.name),
          targetDir: dst,
          disableSlashCommand: hiddenSet.has(s.name),
        });
      } else {
        rmSync(dst, { recursive: true, force: true });
      }
    }

    userState.lastPreset = preset;
    saveUserState(userState);

    return { ok: true, preset, enabledCount: enableSet.size };
  }

  function switchInstallMode({ mode }) {
    if (mode !== 'link' && mode !== 'copy') {
      throw new Error(`Invalid install mode: ${mode}`);
    }
    const installBefore = detectInstallInfo();
    const activeBefore = readActiveSkillsMap(installBefore.activePluginRoot);

    const res = installPlugin({
      link: mode === 'link',
      target: pluginTarget,
      sourceRoot: repoRoot,
    });

    // If switched to copy mode, preserve the previously enabled skill selection
    if (mode === 'copy' && activeBefore.size > 0) {
      const catalog = readCatalog();
      const targetSkillsDir = join(pluginTarget, 'skills');
      const userState = loadUserState();
      const hiddenSet = new Set(userState.slashHiddenSkills);
      for (const s of catalog.skills) {
        const dst = join(targetSkillsDir, s.name);
        if (activeBefore.has(s.name)) {
          materializeSkillDir({
            adaptedDir: join(repoRoot, 'catalog', 'adapted', s.bucket, s.name),
            targetDir: dst,
            disableSlashCommand: hiddenSet.has(s.name),
          });
        } else {
          rmSync(dst, { recursive: true, force: true });
        }
      }
    }

    return { ok: true, ...res };
  }

  function addWorkspace(rawPath) {
    const abs = expandHome(rawPath, homeDir);
    if (!abs || !existsSync(abs)) {
      throw new Error(`Workspace path does not exist: ${rawPath}`);
    }
    const st = loadUserState();
    if (!st.workspaces.includes(abs)) {
      st.workspaces.unshift(abs);
      saveUserState(st);
    }
    return abs;
  }

  function removeWorkspace(rawPath) {
    const abs = expandHome(rawPath, homeDir);
    const st = loadUserState();
    st.workspaces = st.workspaces.filter((p) => expandHome(p, homeDir) !== abs);
    saveUserState(st);
    return st.workspaces;
  }

  function saveWorkspaceSkillsJson({
    workspacePath,
    skillNames = [],
    sourceMode = 'plugin',
    customPath = '',
    includeOnly,
    exclude = [],
  } = {}) {
    const absWs = expandHome(workspacePath, homeDir);
    if (!absWs || !existsSync(absWs)) {
      throw new Error(`Workspace path does not exist: ${workspacePath}`);
    }

    const catalog = readCatalog();
    const install = detectInstallInfo();
    const activeMap = readActiveSkillsMap(install.activePluginRoot);

    let rawEntryPath = '';
    if (sourceMode === 'custom') {
      rawEntryPath = String(customPath || '').trim();
      if (!rawEntryPath) {
        throw new Error('customPath is required when sourceMode is custom');
      }
    } else {
      const pluginSkillsAbs = join(install.activePluginRoot, 'skills');
      rawEntryPath = formatManifestEntryPath(pluginSkillsAbs, homeDir);
    }

    let resolvedIncludeOnly = null;
    if (Array.isArray(includeOnly)) {
      resolvedIncludeOnly = [...new Set(includeOnly.map((x) => String(x || '').trim()).filter(Boolean))].sort();
    } else {
      const chosen = Array.isArray(skillNames) && skillNames.length > 0
        ? skillNames
        : [...activeMap.keys()];
      if (chosen.length > 0) {
        const withDeps = new Set(chosen);
        for (const n of chosen) {
          for (const d of resolveDependencies(n, catalog.skills)) withDeps.add(d);
        }
        resolvedIncludeOnly = [...withDeps].filter((n) => catalog.skills.some((s) => s.name === n)).sort();
      }
    }

    const manifestPath = join(absWs, '.agents', 'skills.json');
    const backupId = createFileBackup(absWs, ['.agents/skills.json']);
    const existing = readJsonSafe(manifestPath, null);
    const nextManifest = {};
    if (existing && typeof existing === 'object' && Array.isArray(existing.inherits)) {
      nextManifest.inherits = existing.inherits;
    }
    const existingEntries = existing && typeof existing === 'object' && Array.isArray(existing.entries)
      ? existing.entries.filter((e) => e && typeof e === 'object' && typeof e.path === 'string')
      : [];

    const newEntry = { path: rawEntryPath };
    if (resolvedIncludeOnly && resolvedIncludeOnly.length > 0) {
      newEntry.include_only = resolvedIncludeOnly;
    }
    const cleanExclude = Array.isArray(exclude) ? exclude.map((x) => String(x || '').trim()).filter(Boolean) : [];
    if (cleanExclude.length > 0) {
      newEntry.exclude = cleanExclude;
    }

    const normTarget = expandHome(rawEntryPath, homeDir);
    const filteredEntries = existingEntries.filter((e) => {
      const candidate = e.path.startsWith('~/') || e.path.startsWith('~\\') || isAbsolute(e.path)
        ? expandHome(e.path, homeDir)
        : resolve(absWs, e.path);
      return candidate !== normTarget;
    });
    filteredEntries.push(newEntry);
    nextManifest.entries = filteredEntries;

    atomicWriteText(manifestPath, `${JSON.stringify(nextManifest, null, 2)}\n`, 0o644);
    return {
      ok: true,
      workspacePath: absWs,
      backupId,
      path: '.agents/skills.json',
      manifest: nextManifest,
      delivered: resolvedIncludeOnly || [],
      workspace: inspectWorkspace(absWs),
    };
  }

  function deliverToWorkspace({ workspacePath, skillNames, mode = 'copy' }) {
    const absWs = expandHome(workspacePath, homeDir);
    if (!absWs || !existsSync(absWs)) {
      throw new Error(`Workspace path does not exist: ${workspacePath}`);
    }
    if (mode === 'manifest') {
      return {
        ...saveWorkspaceSkillsJson({ workspacePath: absWs, skillNames, sourceMode: 'plugin' }),
        mode: 'manifest',
      };
    }
    const catalog = readCatalog();
    const install = detectInstallInfo();
    const activeMap = readActiveSkillsMap(install.activePluginRoot);
    const userState = loadUserState();
    const hiddenSet = new Set(userState.slashHiddenSkills);

    const chosenNames = Array.isArray(skillNames) && skillNames.length > 0
      ? skillNames
      : [...activeMap.keys()];

    const withDeps = new Set(chosenNames);
    for (const n of chosenNames) {
      for (const d of resolveDependencies(n, catalog.skills)) withDeps.add(d);
    }

    const wsSkillsDir = join(absWs, '.agents', 'skills');
    mkdirSync(wsSkillsDir, { recursive: true });

    const delivered = [];
    for (const name of withDeps) {
      const meta = catalog.skills.find((s) => s.name === name);
      if (!meta) continue;
      const srcDir = join(repoRoot, 'catalog', 'adapted', meta.bucket, name);
      const dstDir = join(wsSkillsDir, name);
      rmSync(dstDir, { recursive: true, force: true });
      if (mode === 'link') {
        const linkType = process.platform === 'win32' ? 'junction' : 'dir';
        symlinkSync(srcDir, dstDir, linkType);
      } else {
        materializeSkillDir({
          adaptedDir: srcDir,
          targetDir: dstDir,
          disableSlashCommand: hiddenSet.has(name),
        });
      }
      delivered.push(name);
    }

    return { ok: true, workspacePath: absWs, mode, delivered };
  }

  function removeWorkspaceSkill({ workspacePath, skillName }) {
    const absWs = expandHome(workspacePath, homeDir);
    const target = join(absWs, '.agents', 'skills', skillName);
    rmSync(target, { recursive: true, force: true });
    return { ok: true, workspacePath: absWs, skillName };
  }

  function createFileBackup(workspacePath, relFiles) {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const snapshotDir = join(backupsDir, id);
    const filesRecorded = [];

    for (const rel of relFiles) {
      const full = join(workspacePath, rel);
      const existed = existsSync(full);
      if (existed) {
        const dst = join(snapshotDir, 'files', rel);
        mkdirSync(dirname(dst), { recursive: true });
        cpSync(full, dst);
      }
      filesRecorded.push({ rel, existed });
    }

    mkdirSync(snapshotDir, { recursive: true });
    atomicWriteJson(join(snapshotDir, 'meta.json'), {
      id,
      createdAt: new Date().toISOString(),
      workspacePath,
      files: filesRecorded,
    });

    const st = loadUserState();
    st.backups.unshift({ id, createdAt: new Date().toISOString(), workspacePath, fileCount: filesRecorded.length });
    if (st.backups.length > 20) {
      const removed = st.backups.splice(20);
      for (const old of removed) {
        rmSync(join(backupsDir, old.id), { recursive: true, force: true });
      }
    }
    saveUserState(st);
    return id;
  }

  function saveRepoSetup({
    workspacePath,
    trackerType = 'github',
    customTrackerProse = '',
    labels = {},
    domainLayout = 'single-context',
    targetRuleFile = 'AGENTS.md',
    syncGithubLabels = false,
  }) {
    const absWs = expandHome(workspacePath, homeDir);
    if (!absWs || !existsSync(absWs)) {
      throw new Error(`Workspace path does not exist: ${workspacePath}`);
    }

    const seedDir = join(repoRoot, 'catalog', 'adapted', 'engineering', 'setup-matt-pocock-skills');
    const ruleRel = targetRuleFile === '.agents/rules/mattpocock-skills.md'
      ? '.agents/rules/mattpocock-skills.md'
      : (targetRuleFile === 'GEMINI.md' ? 'GEMINI.md' : 'AGENTS.md');

    const trackedRels = [
      'docs/agents/issue-tracker.md',
      'docs/agents/triage-labels.md',
      'docs/agents/domain.md',
      ruleRel,
    ];
    const backupId = createFileBackup(absWs, trackedRels);

    // 1. Write docs/agents/issue-tracker.md
    let trackerDoc = '';
    if (trackerType === 'github') {
      trackerDoc = readFileSync(join(seedDir, 'issue-tracker-github.md'), 'utf-8');
    } else if (trackerType === 'gitlab') {
      trackerDoc = readFileSync(join(seedDir, 'issue-tracker-gitlab.md'), 'utf-8');
    } else if (trackerType === 'local') {
      trackerDoc = readFileSync(join(seedDir, 'issue-tracker-local.md'), 'utf-8');
    } else {
      trackerDoc = `# Issue tracker: Custom\n\n${customTrackerProse.trim() || 'Describe your issue tracker workflow here.'}\n`;
    }
    atomicWriteText(join(absWs, 'docs/agents/issue-tracker.md'), trackerDoc);

    // 2. Write docs/agents/triage-labels.md
    const canonicalRoles = [
      ['needs-triage', 'Maintainer needs to evaluate this issue'],
      ['needs-info', 'Waiting on reporter for more information'],
      ['ready-for-agent', 'Fully specified, ready for an AFK agent'],
      ['ready-for-human', 'Requires human implementation'],
      ['wontfix', 'Will not be actioned'],
    ];
    const mergedLabels = {};
    const labelRows = canonicalRoles.map(([role, meaning]) => {
      const mapped = String(labels[role] || role).trim() || role;
      mergedLabels[role] = mapped;
      return `| \`${role}\` | \`${mapped}\` | ${meaning} |`;
    });
    const labelsDoc = [
      '# Triage Labels',
      '',
      'The skills speak in terms of five canonical triage roles. This file maps those roles to the actual label strings used in this repo\'s issue tracker.',
      '',
      '| Label in mattpocock/skills | Label in our tracker | Meaning |',
      '| --- | --- | --- |',
      ...labelRows,
      '',
      'When a skill mentions a role (e.g. "apply the AFK-ready triage label"), use the corresponding label string from this table.',
      '',
    ].join('\n');
    atomicWriteText(join(absWs, 'docs/agents/triage-labels.md'), labelsDoc);

    // 3. Write docs/agents/domain.md
    const domainSeed = readFileSync(join(seedDir, 'domain.md'), 'utf-8');
    atomicWriteText(join(absWs, 'docs/agents/domain.md'), domainSeed);

    // 4. Write or update AGENTS.md / GEMINI.md / .agents/rules/mattpocock-skills.md
    const trackerSummary = trackerType === 'github'
      ? 'GitHub Issues (`gh` CLI)'
      : trackerType === 'gitlab'
        ? 'GitLab Issues (`glab` CLI)'
        : trackerType === 'local'
          ? 'Local Markdown files under `.scratch/<feature>/`'
          : 'Custom issue tracker workflow';
    const isDefaultLabels = canonicalRoles.every(([role]) => mergedLabels[role] === role);
    const labelSummary = isDefaultLabels
      ? 'Default canonical triage labels (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`)'
      : `Custom triage labels mapped from canonical roles (${Object.values(mergedLabels).join(', ')})`;

    const agentSkillsBlock = [
      '## Agent skills',
      '',
      '### Issue tracker',
      '',
      `${trackerSummary}. See \`docs/agents/issue-tracker.md\`.`,
      '',
      '### Triage labels',
      '',
      `${labelSummary}. See \`docs/agents/triage-labels.md\`.`,
      '',
      '### Domain docs',
      '',
      `${domainLayout === 'multi-context' ? 'multi-context' : 'single-context'} layout. See \`docs/agents/domain.md\`.`,
    ].join('\n');

    const ruleFullPath = join(absWs, ruleRel);
    if (ruleRel === '.agents/rules/mattpocock-skills.md') {
      const ruleBody = `---\ntrigger: always_on\n---\n\n${agentSkillsBlock}\n`;
      atomicWriteText(ruleFullPath, ruleBody);
    } else {
      const existing = existsSync(ruleFullPath) ? readFileSync(ruleFullPath, 'utf-8') : '';
      atomicWriteText(ruleFullPath, upsertAgentSkillsSection(existing, agentSkillsBlock));
    }

    // 5. Optionally sync labels to GitHub via gh CLI
    const labelSyncResults = [];
    if (syncGithubLabels && trackerType === 'github') {
      for (const [, targetLabel] of Object.entries(mergedLabels)) {
        try {
          execFileSync('gh', ['label', 'create', targetLabel, '--force'], {
            cwd: absWs,
            stdio: 'pipe',
            timeout: 8000,
          });
          labelSyncResults.push({ label: targetLabel, ok: true });
        } catch (err) {
          labelSyncResults.push({ label: targetLabel, ok: false, error: err?.message || 'gh label create failed' });
        }
      }
    }

    return {
      ok: true,
      backupId,
      writtenFiles: trackedRels,
      labelSyncResults,
      workspace: inspectWorkspace(absWs),
    };
  }

  function saveGlossary({ workspacePath, content }) {
    const absWs = expandHome(workspacePath, homeDir);
    if (!absWs || !existsSync(absWs)) {
      throw new Error(`Workspace path does not exist: ${workspacePath}`);
    }
    const backupId = createFileBackup(absWs, ['GLOSSARY.md']);
    atomicWriteText(join(absWs, 'GLOSSARY.md'), String(content || ''));
    return { ok: true, backupId, workspace: inspectWorkspace(absWs) };
  }

  function listBackups() {
    const st = loadUserState();
    return st.backups;
  }

  function restoreBackup({ id }) {
    const metaPath = join(backupsDir, id, 'meta.json');
    const meta = readJsonSafe(metaPath, null);
    if (!meta) throw new Error(`Backup not found: ${id}`);

    for (const f of meta.files || []) {
      const target = join(meta.workspacePath, f.rel);
      if (f.existed) {
        const src = join(backupsDir, id, 'files', f.rel);
        if (existsSync(src)) {
          mkdirSync(dirname(target), { recursive: true });
          cpSync(src, target);
        }
      } else {
        rmSync(target, { force: true });
      }
    }

    return { ok: true, restoredId: id, workspace: inspectWorkspace(meta.workspacePath) };
  }

  function syncUpstream() {
    const userState = loadUserState();
    const index = fetchAndCompileUpstream({
      targetRepoRoot: repoRoot,
      preserveExistingActive: true,
      slashHiddenSkills: userState.slashHiddenSkills,
    });

    const install = detectInstallInfo();
    if (install.installMode === 'copy') {
      // Refresh copy install keeping currently enabled skills
      const activeMap = readActiveSkillsMap(install.activePluginRoot);
      installPlugin({ link: false, target: pluginTarget, sourceRoot: repoRoot });
      const targetSkillsDir = join(pluginTarget, 'skills');
      const hiddenSet = new Set(userState.slashHiddenSkills);
      for (const s of index.skills) {
        const dst = join(targetSkillsDir, s.name);
        if (activeMap.has(s.name)) {
          materializeSkillDir({
            adaptedDir: join(repoRoot, 'catalog', 'adapted', s.bucket, s.name),
            targetDir: dst,
            disableSlashCommand: hiddenSet.has(s.name),
          });
        } else {
          rmSync(dst, { recursive: true, force: true });
        }
      }
    }

    return {
      ok: true,
      upstream: index.upstream,
      totalSkills: index.skills.length,
    };
  }

  return {
    getState,
    getSkillPreview,
    toggleSkill,
    toggleBucket,
    applyPreset,
    switchInstallMode,
    addWorkspace,
    removeWorkspace,
    inspectWorkspace,
    deliverToWorkspace,
    saveWorkspaceSkillsJson,
    removeWorkspaceSkill,
    saveRepoSetup,
    saveGlossary,
    listBackups,
    restoreBackup,
    syncUpstream,
    getSidebarSetting,
    setSidebarSetting,
    buildOrchestrationPlan: (params) => buildOrchestrationPlan(params),
  };
}
