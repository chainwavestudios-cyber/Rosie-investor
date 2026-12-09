// Engineering integration test only. Uses a fresh CI-local PostgreSQL service,
// never Neon, deployed credentials, or upstream Probo application tables.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import pg from 'pg';
import { acceptSignedEvidence, makeSignedEnvelope } from '../core-evidence-gateway.mjs';
import { postgresEvidenceAdapter } from '../postgres-evidence-adapter.mjs';

const now = new Date('2026-11-18T14:00:00.000Z');
const source = 'rosie-core-staging';
const other = 'other-core-staging';
const key = 'fixture-only-signing-key-not-for-deployment';
const event = {contract:'rosie.grc.evidence.v1',app_key:'core',environment:'staging',
  control_id:'CORE-SEC-001',evidence_kind:'automated-security-test',
  source_event_id:'source-event-001',occurred_at:now.toISOString(),source_sha256:'a'.repeat(64),outcome:'pass'};
const fixture = {host:'127.0.0.1',port:55432,user:'bridge_fixture',password:'fixture-only-not-a-secret',
  database:'rosie_bridge_ci_fixture',ssl:false,max:4,connectionTimeoutMillis:5000,statement_timeout:10000};
const mapping = org => ({enabled:true,key,app_key:'core',source_org_id:'core-org-001',
  probo_org_id:org,approvedSourceOrganizations:['core-org-001']});
const cfg = (pool, org='probo-org-001') => ({now,sources:{[source]:mapping(org),[other]:mapping(org)},adapter:postgresEvidenceAdapter(pool)});
const signed = (nonce, ev=event, sender=source) => makeSignedEnvelope({event:ev,key,source:sender,timestamp:now.getTime(),nonce});

test('signed gateway uses real durable uniqueness, rollback and receipt recovery', {timeout:45000}, async () => {
  assert.equal(process.env.GITHUB_ACTIONS,'true','CI-only fixture');
  assert.equal(process.env.ROSIE_BRIDGE_DISPOSABLE_TEST,'1','explicit fixture gate');
  let pool = new pg.Pool(fixture);
  try {
    const target = (await pool.query("select current_database() as db, current_user as usr, to_regnamespace('rosie_grc_bridge') is null as fresh")).rows[0];
    assert.deepEqual(target,{db:fixture.database,usr:fixture.user,fresh:true});
    const migration=await readFile(new URL('../sql/001_evidence_gateway.sql',import.meta.url),'utf8');
    await pool.query(migration);
    await pool.query(migration); // repeat apply must preserve the same schema
    const pair = await Promise.all([
      acceptSignedEvidence(signed('nonce-00000001'),cfg(pool)),
      acceptSignedEvidence(signed('nonce-00000002'),cfg(pool))
    ]);
    assert.deepEqual(pair.map(x=>x.status).sort(),['accepted','duplicate']);
    assert.equal(pair[0].receipt_id,pair[1].receipt_id);
    const receipt = pair[0].receipt_id;
    await assert.rejects(acceptSignedEvidence(signed('nonce-00000001'),cfg(pool)),/replay_detected/);
    await assert.rejects(acceptSignedEvidence(signed('nonce-00000003',{...event,outcome:'fail'}),cfg(pool)),/conflicting_duplicate/);
    await assert.rejects(acceptSignedEvidence(signed('nonce-00000004',event,other),cfg(pool)),/conflicting_duplicate/);
    const before = (await pool.query('select count(*)::int as n from rosie_grc_bridge.replay_nonce')).rows[0];
    assert.equal(before.n,2,'failed transactions must not consume nonces');
    // Simulate losing the ACK and reconnecting the process, then retry with a fresh nonce.
    await pool.end();
    pool=new pg.Pool(fixture);
    const retry=await acceptSignedEvidence(signed('nonce-00000005'),cfg(pool));
    assert.equal(retry.status,'duplicate');
    assert.equal(retry.receipt_id,receipt);
    // A different authorized destination receives a separate record, not the first receipt.
    const separate=await acceptSignedEvidence(signed('nonce-00000006'),cfg(pool,'probo-org-002'));
    assert.equal(separate.status,'accepted');
    assert.notEqual(separate.receipt_id,receipt);
    const rows=(await pool.query('select receipt_id,source_node,target_probo_org,event_json from rosie_grc_bridge.evidence_inbox order by target_probo_org')).rows;
    assert.equal(rows.length,2);
    assert.equal(rows[0].receipt_id,receipt);
    assert.equal(rows[0].source_node,source);
    assert.equal(rows[0].target_probo_org,'probo-org-001');
    assert.equal(rows[1].target_probo_org,'probo-org-002');
    assert.equal(rows[0].event_json.source_event_id,event.source_event_id);
    assert.equal((await pool.query('select count(*)::int as n from rosie_grc_bridge.replay_nonce')).rows[0].n,4);
  } finally { await pool.end(); }
});
