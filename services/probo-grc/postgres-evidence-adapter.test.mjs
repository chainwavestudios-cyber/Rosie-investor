import test from 'node:test';
import assert from 'node:assert/strict';
import { postgresEvidenceAdapter } from './postgres-evidence-adapter.mjs';
const data={replayKey:'rosie-core-staging:nonce-00000001',dedupeKey:'probo-org-001:core:source-event-001',envelopeDigest:'a'.repeat(64),
record:{source:'rosie-core-staging',sourceOrgId:'core-org-001',proboOrgId:'probo-org-001',receivedAt:'2026-11-18T14:00:00.000Z',event:{contract:'rosie.grc.evidence.v1'}}};
function pool({failReplay=false,duplicate=false,conflict=false,priorSource=data.record.source,priorSourceOrg=data.record.sourceOrgId,priorOrg=data.record.proboOrgId}={}) {
 const logs=[],client={
 async query(sql,params) {
  logs.push({sql,params});
  if(sql==='BEGIN ISOLATION LEVEL READ COMMITTED'||sql==='COMMIT'||sql==='ROLLBACK') return {rowCount:0,rows:[]};
  if(sql.includes('replay_nonce')) return {rowCount:failReplay?0:1,rows:[]};
  if(sql.includes('INSERT INTO rosie_grc_bridge.evidence_inbox'))return{rowCount:duplicate?0:1,rows:[]};
  if(sql.includes('SELECT receipt_id'))return{rowCount:1,rows:[{receipt_id:'receipt-old-123456',source_node:priorSource,source_org_id:priorSourceOrg,target_probo_org:priorOrg,envelope_digest:conflict?'b'.repeat(64):data.envelopeDigest}]};
  throw Error('unexpected_sql');
 },release(){logs.push({sql:'RELEASE'});}};
 return {logs,connect:async()=>client};
}
test('accepted receipt commits and releases',async()=>{
 const p=pool();const r=await postgresEvidenceAdapter(p).commitUnique(data);
 assert.equal(r.status,'accepted');assert.match(r.receiptId,/^receipt-/);
 assert.deepEqual(p.logs.map(x=>x.sql).filter(x=>['BEGIN ISOLATION LEVEL READ COMMITTED','COMMIT','ROLLBACK','RELEASE'].includes(x)),['BEGIN ISOLATION LEVEL READ COMMITTED','COMMIT','RELEASE']);
});
test('same event new nonce returns durable duplicate receipt',async()=>{
 const p=pool({duplicate:true});
 const r=await postgresEvidenceAdapter(p).commitUnique(data);
 assert.deepEqual(r,{status:'duplicate',receiptId:'receipt-old-123456'});
 assert.ok(p.logs.some(x=>x.sql.includes('SELECT receipt_id')));
 assert.ok(p.logs.every(x=>!x.sql.includes('FOR UPDATE')));
});
test('nonce replay aborts transaction and releases',async()=>{
 const p=pool({failReplay:true});
 await assert.rejects(postgresEvidenceAdapter(p).commitUnique(data),/replay_detected/);
 assert.ok(p.logs.some(x=>x.sql==='ROLLBACK'));
 assert.ok(p.logs.some(x=>x.sql==='RELEASE'));
});
test('changed payload on existing event aborts transaction',async()=>{
 const p=pool({duplicate:true,conflict:true});
 await assert.rejects(postgresEvidenceAdapter(p).commitUnique(data),/conflicting_duplicate/);
 assert.ok(p.logs.some(x=>x.sql==='ROLLBACK'));
});
test('invalid input never checks out a connection',async()=>{
 const p=pool();
 await assert.rejects(postgresEvidenceAdapter(p).commitUnique({...data,envelopeDigest:'x'}),/invalid_envelope_digest/);
 assert.equal(p.logs.length,0);
});

test('failed rollback discards the pooled session and preserves the original failure',async()=>{
 const original=Object.assign(Error('insert failed'),{code:'08006'});
 const commands=[], releases=[];
 const client={async query(sql){
  commands.push(sql);
  if(sql==='BEGIN ISOLATION LEVEL READ COMMITTED')return {rowCount:0,rows:[]};
  if(sql==='ROLLBACK')throw Error('rollback connection lost');
  throw original;
 },release(destroy){releases.push(destroy);}};
 await assert.rejects(postgresEvidenceAdapter({connect:async()=>client}).commitUnique(data),error=>error===original);
 assert.equal(commands.at(-1),'ROLLBACK');
 assert.deepEqual(releases,[true]);
});
test('failed BEGIN discards the session without returning a receipt',async()=>{
 const original=Error('begin connection lost'), commands=[], releases=[];
 const client={async query(sql){commands.push(sql);throw original;},release(destroy){releases.push(destroy);}};
 await assert.rejects(postgresEvidenceAdapter({connect:async()=>client}).commitUnique(data),error=>error===original);
 assert.deepEqual(commands,['BEGIN ISOLATION LEVEL READ COMMITTED']);
 assert.deepEqual(releases,[true]);
});
test('successful rollback returns a reset client and preserves the original failure',async()=>{
 const original=Error('insert failed'), commands=[], releases=[];
 const client={async query(sql){
  commands.push(sql);
  if(sql==='BEGIN ISOLATION LEVEL READ COMMITTED'||sql==='ROLLBACK')return {rowCount:0,rows:[]};
  throw original;
 },release(destroy){releases.push(destroy);}};
 await assert.rejects(postgresEvidenceAdapter({connect:async()=>client}).commitUnique(data),error=>error===original);
 assert.equal(commands.at(-1),'ROLLBACK');
 assert.deepEqual(releases,[false]);
});

for (const [label,prior] of [
 ['different source',{priorSource:'other-source-001'}],
 ['rebound source organization',{priorSourceOrg:'other-core-org-001'}],
 ['different target organization',{priorOrg:'other-probo-org-001'}]
]) {
 test('identical payload from '+label+' cannot recover the existing receipt',async()=>{
  const p=pool({duplicate:true,...prior});
  await assert.rejects(postgresEvidenceAdapter(p).commitUnique(data),/conflicting_duplicate/);
  assert.ok(p.logs.some(x=>x.sql==='ROLLBACK'));
  assert.ok(!p.logs.some(x=>x.sql==='COMMIT'));
 });
}

test('bridge DSN conventional TLS modes cannot replace certificate verification',async()=>{
 const {bridgeDatabasePoolOptions}=await import('./bridge-db-config.mjs');
 const base='postgresql://fixture:fixture%40password@db.example.invalid/bridge';
 for(const suffix of ['', '?sslmode=require', '?sslmode=verify-full']){
  const options=bridgeDatabasePoolOptions(base+suffix);
  assert.equal(options.connectionString,base);
  assert.deepEqual(options.ssl,{rejectUnauthorized:true});
  assert.equal(options.statement_timeout,10000);
  assert.equal(options.max,3);
 }
});
test('bridge DSN rejects TLS downgrade and configuration override parameters',async()=>{
 const {bridgeDatabasePoolOptions}=await import('./bridge-db-config.mjs');
 const base='postgresql://fixture:fixture@db.example.invalid/bridge';
 for(const query of ['sslmode=disable','sslmode=no-verify','sslmode=prefer','ssl=false','sslrootcert=/tmp/test','sslmode=verify-full&sslmode=disable','sslmode=verify-full&uselibpqcompat=true','statement_timeout=0','host=other.example.invalid','options=-c%20statement_timeout%3D0']){
  assert.throws(()=>bridgeDatabasePoolOptions(base+'?'+query),/unapproved_database_url_options/);
 }
});
test('bridge DSN errors never include credential-bearing input',async()=>{
 const {bridgeDatabasePoolOptions}=await import('./bridge-db-config.mjs');
 for(const input of ['not-a-url-secret','https://fixture:secret@example.invalid/db','postgresql://fixture:secret@localhost/db','postgresql://fixture:secret@example.invalid/','postgresql://fixture:secret@example.invalid/db#secret']){
  assert.throws(()=>bridgeDatabasePoolOptions(input),{message:'invalid_database_url'});
 }
});
