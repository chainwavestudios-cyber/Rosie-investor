/**
 * collectBackup.js — gathers everything the archive needs.
 *
 * Order: source snapshot → entity schemas → build output → platform facts →
 * every entity's records through the gateway → secrets usage → architecture →
 * exit plan → restore order. Records are paged until each entity is complete;
 * a 401 or 403 stops the record phase and the archive is still produced with
 * code, schemas, build output and platform facts.
 */
import { parseJsonc } from './jsonc.js';
import { collectRuntime } from './collectRuntime.js';
import { collectSecretsUsage } from './collectSecretsUsage.js';
import { collectArchitecture } from './collectArchitecture.js';
import { collectPortability } from './collectPortability.js';
import { buildRestoreOrder } from './restoreOrder.js';
import { base44 } from '@/api/base44Client';

const GATEWAY = 'internalBackup';
const PAGE_SIZE = 500;
const MAX_PAGES = 400;
const SIGN_IN_NOTE = 'Records not exported: sign in';
const SNAPSHOT_URL = '/backup/source-snapshot.json.gz';

function emptySnapshot(note) {
  return {
    generated_at: null,
    file_count: 0,
    files: {},
    binaries: {},
    git: { branch: '', remote: '', refs: [], commits: [], note },
    node_modules: { count: 0, inventory: [], note },
    note,
  };
}

/**
 * The working tree is served as one gzipped static file (written by the
 * prebuild hook) rather than bundled — it is far too large to ship in the app.
 */
async function loadSnapshot() {
  try {
    const response = await fetch(`${SNAPSHOT_URL}?t=${Date.now()}`, { cache: 'no-store' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const bytes = new Uint8Array(await response.arrayBuffer());
    const text = await new Response(
      new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')),
    ).text();
    return JSON.parse(text);
  } catch (error) {
    return emptySnapshot(`The source snapshot could not be loaded (${error?.message || error}).`);
  }
}

function appSlug() {
  try {
    const label = (window.location.hostname || '').split('.')[0] || 'app';
    return label.replace(/[^a-zA-Z0-9-]/g, '-').toLowerCase() || 'app';
  } catch {
    return 'app';
  }
}

function readSchemas(files) {
  const schemas = {};
  for (const [path, text] of Object.entries(files)) {
    const match = /^base44\/entities\/([^/]+)\.jsonc?$/.exec(path);
    if (!match) continue;
    try {
      schemas[match[1]] = { path, raw: text, schema: parseJsonc(text) };
    } catch (error) {
      schemas[match[1]] = { path, raw: text, schema: null, error: String(error?.message || error) };
    }
  }
  return schemas;
}

async function callGateway(payload) {
  const response = await base44.functions.invoke(GATEWAY, payload);
  return response?.data ?? response;
}

function statusOf(error) {
  return Number(error?.status || error?.response?.status || error?.data?.status || 0);
}

async function exportEntity(entity, session, onProgress) {
  const records = [];
  let cursor = null;
  let total = null;
  let truncated = false;
  let authFailed = false;
  let scope = 'none';
  let error = '';

  for (let page = 0; page < MAX_PAGES; page += 1) {
    let data;
    try {
      data = await callGateway({ entity, cursor: cursor || undefined, session, limit: PAGE_SIZE });
    } catch (requestError) {
      const status = statusOf(requestError);
      if (status === 401 || status === 403) {
        authFailed = true;
        break;
      }
      error = String(requestError?.response?.data?.error || requestError?.message || requestError);
      break;
    }
    if (!data?.ok) {
      error = data?.error || 'The gateway refused this entity.';
      break;
    }
    scope = data.scope || scope;
    if (typeof data.total === 'number') total = data.total;
    const batch = Array.isArray(data.records) ? data.records : [];
    records.push(...batch);
    onProgress(`Exporting ${entity} (${records.length} of ${total ?? '?'})…`);
    if (!data.has_more) break;
    if (!data.next_cursor || data.next_cursor === cursor) {
      truncated = true;
      break;
    }
    cursor = data.next_cursor;
    if (page === MAX_PAGES - 1) truncated = true;
  }

  return {
    entity,
    scope,
    total: total ?? records.length,
    exported: records.length,
    truncated,
    records,
    authFailed,
    ...(error ? { error } : {}),
  };
}

export async function collectBackup({ internalSession = null, coreSession = null, onProgress = () => {} } = {}) {
  const report = (message) => {
    try {
      onProgress(message);
    } catch {
      /* a status handler must never break the run */
    }
  };

  const generatedAt = new Date().toISOString();

  report('Reading the source snapshot…');
  const snapshot = await loadSnapshot();
  const files = snapshot.files || {};
  const binaries = snapshot.binaries || {};

  const schemas = readSchemas(files);
  const entityNames = Object.keys(schemas).sort();

  report('Capturing build output…');
  const build = await collectRuntime(report);

  report('Reading platform facts…');
  let platform = { app: { id: '', name: appSlug(), url: window.location.origin }, secret_names: [] };
  try {
    const answer = await callGateway({ action: 'platform', session: internalSession });
    if (answer?.ok) platform = { ...platform, ...answer };
  } catch (error) {
    platform.platform_error = String(error?.message || error);
  }

  const backendFunctions = Object.keys(files)
    .filter((path) => /^base44\/functions\/[^/]+\/entry\.ts$/.test(path))
    .map((path) => path.split('/')[2])
    .sort();
  platform.app = {
    ...(platform.app || {}),
    name: platform.app?.name || appSlug(),
    url: platform.app?.url || window.location.origin,
    backend_functions: backendFunctions,
    entity_count: entityNames.length,
    sso_providers: 'platform-managed — see docs/EXIT-PLAN.md for the replacement path',
    core_session: !!coreSession,
  };

  const exportsList = [];
  let signedOut = false;
  for (const entity of entityNames) {
    if (signedOut) {
      exportsList.push({
        entity, scope: 'none', total: 0, exported: 0, truncated: false, records: [], note: SIGN_IN_NOTE,
      });
      continue;
    }
    const result = await exportEntity(entity, internalSession, report);
    if (result.authFailed) {
      signedOut = true;
      exportsList.push({ ...result, records: [], note: SIGN_IN_NOTE });
      continue;
    }
    exportsList.push(result);
  }
  report(signedOut ? 'Records skipped — not signed in.' : `Records exported (${exportsList.reduce((sum, entry) => sum + entry.exported, 0)}).`);

  report('Mapping secret usage…');
  const secrets = collectSecretsUsage({ files, platform });

  report('Writing architecture and exit plan…');
  const appName = platform.app?.name || appSlug();
  const architecture = collectArchitecture({ files, schemas, exportsList, platform, appName });
  const portability = collectPortability({ files, schemas });
  const restore = buildRestoreOrder(schemas, exportsList);

  const counts = {
    generated_at: generatedAt,
    entity_count: entityNames.length,
    record_count: exportsList.reduce((sum, entry) => sum + (entry.total || 0), 0),
    exported_count: exportsList.reduce((sum, entry) => sum + (entry.exported || 0), 0),
    truncated_entities: exportsList.filter((entry) => entry.truncated).map((entry) => entry.entity),
    missing: exportsList.filter((entry) => entry.note).map((entry) => ({ entity: entry.entity, note: entry.note })),
    failed: exportsList.filter((entry) => entry.error).map((entry) => ({ entity: entry.entity, error: entry.error })),
    signed_out: signedOut,
    note: 'Totals as reported by the gateway for each table. A truncated table hit the page ceiling.',
  };

  report('Backup contents ready.');

  return {
    generatedAt,
    appName,
    snapshot: { generated_at: snapshot.generated_at, file_count: snapshot.file_count, files, binaries, git: snapshot.git, node_modules: snapshot.node_modules },
    schemas,
    build,
    platform,
    exports: exportsList,
    counts,
    secrets,
    architecture,
    portability,
    restore,
  };
}