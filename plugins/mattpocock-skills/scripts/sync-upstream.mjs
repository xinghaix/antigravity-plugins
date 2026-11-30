#!/usr/bin/env node
import { fetchAndCompileUpstream, recompileLocalCatalog } from '../sidecars/mp_studio/upstream_sync.mjs';

const args = new Set(process.argv.slice(2));
const preserve = args.has('--preserve');
const localOnly = args.has('--local');

const index = localOnly
  ? recompileLocalCatalog({ preserveExistingActive: preserve })
  : fetchAndCompileUpstream({ preserveExistingActive: preserve });

console.log(
  `${localOnly ? 'Recompiled local' : 'Synced'} mattpocock/skills v${index.upstream.version} (${String(index.upstream.commit || '').slice(0, 7)}): ` +
  `${index.skills.length} total skills compiled, ${index.skills.filter((s) => s.defaultEnabled).length} promoted enabled.`,
);
