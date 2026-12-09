/** Rosie Core -> Probo sanitized evidence metadata contract; no network or secrets. */
import { readFileSync } from 'node:fs';
// Source catalog is a draft allowlist, NOT an approved Probo resource mapping.
const catalog = JSON.parse(readFileSync(new URL('./controls/catalog.v1.json', import.meta.url), 'utf8'));
const catalogKinds = new Map(catalog.controls.map(c => [c.id, c.evidence_kind]));
if (catalogKinds.size !== catalog.controls.length) throw Error('duplicate_source_control_catalog_id');
const APP_KEYS = new Set(['core', 'bob']);
const SOURCES = new Set(['automated-security-test', 'access-review', 'backup-restore-test', 'change-control', 'provider-dpa-review']);
const KEYS = ['contract', 'app_key', 'environment', 'control_id', 'evidence_kind', 'source_event_id', 'occurred_at', 'source_sha256', 'outcome'];
const SHA256 = /^[0-9a-f]{64}$/;
const EVENT_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,127}$/;
const CONTROL = /^(CORE|BOB)-SEC-[0-9]{3}$/;
export class EvidenceValidationError extends Error {}
export function validateRosieEvidenceV1(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new EvidenceValidationError('invalid evidence object');
  if (Object.keys(value).length !== KEYS.length || Object.keys(value).some(k => !KEYS.includes(k))) throw new EvidenceValidationError('unapproved fields');
  if (value.contract !== 'rosie.grc.evidence.v1') throw new EvidenceValidationError('invalid contract');
  if (!APP_KEYS.has(value.app_key) || value.environment !== 'staging') throw new EvidenceValidationError('invalid app or environment');
  if (typeof value.control_id !== 'string' || !CONTROL.test(value.control_id) || (value.app_key === 'bob' ? !value.control_id.startsWith('BOB-') : !value.control_id.startsWith('CORE-'))) throw new EvidenceValidationError('invalid control ID');
  if (!catalogKinds.has(value.control_id)) throw new EvidenceValidationError('unknown source control');
  if (!SOURCES.has(value.evidence_kind) || catalogKinds.get(value.control_id) !== value.evidence_kind) throw new EvidenceValidationError('invalid evidence kind for source control');
  if (typeof value.source_event_id !== 'string' || !EVENT_ID.test(value.source_event_id)) throw new EvidenceValidationError('invalid event ID');
  if (typeof value.source_sha256 !== 'string' || !SHA256.test(value.source_sha256)) throw new EvidenceValidationError('invalid source digest');
  if (typeof value.occurred_at !== 'string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z$/.test(value.occurred_at) || Number.isNaN(Date.parse(value.occurred_at))) throw new EvidenceValidationError('invalid timestamp');
  if (!['pass', 'fail', 'review'].includes(value.outcome)) throw new EvidenceValidationError('invalid outcome');
  return Object.freeze({ ...value });
}
// Caller must supply authorized transport and a durable idempotency store.
// This module deliberately cannot send evidence or bypass Probo admin access.
