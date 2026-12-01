import { createHmac, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';
import { CctasError } from './store.mjs';

const prefix = '/v1/switchboard/';
export const isCctasPath = path => path.startsWith(prefix);
const headers = {'cache-control':'no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer'};
const reply = (status, body) => Response.json(body,{status,headers});
const fail = (status,error) => reply(status,{ok:false,error});
const uuid = z.uuid();
const short = max => z.string().trim().min(1).max(max);
const revision = z.number().int().min(1).max(10000);
const claimFields = {message_id:uuid,delivery_fence:uuid,ticket_fence:uuid};
const ticket = z.strictObject({ticket_id:uuid});
const routes = new Map([
  ['dial',{role:'intake',schema:z.strictObject({
    source_ref:z.strictObject({type:z.literal('ticket'),id:z.string().regex(/^GTS-[0-9]{1,10}$/),revision}),
    target:z.strictObject({capability:z.literal('support.triage')}),
    action:z.literal('handoff'), synthetic:z.literal(true),
    priority:z.enum(['P0','P1','P2','P3']), brief:short(1000), acceptance:short(500),
    artifact_refs:z.tuple([short(120)]),
  })}],
  ['status',{role:'operator',schema:ticket}],
  ['review',{role:'operator',schema:z.strictObject({ticket_id:uuid,event_id:uuid,revision,decision:z.enum(['accept','escalate']),notes:short(500)})}],
  ['worker/claim',{role:'worker',schema:z.strictObject({})}],
  ['worker/heartbeat',{role:'worker',schema:z.strictObject(claimFields)}],
  ['worker/result',{role:'worker',schema:z.strictObject({...claimFields,event_id:uuid,revision,recommendation:short(1500),evidence_ref:short(120)})}],
  ['guardian/readback',{role:'guardian',schema:ticket}],
  ['guardian/ack',{role:'guardian',schema:z.strictObject({ticket_id:uuid,event_id:uuid,revision,receipt_id:uuid})}],
  ['guardian/reconcile',{role:'guardian',schema:z.strictObject({})}],
]);

export const cctasHeaders = ['idempotency-key','x-rosie-timestamp','x-rosie-nonce','x-rosie-signature'];

export function signCctasRequest(key,{origin,path,timestamp,nonce,idempotencyKey='',raw}) {
  return createHmac('sha256', key).update(['POST',origin,path,timestamp,nonce,idempotencyKey].join('\n')+'\n').update(raw).digest('hex');
}

async function readJson(request) {
  const reader = request.body?.getReader();
  if (!reader) throw new CctasError(400,'body_required');
  const chunks = [];
  let size = 0;
  try {
    for (;;) {
      const {done,value} = await reader.read();
      if (done) break;
      size += value.length;
      if (size > 8192) { await reader.cancel(); throw new CctasError(413,'payload_too_large'); }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  return Buffer.concat(chunks);
}

export function createCctasHandler({origin,store,resolveOperator,worker,keys,clock=Date.now}) {
  const tenant = 'rosie-core-internal';
  return async request => {
    const url = new URL(request.url);
    const name = url.pathname.slice(prefix.length);
    const route = routes.get(name);
    if (!route || url.search) return fail(404,'switchboard_route_not_found');
    if (request.method !== 'POST') return fail(405,'post_required');
    if (url.origin !== origin) return fail(403,'native_origin_required');
    if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') return fail(415,'json_required');
    try {
      const raw = await readJson(request);
      const idempotencyKey = request.headers.get('idempotency-key') ?? '';
      const signature = request.headers.get('x-rosie-signature');
      let actor;
      if (route.role === 'operator' || (route.role === 'intake' && !signature)) {
        if (request.headers.get('origin') !== origin || request.headers.get('sec-fetch-site') === 'cross-site') {
          return fail(403,'native_origin_required');
        }
        const operator = await resolveOperator(request);
        if (!operator) return fail(401,'native_core_session_required');
        if (!operator.subject || operator.organization !== tenant || operator.environment !== 'staging' ||
            operator.active !== true || operator.mfaReady !== true || operator.grant !== 'administrator') {
          return fail(403,'core_administrator_required');
        }
        actor = 'native:' + operator.subject;
      } else {
        const key = keys[route.role];
        const timestamp = request.headers.get('x-rosie-timestamp') ?? '';
        const nonce = request.headers.get('x-rosie-nonce') ?? '';
        if (!key || !/^\d{10}$/.test(timestamp) || !uuid.safeParse(nonce).success ||
            Math.abs(clock()/1000-Number(timestamp)) > 60 || !/^sha256=[0-9a-f]{64}$/.test(signature ?? '')) {
          return fail(401,'invalid_service_signature');
        }
        const expected = signCctasRequest(key,{origin,path:url.pathname,timestamp,nonce,idempotencyKey,raw});
        if (!timingSafeEqual(Buffer.from(signature.slice(7),'hex'),Buffer.from(expected,'hex'))) {
          return fail(401,'invalid_service_signature');
        }
        actor = route.role === 'worker' ? 'worker:'+worker : 'service:'+route.role;
        if (!await store.recordNonce(actor,nonce,new Date((Number(timestamp)+61)*1000))) return fail(409,'signature_replayed');
      }

      let data;
      try { data = JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw)); }
      catch { return fail(400,'invalid_json'); }
      const checked = route.schema.safeParse(data);
      if (!checked.success) return fail(422,'invalid_switchboard_request');
      const input = checked.data;
      const context = {tenant,actor,worker};
      switch (name) {
        case 'dial': {
          const {id,revision} = input.source_ref;
          if (idempotencyKey !== `${id}-r${revision}-triage` || input.artifact_refs[0] !== `ticket-evidence/${id}@${revision}`) {
            return fail(422,'invalid_ticket_scope');
          }
          return reply(202,{ok:true,...await store.dial(context,input,idempotencyKey)});
        }
        case 'status':
        case 'guardian/readback':
          return reply(200,{ok:true,...await store.status(context,input.ticket_id)});
        case 'review':
          return reply(200,{ok:true,...await store.review(context,input)});
        case 'guardian/ack':
          return reply(200,{ok:true,...await store.acknowledgeArchive(context,input)});
        case 'worker/claim':
          return reply(200,{ok:true,task:await store.claim(context)});
        case 'worker/heartbeat':
          return reply(200,{ok:true,...await store.renew(context,input)});
        case 'worker/result':
          return reply(200,{ok:true,...await store.result(context,input)});
        case 'guardian/reconcile':
          await store.reconcile(context);
          return reply(200,{ok:true});
      }
    } catch (error) {
      if (error instanceof CctasError) return fail(error.status,error.message);
      return fail(503,'switchboard_store_unavailable');
    }
  };
}
