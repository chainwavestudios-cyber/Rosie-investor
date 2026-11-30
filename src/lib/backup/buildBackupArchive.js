/**
 * buildBackupArchive.js — turns the collected facts into one ZIP.
 *
 * Layout (root folder "<app>-backup"):
 *   code/ build/ dependencies/ database/ platform/ docs/ secrets.env.template
 *   manifest.json  README.txt  CHECKSUMS.txt
 *
 * Every file written is hashed into CHECKSUMS.txt, so the archive is
 * verifiable after download.
 */
import JSZip from 'jszip';
import { buildBackupDocs, buildReadme } from './backupDocs.js';

const encoder = new TextEncoder();

function base64ToBytes(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

async function sha256(bytes) {
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function archiveName(generatedAt) {
  const stamp = String(generatedAt || new Date().toISOString())
    .replace(/\.\d+Z?$/, '')
    .replace(/:/g, '-')
    .replace('T', '-')
    .replace(/Z$/, '');
  return `war-room-backup-${stamp}.zip`;
}

export function downloadArchive(blob, name) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

function gitHistoryText(git = {}) {
  const lines = [
    '# Git history',
    '',
    `Branch at build time: ${git.branch || 'unknown'}`,
    '',
    '## Remotes',
    '',
    git.remote || 'none captured',
    '',
    '## Refs',
    '',
    ...(git.refs || []).map((ref) => `${ref.ref}  ${ref.head}  ${ref.subject || ''}`),
    '',
    '## Last 100 commits',
    '',
    ...(git.commits || []).map((commit) => `${commit.hash}  ${commit.date}  ${commit.subject}`),
    '',
    '## Carrying the history with a bundle',
    '',
    'The archive holds the refs and the recent commits, not the objects themselves.',
    'To move the real history, run this in the original checkout:',
    '',
    '    git bundle create app-history.bundle --all',
    '',
    'Then in the new checkout:',
    '',
    '    git clone app-history.bundle restored-app',
    '',
    'and apply this archive on top of it.',
    '',
  ];
  return lines.join('\n');
}

function secretsMarkdown(secrets = {}) {
  const configured = secrets.configured || [];
  const missing = secrets.read_in_code_but_not_configured || [];
  const unused = secrets.configured_but_never_read || [];
  return [
    '# Secrets',
    '',
    `Generated ${secrets.generated_at || ''}`,
    '',
    '**No secret values are in this archive, and none could be.** Values are injected',
    'into backend functions by the platform at run time; app code can only read a',
    'name, never the value. What follows is the list of names and where each is read.',
    '',
    `## Configured (${configured.length})`,
    '',
    ...(configured.length ? configured.map((name) => `- \`${name}\``) : ['- none reported by the platform']),
    '',
    `## Read in code but not configured (${missing.length})`,
    '',
    ...(missing.length ? missing.map((name) => `- \`${name}\``) : ['- none']),
    '',
    `## Configured but never read (${unused.length})`,
    '',
    ...(unused.length ? unused.map((name) => `- \`${name}\``) : ['- none']),
    '',
    '## Where each name is read',
    '',
    ...(secrets.names || []).map((entry) => [
      `### ${entry.name}`,
      '',
      `${entry.configured ? 'Configured.' : '**Not configured on the platform.**'} Read in ${entry.file_count} file(s): ${entry.scopes.join(', ')}`,
      '',
    ].join('\n')),
    'See `platform/secrets-usage.json` for the exact file, line and code for every read.',
    '',
  ].join('\n');
}

function secretsTemplate(secrets = {}) {
  const configured = secrets.configured || [];
  const usage = new Map();
  for (const read of secrets.reads || []) {
    if (!usage.has(read.name)) usage.set(read.name, new Set());
    usage.get(read.name).add(read.file);
  }
  const names = [...new Set([...configured, ...usage.keys()])].sort();
  return [
    '# Secrets required by this app. Values are intentionally empty.',
    '# Fill each one from its provider dashboard, then load it into your host.',
    '# Generated from the platform configuration and the code that reads them.',
    '',
    ...names.map((name) => {
      const files = [...(usage.get(name) || [])].slice(0, 3).join(', ');
      return [
        `# ${configured.includes(name) ? 'configured' : 'not configured on the platform'}${files ? ` · read in ${files}` : ''}`,
        `${name}=`,
        '',
      ].join('\n');
    }),
  ].join('\n');
}

export async function buildBackupArchive(collected) {
  const zip = new JSZip();
  const appName = collected.appName || 'app';
  const rootName = `${appName}-backup`;
  const root = zip.folder(rootName);
  const entries = [];

  const add = (path, data) => {
    if (data === undefined || data === null) return;
    root.file(path, data);
    entries.push({ path, data });
  };

  const files = collected.snapshot?.files || {};
  const binaries = collected.snapshot?.binaries || {};

  // code/
  const codePaths = Object.keys(files).sort();
  const binaryPaths = Object.keys(binaries).sort();
  for (const path of codePaths) add(`code/${path}`, files[path]);
  for (const path of binaryPaths) add(`code/${path}`, base64ToBytes(binaries[path]));
  add('code/_file-tree.txt', [...codePaths, ...binaryPaths].sort().join('\n') + '\n');

  // build/
  const buildFiles = collected.build?.files || {};
  for (const path of Object.keys(buildFiles).sort()) add(`build/${path}`, buildFiles[path]);
  add('build/_build.json', JSON.stringify(collected.build?.meta || {}, null, 2));

  // dependencies/
  add('dependencies/package.json', files['package.json'] || '{}');
  if (files['package-lock.json']) add('dependencies/package-lock.json', files['package-lock.json']);
  const inventory = collected.snapshot?.node_modules?.inventory || [];
  add('dependencies/_installed-packages.txt', inventory.join('\n') + '\n');
  add('dependencies/_dependencies.json', JSON.stringify({
    declared: (() => {
      try {
        return JSON.parse(files['package.json'] || '{}');
      } catch {
        return {};
      }
    })(),
    installed_count: collected.snapshot?.node_modules?.count ?? inventory.length,
    installed: inventory,
    note: collected.snapshot?.node_modules?.note || '',
  }, null, 2));

  // database/
  for (const [name, entry] of Object.entries(collected.schemas || {})) {
    add(`database/schema/${name}.jsonc`, entry.raw || JSON.stringify(entry.schema, null, 2));
  }
  for (const entry of collected.exports || []) {
    add(`database/data/${entry.entity}.json`, JSON.stringify(entry.records || [], null, 2));
  }
  add('database/_counts.json', JSON.stringify(collected.counts || {}, null, 2));

  // platform/
  const git = collected.snapshot?.git || {};
  add('platform/branches.json', JSON.stringify(git, null, 2));
  add('platform/git-history.txt', gitHistoryText(git));
  add('platform/app.json', JSON.stringify(collected.platform?.app || {}, null, 2));
  add('platform/secrets.json', JSON.stringify({
    generated_at: collected.generatedAt,
    note: 'Names only. Values are never included and are never readable by app code.',
    configured: collected.secrets?.configured || [],
    read_in_code_but_not_configured: collected.secrets?.read_in_code_but_not_configured || [],
    configured_but_never_read: collected.secrets?.configured_but_never_read || [],
  }, null, 2));
  add('platform/SECRETS.md', secretsMarkdown(collected.secrets));
  add('platform/secrets-usage.json', JSON.stringify(collected.secrets || {}, null, 2));

  // docs/
  const docs = buildBackupDocs(collected);
  for (const [path, content] of Object.entries(docs)) add(`docs/${path}`, content);

  // root documents
  add('secrets.env.template', secretsTemplate(collected.secrets));

  const manifest = {
    format: 'internal-backup',
    version: 1,
    generated_at: collected.generatedAt,
    app: collected.platform?.app || { name: appName },
    root_folder: rootName,
    totals: {
      code_files: codePaths.length + binaryPaths.length,
      build_files: Object.keys(buildFiles).length,
      entities: Object.keys(collected.schemas || {}).length,
      records: collected.counts?.record_count ?? 0,
      records_exported: collected.counts?.exported_count ?? 0,
      tables_truncated: collected.counts?.truncated_entities?.length ?? 0,
      installed_packages: inventory.length,
      secret_names: (collected.secrets?.configured || []).length,
    },
    start_here: ['README.txt', 'docs/REBUILD.md', 'docs/restore/restore.json', 'docs/ARCHITECTURE.md', 'CHECKSUMS.txt'],
    sections: {
      'code/': 'The full working tree at build time, plus code/_file-tree.txt listing every path.',
      'build/': 'The compiled assets the app served, plus build/_build.json describing how they were captured.',
      'dependencies/': 'package.json, the lockfile when present, and the installed package inventory.',
      'database/schema/': 'One .jsonc per entity, including its access rules.',
      'database/data/': 'One .json per entity with every exported record.',
      'database/_counts.json': 'Per-table totals, export scope and truncation flags.',
      'platform/': 'Branches, git history, app facts, secret names and where each is read.',
      'docs/': 'Architecture, rebuild steps, dependencies, branches, exit plan, restore order.',
      'secrets.env.template': 'Every secret name with an empty value.',
    },
    insert_order: collected.restore?.order || [],
    limitations: [
      'Secret values are not included and cannot be read by app code.',
      'OAuth tokens for connected accounts are not included; reconnect each provider.',
      'Password hashes and session tokens are blanked on export.',
      'Platform run history, analytics and call recordings stay on the platform.',
      'A table listed as truncated hit the export ceiling and needs a second pass.',
    ],
  };
  add('manifest.json', JSON.stringify(manifest, null, 2));
  add('README.txt', buildReadme(collected));

  // CHECKSUMS.txt — every file above, hashed.
  const checksumLines = ['# SHA-256 of every file in this archive (CHECKSUMS.txt itself is not listed).', ''];
  for (const entry of entries) {
    const bytes = typeof entry.data === 'string' ? encoder.encode(entry.data) : entry.data;
    checksumLines.push(`${await sha256(bytes)}  ${rootName}/${entry.path}`);
  }
  root.file('CHECKSUMS.txt', checksumLines.join('\n') + '\n');

  return zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 } });
}