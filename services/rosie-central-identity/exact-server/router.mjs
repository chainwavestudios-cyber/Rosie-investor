import { fieldTypes, readRules, functionPorts, catalogs } from './source-contracts.mjs';
import { handleWorkflow } from './workflows.mjs';
import { handleProgressRead } from '../exact-progress/progress.mjs';
import { handleProgramRead } from '../exact-program/program.mjs';
import {handleSubscriptions} from '../exact-rebuild-services/subscriptions.mjs';
import { catalogFields } from '../exact-catalog-read/catalog-contracts.mjs';
import {handleProductBible} from '../exact-rebuild-program/product-bible.mjs';
import {handleRebuildService} from '../exact-rebuild-services/services.mjs';
import {handleBrandStudio} from '../exact-brand-studio/brand-studio.mjs';
import { documentRead, readHistoricalBible, requireRevisionKey } from '../exact-catalog-read/library.mjs';
import {handleProviderVault} from './provider-vault.mjs';
import {handleVipReadiness} from './vip-support-readiness.mjs';

const root = '/native/exact-api/';
const historicalInventorySizes=Object.freeze({CoreApplication:20,CoreInfrastructureNode:21,CoreIntegrationEdge:80});
const headers = { 'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer' };
const reply = (body, status = 200) => Response.json(body, { status, headers });
const errors = {
  invalid_request: [400, 'The request does not match this read contract.'],
  identity_required: [401, 'Sign in to Rosie Core to continue.'],
  forbidden: [403, 'This session does not have access to that source.'],
  not_found: [404, 'The requested record was not found.'],
  method_not_allowed: [405, 'This operation does not accept that method.'],
  payload_too_large: [413, 'The request exceeds the read limit.'],
  not_implemented: [501, 'This operation has not been ported to native Core.'],
  unavailable: [503, 'The native data source could not complete this read.'],
};
class ApiError extends Error { constructor(code) { super(code); this.code = code; } }
function reject(code) { throw new ApiError(code); }
const plain = value => value !== null && typeof value === 'object' && !Array.isArray(value) &&
  (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
const ident = key => '"' + key + '"'; // all identifier arguments are checked against the generated source schema
const hasText = value => typeof value === 'string' && value.trim().length > 0;

async function jsonBody(request, maximum) {
  if (Number(request.headers.get('content-length')) > maximum) reject('payload_too_large');
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') reject('invalid_request');
  const reader = request.body?.getReader();
  if (!reader) reject('invalid_request');
  let size = 0;
  const chunks = [];
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maximum) { await reader.cancel(); reject('payload_too_large'); }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  let data;
  try { data = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks))); }
  catch { reject('invalid_request'); }
  if (!plain(data)) reject('invalid_request');
  return data;
}

function requireAdministrator(actor, access) {
  if (!actor || !hasText(actor.subject)) reject('identity_required');
  if (actor.active !== true || actor.mfaReady !== true || actor.grant !== 'administrator' ||
      actor.environment !== 'staging' || !hasText(actor.organization) || !hasText(access?.tenant_id) ||
      !hasText(access?.seat_id) || (Object.hasOwn(access, 'subject') && access.subject !== actor.subject)) reject('forbidden');
}

function valueFor(type, value) {
  if (value === null) return null;
  if (type === 'boolean' && typeof value === 'boolean') return value;
  if (type === 'number' && typeof value === 'number' && Number.isFinite(value)) return value;
  if (type === 'integer' && Number.isSafeInteger(value)) return value;
  if (type === 'array' && Array.isArray(value) && value.length <= 50 && value.every(item => typeof item === 'string' && item.length <= 512)) {
    return JSON.stringify(value);
  }
  if (type === 'string' && typeof value === 'string' && value.length <= 2048 && !value.includes('\0')) return value;
  if (type === 'timestamp' && typeof value === 'string' && /^\d{4}-\d\d-\d\dT.+(?:Z|[+-]\d\d:\d\d)$/.test(value) && !Number.isNaN(Date.parse(value))) {
    return value;
  }
  reject('invalid_request');
}

function exactQuery(entity, body) {
  const catalog = Object.hasOwn(catalogFields, entity);
  const types = catalog ? catalogFields[entity] : fieldTypes[entity];
  if (!types) reject('not_implemented');
  const field = name => {
    if (typeof name !== 'string' || !Object.hasOwn(types, name)) reject('invalid_request');
    return name;
  };
  const op = body.operation;
  if (!['get', 'list', 'filter'].includes(op)) reject('not_implemented');
  const keys = op === 'get' ? ['operation', 'id', 'fields'] : ['operation', 'sort', 'limit', 'skip', 'fields', ...(op === 'filter' ? ['filter'] : [])];
  if (Object.keys(body).some(k => !keys.includes(k))) reject('invalid_request');
  const selected = body.fields === undefined ? Object.keys(types) : body.fields;
  if (!Array.isArray(selected) || selected.length === 0 || selected.length > Object.keys(types).length) reject('invalid_request');
  const fields = selected.map(field);
  if (new Set(fields).size !== fields.length) reject('invalid_request');
  const order = body.sort ?? '-created_date';
  if (typeof order !== 'string') reject('invalid_request');
  const sortKey = field(order.startsWith('-') ? order.slice(1) : order);
  const direction = order.startsWith('-') ? 'DESC' : 'ASC';
  const limit = op === 'get' ? 1 : body.limit ?? 50;
  const skip = body.skip ?? 0;
  const brandLibrary = catalog && ['CoreBrandAsset','CoreBrandSheet'].includes(entity);
  if (!Number.isSafeInteger(limit) || limit < 0 || limit > (brandLibrary ? 1000 : 500) ||
      !Number.isSafeInteger(skip) || skip < 0 || skip > (brandLibrary ? 99000 : 10000)) reject('invalid_request');
  if (op === 'get' && (!hasText(body.id) || body.id.length > 512)) reject('invalid_request');
  const filter = op === 'get' ? {id: body.id} : body.filter ?? {};
  if (!plain(filter) || Object.keys(filter).length > 16) reject('invalid_request');
  const params = [];
  const bind = value => { params.push(value); return '$' + params.length; };
  const predicates = [];
  for (const [key, value] of Object.entries(filter)) {
    const col = ident(field(key));
    if (plain(value)) {
      if (Object.keys(value).length !== 1 || !Array.isArray(value.$in) || value.$in.length > 50) reject('invalid_request');
      const tests = value.$in.map(item => item === null ? col + ' IS NULL' : col + ' = ' + bind(valueFor(types[key], item)));
      predicates.push(tests.length ? '(' + tests.join(' OR ') + ')' : 'false');
    } else predicates.push(value === null ? col + ' IS NULL' : col + ' = ' + bind(valueFor(types[key], value)));
  }
  const projection = fields.map(key => {
    // NUMERIC is read as text until the source JS-number contract is validated.
    return ['number','integer'].includes(types[key]) ? ident(key) + '::text AS ' + ident(key) : ident(key);
  }).join(', ');
  const where = predicates.length ? 'WHERE ' + predicates.join(' AND ') : '';
  const sql = `SELECT CASE WHEN current_database() = 'rosie_core_native_staging' AND current_user = 'rosie_core_exact_reader'
    THEN (WITH limited AS MATERIALIZED (
      SELECT ${projection}, record.${ident(sortKey)} AS __sort, record.id AS __id FROM ${catalog ? 'rosie_core_catalog' : 'rosie_core_exact'}.${ident(entity)} AS record
      ${where} ORDER BY record.${ident(sortKey)} ${direction} NULLS LAST, record.id ASC LIMIT ${bind(limit)} OFFSET ${bind(skip)}
    ), projected AS MATERIALIZED (
      SELECT to_jsonb(limited) - '__sort' - '__id' AS item, __sort, __id FROM limited
    ) SELECT CASE WHEN COALESCE((SELECT sum(octet_length(item::text)) FROM projected), 0) <= ${catalog ? 8388608 : 1048576}
      THEN (SELECT COALESCE(jsonb_agg(item ORDER BY __sort ${direction} NULLS LAST, __id ASC), '[]'::jsonb) FROM projected)
      END) END AS records`;
  return { sql, params, fields, types, op };
}

function normalizeRecords(records, plan) {
  if (!Array.isArray(records)) reject('unavailable');
  return records.map(row => {
    const out = {};
    for (const key of plan.fields) {
      if (!Object.hasOwn(row, key)) reject('unavailable');
      const value = row[key];
      if (value !== null && ['number', 'integer'].includes(plan.types[key])) {
        const number = Number(value);
        if (!Number.isFinite(number) || (Number.isInteger(number) && !Number.isSafeInteger(number))) reject('unavailable');
        out[key] = number;
      } else if (value !== null && plan.types[key] === 'timestamp') {
        const instant = new Date(value);
        if (!Number.isFinite(instant.valueOf())) reject('unavailable');
        out[key] = instant.toISOString();
      } else out[key] = value;
    }
    return out;
  });
}

async function publicCatalog(name, request) {
  if (name === 'coreSharedServicesManifest') {
    if (request.method !== 'POST') reject('method_not_allowed');
    const body = await jsonBody(request, 256);
    if (Object.keys(body).length !== 1) reject('invalid_request');
    if (body.action === 'services') return reply({ ok:true, issuer:'rosie-core', contract:catalogs.servicesVersion, services:catalogs.services });
    if (body.action === 'abracadabra_onboarding') return reply({ ok:true, issuer:'rosie-core', contract:catalogs.onboarding.version,
      onboarding:catalogs.onboarding, enrollment_status:'available_for_presentation_only', production_pairing_authorized:false,
      encrypted_data_sync_authorized:false, customer_identity_or_org_authorized:false,
      note:'Intro/extension download may be shown before product signup. An actual key must be generated and verified later, after a trusted customer identity and org membership exist.' });
    reject('invalid_request');
  }
  if (!['coreUiCompositionCatalog','coreUiEngineCatalog'].includes(name)) reject('not_implemented');
  if (request.method === 'POST') {
    if (Object.keys(await jsonBody(request, 256)).length) reject('invalid_request');
  } else if (request.method !== 'GET') reject('method_not_allowed');
  return name === 'coreUiEngineCatalog' ? reply({ ok:true, ...catalogs.engine }) :
    reply({ ok:true, issuer:'rosie-core', contract:catalogs.compositionVersion, providers:catalogs.providers,
      intents:catalogs.intents, execution:{ auto_install:false, auto_purchase:false, auto_publish:false, requires_review:true } });
}

export async function handleExactApi(request, { origin, actor, access, pool, brandPool, providerVault } = {}) {
  const url = new URL(request.url);
  if (!url.pathname.startsWith(root)) return null;
  const parts = url.pathname.slice(root.length).split('/');
  if (!['entities','functions'].includes(parts[0])) return null;
  try {
    if (url.origin !== origin || (request.headers.has('origin') && request.headers.get('origin') !== origin)) reject('forbidden');
    if (url.search) reject('invalid_request');
    const [kind, name, action] = parts;
    if (kind === 'functions') {
      if (parts.length !== 2) reject('not_found');
      const context = {origin,actor,access,pool,brandPool,providerVault};
      const helpers = {reply,reject,jsonBody,requireAdministrator};
      const vip=await handleVipReadiness(name,request,context,helpers);
      if(vip)return vip;
      const subscriptions = await handleSubscriptions(name,request,context,helpers);
      if (subscriptions) return subscriptions;
      const vault = await handleProviderVault(name,request,context,helpers);
      if (vault) return vault;
      const studio = await handleBrandStudio(name,request,context,helpers);
      if (studio) return studio;
      const gate = await handleProductBible(name,request,context,helpers);
      if (gate) return gate;
      const service = await handleRebuildService(name,request,context,helpers);
      if (service) return service;
      const program = await handleProgramRead(kind, name, action, request, context, helpers);
      if (program) return program;
      const progress = await handleProgressRead(kind, name, action, request, context, helpers);
      if (progress) return progress;
      const workflow = await handleWorkflow(name, request, context, helpers);
      if (workflow) return workflow;
      return await publicCatalog(name, request);
    }
    const library = name==='CoreDocument' && action==='library';
    const inventory=action==='recovered-inventory' && Object.hasOwn(historicalInventorySizes,name);
    if (parts.length !== 3 || (!inventory && !library && !['query','mutate'].includes(action))) reject('not_found');
    requireAdministrator(actor, access);
    if (request.method !== 'POST') reject('method_not_allowed');
    if (action === 'mutate') reject('not_implemented');
    if (!Object.hasOwn(readRules, name)) reject('not_implemented');
    if (readRules[name] !== 'admin') reject('forbidden');
    if(inventory){
      if(actor.organization!=='rosie-core-internal' || request.headers.get('origin')!==origin ||
        (request.headers.has('sec-fetch-site') && request.headers.get('sec-fetch-site')!=='same-origin'))reject('forbidden');
      const body=await jsonBody(request,128);
      if(Object.keys(body).length!==1 || body.operation!=='list')reject('invalid_request');
      if(!pool?.query)reject('unavailable');
      const {rows}=await pool.query(`SELECT observed_at,details,current_connection_status FROM rosie_core_exact.historical_registry_inventory
        WHERE current_database()='rosie_core_native_staging' AND current_user='rosie_core_exact_reader' AND entity=$1 ORDER BY item_key LIMIT 81`,[name]);
      if(rows.length!==historicalInventorySizes[name] || rows.some(r=>r.current_connection_status!=='awaiting_native_evidence'))reject('unavailable');
      return reply({source:'recovered_registry_inventory',observed_at:rows[0].observed_at,current_connection_status:'awaiting_native_evidence',
        data:rows.map(r=>r.details)});
    }
    if (!library) {
      const program = await handleProgramRead(kind, name, action, request, {actor,access,pool}, {reply,reject,jsonBody,requireAdministrator});
      if (program) return program;
      const progress = await handleProgressRead(kind, name, action, request, {actor,access,pool}, {reply,reject,jsonBody,requireAdministrator});
      if (progress) return progress;
    }
    const catalog=Object.hasOwn(catalogFields,name);
    if (!Object.hasOwn(fieldTypes,name) && !catalog) reject('not_implemented');
    if (catalog && actor.organization!=='rosie-core-internal') reject('forbidden');
    if (catalog && request.headers.get('sec-fetch-site')==='cross-site') reject('forbidden');
    let body=await jsonBody(request,16384);
    if(library && body.operation==='historical_v4')return reply(await readHistoricalBible(pool,body,request,origin,reject));
    if (library) body=documentRead(body,catalogFields.CoreDocument,reject);
    if (name==='CoreDocumentRevision') requireRevisionKey(body,reject);
    const plan = exactQuery(name,body);
    if (!pool || typeof pool.query !== 'function') reject('unavailable');
    const { rows } = await pool.query(plan.sql, plan.params);
    if (rows.length !== 1) reject('unavailable');
    const records = normalizeRecords(rows[0].records, plan);
    if (plan.op === 'get' && !records.length) reject('not_found');
    return reply({ data: plan.op === 'get' ? records[0] : records });
  } catch (error) {
    const code = error instanceof ApiError ? error.code : 'unavailable';
    const [status, message] = errors[code];
    const detail = { code, message };
    if (code === 'not_implemented') {
      const [kind, name, action] = parts;
      const known = kind === 'functions' ? Object.hasOwn(functionPorts, name) : Object.hasOwn(readRules, name);
      detail.operation = { kind, action: kind === 'functions' ? 'invoke' : action, recovered_source: known, implemented: false };
      if (known) detail.operation.name = name;
    }
    return reply({ error: detail }, status);
  }
}
