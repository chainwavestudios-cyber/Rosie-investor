import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';
import test from 'node:test';
import pg from 'pg';
import { createNativeOperatorHandler } from '../native-operator-service.mjs';
import { createCctasHandler, signCctasRequest } from '../cctas/http.mjs';
import { createCctasStore } from '../cctas/store.mjs';

const origin = 'https://core.rosieai.tech';
const keys = {intake:'fixture-intake'.repeat(4),worker:'fixture-worker'.repeat(4),guardian:'fixture-guardian'.repeat(4)};
const fixtureUrl = process.env.NATIVE_IDENTITY_FIXTURE_URL;
const embeddedPath = process.env.CCTAS_TEST_POSTGRES_MODULE;

async function fixtureDatabase(t) {
  const schema = await readFile(new URL('../cctas/schema.sql',import.meta.url),'utf8');
  if (embeddedPath) {
    const { PGlite } = await import(pathToFileURL(embeddedPath).href);
    const db = new PGlite();
    t.after(() => db.close());
    await db.exec('CREATE ROLE rosie_cctas_runtime NOLOGIN;');
    await db.exec(schema);
    await db.exec('SET ROLE rosie_cctas_runtime;');
    const query = async (sql,params) => {
      const result = await db.query(sql,params);
      return {...result,rowCount:result.affectedRows ?? result.rows.length};
    };
    return {query,connect:async()=>({query,release(){}})};
  }
  assert.equal(new URL(fixtureUrl).pathname,'/native_identity_test','Use the isolated CI database.');
  const owner = new pg.Pool({connectionString:fixtureUrl});
  t.after(async()=>{ await owner.query('DROP SCHEMA IF EXISTS rosie_cctas CASCADE'); await owner.end(); });
  await owner.query(`DO $$ BEGIN CREATE ROLE rosie_cctas_runtime NOLOGIN;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;`);
  await owner.query(schema);
  const runtime = new pg.Pool({connectionString:fixtureUrl,options:'-c role=rosie_cctas_runtime'});
  t.after(() => runtime.end());
  return runtime;
}

test('native Core ticket is routed once, recovered under a new lease, independently verified and archived by Guardian',
  {skip:!fixtureUrl && !embeddedPath}, async t => {
    const pool = await fixtureDatabase(t);
    const resolveOperator = async request => {
      const subject = request.headers.get('cookie')?.split('=')[1];
      return subject && {subject,organization:subject==='foreign'?'foreign':'rosie-core-internal',
        active:subject!=='revoked',mfaReady:subject!=='no-mfa',environment:'staging',grant:'administrator'};
    };
    const switchboard = createCctasHandler({origin,store:createCctasStore(pool),resolveOperator,worker:'A02',keys});
    const server = createServer(createNativeOperatorHandler({origin,switchboard}));
    server.listen(0,'127.0.0.1');
    await once(server,'listening');
    t.after(() => new Promise(resolve => server.close(resolve)));
    const base = 'http://127.0.0.1:' + server.address().port;

    function request(route,input,{role,credential=role,subject,key='',requestOrigin=origin,nonce=randomUUID()}={}) {
      const path = '/v1/switchboard/' + route;
      const raw = JSON.stringify(input);
      const headers = {'content-type':'application/json','idempotency-key':key,origin:requestOrigin};
      if (subject) headers.cookie = 'test_session='+subject;
      if (role) {
        const timestamp = String(Math.floor(Date.now()/1000));
        headers['x-rosie-timestamp'] = timestamp;
        headers['x-rosie-nonce'] = nonce;
        headers['x-rosie-signature'] = 'sha256='+signCctasRequest(keys[credential],{origin,path,timestamp,nonce,idempotencyKey:key,raw});
      }
      return fetch(base+path,{method:'POST',headers,body:raw}).then(async response=>({status:response.status,body:await response.json()}));
    }
    const dial = {
      source_ref:{type:'ticket',id:'GTS-101',revision:3},target:{capability:'support.triage'},action:'handoff',
      synthetic:true,priority:'P1',brief:'Review the synthetic Tester IQ evidence handoff.',
      acceptance:'Return a recommendation with the original evidence reference.',artifact_refs:['ticket-evidence/GTS-101@3'],
    };
    const key = 'GTS-101-r3-triage';
    for (const subject of ['foreign','revoked','no-mfa']) assert.equal((await request('dial',dial,{subject,key})).status,403);
    assert.equal((await request('dial',dial,{subject:'issuer',key,requestOrigin:'https://foreign.test'})).status,403);

    const first = await request('dial',dial,{subject:'issuer',key});
    assert.equal(first.status,202,JSON.stringify(first.body));
    const {ticket_id,message_id,correlation_id} = first.body;
    assert.equal((await request('dial',dial,{role:'intake',key})).body.message_id,message_id);
    assert.equal((await request('dial',{...dial,brief:'Different scope'},{subject:'issuer',key})).status,409);
    assert.equal((await request('worker/claim',{},{role:'worker',credential:'guardian'})).status,401);

    const nonce = randomUUID();
    const lease = (await request('worker/claim',{},{role:'worker',nonce})).body.task;
    assert.equal(lease.message_id,message_id);
    assert.equal((await request('worker/claim',{},{role:'worker',nonce})).body.error,'signature_replayed');
    assert.equal((await request('worker/claim',{},{role:'worker'})).body.task,null);
    const result = {
      message_id,delivery_fence:lease.delivery_fence,ticket_fence:lease.ticket_fence,revision:3,
      event_id:randomUUID(),recommendation:'Have Tester IQ verify the fixture receipt.',evidence_ref:dial.artifact_refs[0],
    };
    await pool.query("UPDATE rosie_cctas.delivery SET delivery_until=now()-interval '1 second' WHERE id=$1",[message_id]);
    assert.equal((await request('worker/result',result,{role:'worker'})).body.error,'lease_stale');
    assert.equal((await request('guardian/reconcile',{},{role:'guardian'})).status,200);
    const recovered = (await request('worker/claim',{},{role:'worker'})).body.task;
    assert.equal(recovered.message_id,message_id);
    assert.notEqual(recovered.delivery_fence,lease.delivery_fence);
    assert.notEqual(recovered.ticket_fence,lease.ticket_fence);
    assert.equal((await request('worker/result',{...result,delivery_fence:recovered.delivery_fence},{role:'worker'})).status,409);
    Object.assign(result,{delivery_fence:recovered.delivery_fence,ticket_fence:recovered.ticket_fence});
    assert.equal((await request('worker/result',{...result,revision:4},{role:'worker'})).status,409);
    assert.equal((await request('worker/result',result,{role:'worker'})).body.state,'review');
    assert.equal((await request('worker/result',result,{role:'worker'})).body.replayed,true);

    const archive = {ticket_id,event_id:result.event_id,revision:3,receipt_id:randomUUID()};
    const review = {ticket_id,event_id:result.event_id,revision:3,decision:'accept',notes:'Matched the acceptance condition.'};
    assert.equal((await request('guardian/ack',archive,{role:'guardian'})).status,409);
    assert.equal((await request('review',review,{subject:'issuer'})).status,403);
    assert.equal((await request('review',review,{subject:'reviewer'})).body.state,'verified');
    assert.equal((await request('guardian/ack',archive,{role:'guardian'})).body.state,'closed');
    assert.equal((await request('guardian/ack',archive,{role:'guardian'})).body.state,'closed');
    const {body:readback} = await request('guardian/readback',{ticket_id},{role:'guardian'});
    assert.equal(readback.correlation_id,correlation_id);
    assert.equal(readback.guardian_receipt,archive.receipt_id);
    assert.deepEqual(readback.events.map(event=>event.kind),
      ['queued','claimed','lease_expired','claimed','result_committed','review_accept','guardian_archived']);
    assert.deepEqual((await request('dial',dial,{subject:'issuer',key})).body,first.body);
    const changedRevision = {...dial,source_ref:{...dial.source_ref,revision:4},artifact_refs:['ticket-evidence/GTS-101@4']};
    assert.equal((await request('dial',changedRevision,{subject:'issuer',key:'GTS-101-r4-triage'})).status,409);

    const exhausted = {...dial,source_ref:{type:'ticket',id:'GTS-102',revision:1},artifact_refs:['ticket-evidence/GTS-102@1']};
    const stopped = (await request('dial',exhausted,{subject:'issuer',key:'GTS-102-r1-triage'})).body;
    for (let attempt=0;attempt<3;attempt++) {
      const claimed = (await request('worker/claim',{},{role:'worker'})).body.task;
      assert.equal(claimed.message_id,stopped.message_id);
      await pool.query("UPDATE rosie_cctas.delivery SET delivery_until=now()-interval '1 second' WHERE id=$1",[stopped.message_id]);
    }
    assert.equal((await request('worker/claim',{},{role:'worker'})).body.task,null);
    const {body:deadLetter} = await request('guardian/readback',{ticket_id:stopped.ticket_id},{role:'guardian'});
    assert.equal(deadLetter.state,'escalated');
    assert.equal(deadLetter.delivery,'dead_letter');
    assert.equal(deadLetter.events.at(-1).kind,'delivery_exhausted');
  });
