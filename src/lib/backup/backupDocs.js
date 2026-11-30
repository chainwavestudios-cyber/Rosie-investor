/**
 * backupDocs.js — the human-readable half of the archive.
 *
 * Turns the collected facts into the documents someone would actually read
 * while rebuilding the app somewhere else: what it is, how to rebuild it, what
 * it depends on, where the branches go, and the order to restore data in.
 */

function importIndex(files) {
  const index = new Map();
  const patterns = [/from\s+['"]([^'"]+)['"]/g, /require\(\s*['"]([^'"]+)['"]\s*\)/g, /import\(\s*['"]([^'"]+)['"]\s*\)/g];
  for (const [path, text] of Object.entries(files)) {
    if (typeof text !== 'string') continue;
    if (!/^(src|base44|scripts|render-ws-bridge|tests)\//.test(path)) continue;
    for (const pattern of patterns) {
      pattern.lastIndex = 0;
      let match;
      while ((match = pattern.exec(text)) !== null) {
        const specifier = match[1];
        const name = specifier.startsWith('@')
          ? specifier.split('/').slice(0, 2).join('/')
          : specifier.split('/')[0];
        if (!name || name.startsWith('.') || name.startsWith('@/')) continue;
        if (!index.has(name)) index.set(name, new Set());
        index.get(name).add(path);
      }
    }
  }
  return index;
}

export function buildDependenciesDoc(collected) {
  const files = collected.snapshot?.files || {};
  const declared = (() => {
    try {
      return JSON.parse(files['package.json'] || '{}');
    } catch {
      return {};
    }
  })();
  const inventory = collected.snapshot?.node_modules?.inventory || [];
  const installed = new Map(inventory.map((line) => {
    const at = line.lastIndexOf('@');
    return [line.slice(0, at), line.slice(at + 1)];
  }));
  const index = importIndex(files);

  const rows = [...installed.entries()]
    .map(([name, version]) => ({
      name,
      version,
      declared: declared.dependencies?.[name] || declared.devDependencies?.[name] || '',
      used_in: [...(index.get(name) || [])].sort(),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

  const json = {
    generated_at: new Date().toISOString(),
    declared_dependencies: declared.dependencies || {},
    declared_dev_dependencies: declared.devDependencies || {},
    installed_count: installed.size,
    packages: rows.map((row) => ({
      name: row.name,
      version: row.version,
      declared: row.declared,
      used_in_count: row.used_in.length,
      used_in: row.used_in.slice(0, 25),
    })),
  };

  const lines = [
    '# Dependencies',
    '',
    `Generated ${json.generated_at}`,
    '',
    `Declared in package.json: ${Object.keys(json.declared_dependencies).length} dependencies and ${Object.keys(json.declared_dev_dependencies).length} dev dependencies. Installed at build time: ${installed.size} packages.`,
    '',
    '| Package | Installed | Declared | Files using it |',
    '| --- | --- | --- | --- |',
    ...rows.map((row) => `| \`${row.name}\` | ${row.version} | ${row.declared || '—'} | ${row.used_in.length} |`),
    '',
    '## Where each package is used',
    '',
    ...rows.filter((row) => row.used_in.length).map((row) => [
      `### ${row.name}@${row.version}`,
      '',
      ...row.used_in.slice(0, 40).map((path) => `- \`${path}\``),
      row.used_in.length > 40 ? `- …and ${row.used_in.length - 40} more` : '',
      '',
    ].filter(Boolean).join('\n')),
    '',
  ];

  return { json, markdown: lines.join('\n') };
}

export function buildBranchesDoc(collected) {
  const git = collected.snapshot?.git || {};
  const refs = git.refs || [];
  const commits = git.commits || [];
  const branches = refs.filter((ref) => ref.ref.startsWith('refs/heads/'));
  const remotes = refs.filter((ref) => ref.ref.startsWith('refs/remotes/'));

  const json = {
    generated_at: new Date().toISOString(),
    branch: git.branch || '',
    remote: git.remote || '',
    branches,
    remotes,
    commits,
    note: git.note || '',
  };

  const lines = [
    '# Branches',
    '',
    `Generated ${json.generated_at}`,
    '',
    `Checked out at build time: **${json.branch || 'unknown'}**`,
    '',
    '## Branches',
    '',
    ...(branches.length ? branches.map((ref) => `- \`${ref.ref.replace('refs/heads/', '')}\` — ${ref.head} ${ref.subject || ''}`) : ['- No local branches were visible in the build checkout.']),
    '',
    '## Remote-tracking refs',
    '',
    ...(remotes.length ? remotes.map((ref) => `- \`${ref.ref}\` — ${ref.head} ${ref.subject || ''}`) : ['- None captured.']),
    '',
    '## What reaches production',
    '',
    `Production is whatever the platform builds from the main branch. At build time that was \`${json.branch || 'unknown'}\`. Anything on another branch is not deployed until it is merged.`,
    '',
    '## Recent commits',
    '',
    ...(commits.length ? commits.slice(0, 100).map((commit) => `- \`${commit.hash.slice(0, 8)}\` ${commit.date} — ${commit.subject}`) : ['- No commit history was available in this build environment.']),
    '',
  ];

  return { json, markdown: lines.join('\n') };
}

export function buildRestoreDoc(collected) {
  const restore = collected.restore || { order: [], tables: {}, cycles: [] };
  const counts = collected.counts || {};
  const lines = [
    '# Restore order',
    '',
    `Generated ${restore.generated_at || ''}`,
    '',
    'Insert the tables in the order below. Each one appears after every table it references, so a reference always resolves.',
    '',
    '1. Create every table from `database/schema/`.',
    '2. Insert rows in this order, reading from `database/data/<Entity>.json`.',
    '3. Compare each table with `database/_counts.json` when you finish.',
    '',
    '## Order',
    '',
    ...restore.order.map((name, position) => {
      const table = restore.tables[name] || {};
      const flag = table.truncated ? ' **(export was truncated)**' : '';
      return `${position + 1}. **${name}** — ${table.exported ?? 0} of ${table.total ?? 0} records${flag}`;
    }),
    '',
    '## Cycles',
    '',
    ...(restore.cycles?.length
      ? restore.cycles.map((cycle) => `- ${cycle.join(' → ')}`).map((line) => `${line} — insert the parent rows with the reference empty, then update it.`)
      : ['- None. Every reference points backwards.']),
    '',
    '## Records not exported',
    '',
    ...(counts.missing?.length ? counts.missing.map((entry) => `- **${entry.entity}** — ${entry.note || 'not exported'}`) : ['- None.']),
    '',
  ];

  return { json: { ...restore, counts }, markdown: lines.join('\n') };
}

export function buildRebuildDoc(collected) {
  const app = collected.appName || 'app';
  const functions = Object.keys(collected.snapshot?.files || {})
    .filter((path) => /^base44\/functions\/[^/]+\/entry\.ts$/.test(path))
    .map((path) => path.split('/')[2])
    .sort();
  const workflows = Object.keys(collected.snapshot?.files || {})
    .filter((path) => /^base44\/workflows\/.+\.jsonc$/.test(path))
    .map((path) => path.split('/')[2].replace(/\.jsonc$/, ''));

  return [
    '# Rebuild',
    '',
    `How to bring **${app}** back up from this archive.`,
    '',
    '## 1. Get the code',
    '',
    '1. Copy `code/` to a working directory. `code/_file-tree.txt` lists every file that was in the tree.',
    '2. Install with `npm install` (or `npm ci` if `package-lock.json` is present).',
    '3. `npm run dev` starts the app locally, `npm run build` produces `dist/`.',
    '',
    'The code still calls the platform SDK. To run it somewhere else, work through `docs/EXIT-PLAN.md` first — it maps each platform API to a replacement.',
    '',
    '## 2. Restore the data',
    '',
    '1. Create the tables from `database/schema/*.jsonc`. Each file is the entity definition, including its access rules under `rls`.',
    '2. Load the records from `database/data/<Entity>.json` in the order given by `docs/restore/restore.json`.',
    '3. Check counts against `database/_counts.json`. A table marked truncated hit the export ceiling — re-export it.',
    '',
    '## 3. Reconnect what is not in the archive',
    '',
    '1. Fill `secrets.env.template` from your own provider dashboards. Values were never in the archive.',
    '2. Reconnect Gmail, Google Calendar and Google Sheets with your own OAuth apps.',
    '3. Re-create the schedules:',
    ...(workflows.length ? workflows.map((name) => `   - ${name}`) : ['   - none']),
    '',
    '## 4. Backend functions',
    '',
    `${functions.length} functions, each a fetch handler at \`base44/functions/<name>/entry.ts\`:`,
    '',
    ...functions.map((name) => `- \`${name}\``),
    '',
    '## 5. Verify',
    '',
    '1. Every route in `docs/ARCHITECTURE.md` renders.',
    '2. Sign-in works and roles land on the right workspace.',
    '3. A read and a write succeed on each entity you restored.',
    '4. Email sends through your own provider.',
    '',
  ].join('\n');
}

export function buildReadme(collected) {
  const counts = collected.counts || {};
  const app = collected.appName || 'app';
  return [
    `${app.toUpperCase()} — INTERNAL BACKUP`,
    `Built ${collected.generatedAt}`,
    '',
    'WHAT THIS IS',
    'One archive holding everything needed to rebuild or restore this app: the full',
    'source tree, the compiled build output, every entity schema with its access',
    'rules, every exported record, the git history, the installed packages, and the',
    'documents that explain how it all fits together.',
    '',
    'WHERE TO START',
    '  1. docs/REBUILD.md            step-by-step rebuild',
    '  2. docs/restore/restore.json  the order to insert records in',
    '  3. docs/ARCHITECTURE.md       routes, functions, entities, access rules',
    '  4. docs/EXIT-PLAN.md          how each platform feature maps to a replacement',
    '  5. CHECKSUMS.txt              SHA-256 of every file in this archive',
    '',
    'WHAT IS IN HERE',
    `  code/         the full working tree (${Object.keys(collected.snapshot?.files || {}).length} text files, ${Object.keys(collected.snapshot?.binaries || {}).length} binary files)`,
    `  build/        the compiled assets the app serves (${collected.build?.meta?.file_count ?? 0} files)`,
    `  dependencies/ package.json, the lockfile, and the installed package inventory`,
    `  database/     ${counts.entity_count ?? 0} entity schemas and ${counts.record_count ?? 0} exported records`,
    '  platform/     branches, git history, app facts, secret names',
    '  docs/         architecture, rebuild, dependencies, branches, exit plan, restore order',
    '  secrets.env.template  every secret name, empty values',
    '',
    'WHAT IS DELIBERATELY NOT INCLUDED',
    '  - Secret values. App code cannot read them, so they cannot be exported.',
    '  - OAuth tokens for connected accounts. Reconnect each provider by hand.',
    '  - Password hashes and session tokens. Those fields are blanked on export.',
    '  - Platform run history, analytics and call recordings held by the platform.',
    '',
    'If a table in database/_counts.json says truncated, the export hit its page',
    'ceiling for that entity and the rest must be re-exported.',
    '',
    `Generated ${collected.generatedAt}. Format version 1.`,
    '',
  ].join('\n');
}

export function buildBackupDocs(collected) {
  const dependencies = buildDependenciesDoc(collected);
  const branches = buildBranchesDoc(collected);
  const restore = buildRestoreDoc(collected);

  return {
    'ARCHITECTURE.md': collected.architecture?.markdown || '# Architecture\n\nNot captured.\n',
    'architecture.json': JSON.stringify(collected.architecture?.json || {}, null, 2),
    'REBUILD.md': buildRebuildDoc(collected),
    'DEPENDENCIES.md': dependencies.markdown,
    'BRANCHES.md': branches.markdown,
    'EXIT-PLAN.md': collected.portability?.markdown || '# Exit plan\n\nNot captured.\n',
    'exit-plan.json': JSON.stringify(collected.portability?.json || {}, null, 2),
    'restore/RESTORE-ORDER.md': restore.markdown,
    'restore/restore.json': JSON.stringify(restore.json, null, 2),
  };
}