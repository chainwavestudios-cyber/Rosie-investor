#!/usr/bin/env node
/**
 * snapshot-repo.mjs — captures the working tree before every build.
 *
 * The running app cannot read its own files, so the backup tool needs a
 * snapshot of the repository taken at build time. This script runs from the
 * `prebuild` hook in package.json and writes public/backup/source-snapshot.json.gz,
 * which the in-app collector fetches and decompresses when a backup is requested.
 *
 * It always exits 0: a snapshot failure must never break a deploy. When the
 * capture fails it still writes a valid (empty) snapshot so the archive can be
 * built without code.
 */
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const ROOT = process.cwd();
// Served as a static file rather than bundled: the tree is tens of megabytes,
// and the collector only fetches it when someone actually asks for a backup.
const OUT_REL = 'public/backup/source-snapshot.json.gz';
const OUT_FILE = path.join(ROOT, OUT_REL);
// dist/ is the compiled output; the collector captures the served build
// separately, so snapshotting it here would only double the size.
const SKIP_DIRS = new Set(['node_modules', '.git', '.vite', 'coverage', '.cache', '.turbo', 'dist']);
const SKIP_FILES = new Set([OUT_REL, '.DS_Store']);

function walk(dir, found) {
  let entries = [];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    const rel = path.relative(ROOT, full).split(path.sep).join('/');
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      walk(full, found);
    } else if (entry.isFile()) {
      if (SKIP_FILES.has(rel)) continue;
      found.push(rel);
    }
  }
}

function looksText(buffer) {
  if (typeof Buffer.isUtf8 === 'function') {
    try { return Buffer.isUtf8(buffer); } catch { return false; }
  }
  return !buffer.includes(0);
}

function git(command) {
  try {
    return execSync(command, {
      cwd: ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      maxBuffer: 32 * 1024 * 1024,
    }).trim();
  } catch {
    return '';
  }
}

function collectGit() {
  const branch = git('git rev-parse --abbrev-ref HEAD');
  const remote = git('git remote -v');
  const refs = [];
  for (const line of git('git for-each-ref --format=%(refname)%09%(objectname:short)%09%(contents:subject)').split('\n')) {
    if (!line.trim()) continue;
    const [ref, head, ...rest] = line.split('\t');
    refs.push({ ref, head: head || '', subject: rest.join('\t') });
  }
  const commits = [];
  for (const line of git('git log -n 100 --date=iso-strict --pretty=format:%H%x09%ad%x09%s').split('\n')) {
    if (!line.trim()) continue;
    const [hash, date, ...rest] = line.split('\t');
    commits.push({ hash, date: date || '', subject: rest.join('\t') });
  }
  return {
    branch,
    remote,
    refs,
    commits,
    note: refs.length || commits.length
      ? 'Read from the git checkout this build ran in.'
      : 'No git history was available in this build environment.',
  };
}

function packageVersion(file) {
  try {
    const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (parsed && parsed.name && parsed.version) return `${parsed.name}@${parsed.version}`;
  } catch {
    /* ignore */
  }
  return null;
}

function collectNodeModules() {
  const dir = path.join(ROOT, 'node_modules');
  const inventory = [];
  try {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.name.startsWith('.')) continue;
      if (entry.name.startsWith('@')) {
        const scoped = path.join(dir, entry.name);
        for (const sub of fs.readdirSync(scoped, { withFileTypes: true })) {
          if (!sub.isDirectory()) continue;
          const found = packageVersion(path.join(scoped, sub.name, 'package.json'));
          if (found) inventory.push(found);
        }
      } else {
        const found = packageVersion(path.join(dir, entry.name, 'package.json'));
        if (found) inventory.push(found);
      }
    }
  } catch {
    /* node_modules may be absent */
  }
  inventory.sort();
  return {
    count: inventory.length,
    inventory,
    note: 'Installed package inventory read from node_modules at build time (name@version).',
  };
}

function main() {
  const payload = {
    generated_at: new Date().toISOString(),
    file_count: 0,
    files: {},
    binaries: {},
    git: { branch: '', remote: '', refs: [], commits: [], note: 'Snapshot failed.' },
    node_modules: { count: 0, inventory: [], note: 'Not captured.' },
  };

  try {
    const paths = [];
    walk(ROOT, paths);
    paths.sort();
    for (const rel of paths) {
      const full = path.join(ROOT, rel);
      let buffer;
      try {
        const stat = fs.statSync(full);
        if (!stat.isFile()) continue;
        buffer = fs.readFileSync(full);
      } catch {
        continue;
      }
      if (looksText(buffer)) payload.files[rel] = buffer.toString('utf8');
      else payload.binaries[rel] = buffer.toString('base64');
    }
    payload.file_count = Object.keys(payload.files).length + Object.keys(payload.binaries).length;
    payload.skipped_directories = [{ path: 'dist/', reason: 'compiled output is captured from the live build instead' }];
    payload.git = collectGit();
    payload.node_modules = collectNodeModules();
  } catch (error) {
    console.error('[snapshot-repo] capture failed:', error?.message || error);
  }

  try {
    fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
    const compressed = zlib.gzipSync(Buffer.from(JSON.stringify(payload)), { level: 9 });
    fs.writeFileSync(OUT_FILE, compressed);
    console.log(
      `[snapshot-repo] ${payload.file_count} files, ${payload.node_modules.count} packages, ` +
      `${payload.git.commits.length} commits → ${OUT_REL} (${(compressed.length / 1048576).toFixed(1)} MB)`,
    );
  } catch (error) {
    console.error('[snapshot-repo] could not write snapshot:', error?.message || error);
  }
}

main();