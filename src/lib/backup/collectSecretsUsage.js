/**
 * collectSecretsUsage.js — where every secret name is read, and nowhere else.
 *
 * Scans the source snapshot for env reads and reports the file, line and code
 * for each one. Values are never collected: app code cannot read them and this
 * report never asks for them.
 */

const READERS = [
  /Deno\.env\.get\(\s*['"`]([A-Za-z0-9_]+)['"`]/g,
  /process\.env\.([A-Za-z_][A-Za-z0-9_]*)/g,
  /process\.env\[\s*['"`]([A-Za-z0-9_]+)['"`]\s*\]/g,
  /import\.meta\.env\.([A-Za-z0-9_]+)/g,
  /secrets\.get\(\s*['"`]([A-Za-z0-9_]+)['"`]/g,
];

const SELF_PREFIXES = ['src/lib/backup/', 'scripts/'];

function scopeOf(path) {
  if (/^base44\/functions\//.test(path)) return 'backend function';
  if (/^base44\/shared\//.test(path)) return 'shared module';
  if (/^render-ws-bridge\//.test(path)) return 'external bridge';
  if (/(^tests\/|\.test\.[cm]?[jt]sx?$)/.test(path)) return 'test';
  if (/^src\//.test(path)) return 'frontend';
  return 'docs/build';
}

export function collectSecretsUsage({ files = {}, platform = null } = {}) {
  const reads = [];
  const seen = new Set();

  for (const [file, text] of Object.entries(files)) {
    if (SELF_PREFIXES.some((prefix) => file.startsWith(prefix))) continue;
    if (typeof text !== 'string') continue;
    const lines = text.split('\n');
    for (let index = 0; index < lines.length; index += 1) {
      const line = lines[index];
      if (!line || line.length > 4000) continue;
      for (const pattern of READERS) {
        pattern.lastIndex = 0;
        let match;
        while ((match = pattern.exec(line)) !== null) {
          const name = match[1];
          if (!name) continue;
          const key = `${name}|${file}|${index + 1}`;
          if (seen.has(key)) continue;
          seen.add(key);
          reads.push({
            name,
            file,
            line: index + 1,
            scope: scopeOf(file),
            code: line.trim().slice(0, 300),
          });
        }
      }
    }
  }

  const byName = new Map();
  for (const read of reads) {
    if (!byName.has(read.name)) byName.set(read.name, { name: read.name, files: new Set(), scopes: new Set(), reads: [] });
    const entry = byName.get(read.name);
    entry.files.add(read.file);
    entry.scopes.add(read.scope);
    entry.reads.push(read);
  }

  const configured = [...(platform?.secret_names || [])].sort();
  const configuredSet = new Set(configured);
  const names = [...byName.values()]
    .map((entry) => ({
      name: entry.name,
      file_count: entry.files.size,
      files: [...entry.files].sort(),
      scopes: [...entry.scopes].sort(),
      configured: configuredSet.has(entry.name),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

  const readNames = new Set(names.map((entry) => entry.name));

  return {
    generated_at: new Date().toISOString(),
    note:
      'Secret names only. Values are never included in this archive and are never readable by app code — ' +
      'they are injected into backend functions by the platform at run time.',
    configured,
    configured_count: configured.length,
    names,
    reads: reads.sort((a, b) => a.name.localeCompare(b.name) || a.file.localeCompare(b.file) || a.line - b.line),
    read_in_code_but_not_configured: names.filter((entry) => !entry.configured).map((entry) => entry.name),
    configured_but_never_read: configured.filter((name) => !readNames.has(name)),
  };
}