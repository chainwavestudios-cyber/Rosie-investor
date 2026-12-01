import { createHash, randomUUID } from 'node:crypto';

export class CctasError extends Error {
  constructor(status, code) { super(code); this.status = status; }
}
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const conflict = code => new CctasError(409, code);

function receipt(row) {
  return { ticket_id: row.ticket_id, message_id: row.message_id, thread_id: row.ticket_id,
    correlation_id: row.correlation_id, state: row.state, delivery: row.phase };
}

async function event(db, ticketId, kind, actor, detail = {}) {
  const id = randomUUID();
  await db.query(`INSERT INTO rosie_cctas.ticket_event (event_id,ticket_id,kind,actor,detail)
    VALUES ($1,$2,$3,$4,$5)`, [id, ticketId, kind, actor, JSON.stringify(detail)]);
  return id;
}

const joined = `SELECT t.id AS ticket_id,t.correlation_id,t.state,t.issued_by,t.revision,t.priority,t.brief,t.guardian_receipt,
  t.acceptance,t.evidence_ref,d.id AS message_id,d.recipient,d.idempotency_key,d.request_hash,d.phase,d.attempts,
  d.delivery_fence,t.ticket_fence,d.result_id,d.result_hash,d.result,
  d.delivery_until > clock_timestamp() AND t.ticket_until > clock_timestamp() AS lease_current
  FROM rosie_cctas.work_ticket t JOIN rosie_cctas.delivery d ON d.ticket_id=t.id`;

export function createCctasStore(pool) {
  async function transaction(run) {
    const db = await pool.connect();
    try {
      await db.query('BEGIN');
      const result = await run(db);
      await db.query('COMMIT');
      return result;
    } catch (error) {
      await db.query('ROLLBACK');
      throw error;
    } finally {
      db.release();
    }
  }

  async function recover(db, tenant) {
    const expired = await db.query(joined + ` WHERE t.tenant=$1 AND d.phase='claimed'
      AND (d.delivery_until<=now() OR t.ticket_until<=now()) FOR UPDATE OF t,d SKIP LOCKED`, [tenant]);
    for (const row of expired.rows) {
      const dead = row.attempts >= 3;
      await db.query(`UPDATE rosie_cctas.delivery SET phase=$2,delivery_fence=NULL,delivery_until=NULL WHERE id=$1`,
        [row.message_id, dead ? 'dead_letter' : 'queued']);
      await db.query(`UPDATE rosie_cctas.work_ticket SET state=$2,ticket_fence=NULL,ticket_until=NULL WHERE id=$1`,
        [row.ticket_id, dead ? 'escalated' : 'open']);
      await event(db,row.ticket_id,dead ? 'delivery_exhausted' : 'lease_expired','switchboard',{attempts:row.attempts});
    }
  }

  async function leased(db, context, input) {
    const filter = ' WHERE t.tenant=$1 AND d.id=$2 AND d.recipient=$3';
    const values = [context.tenant,input.message_id,context.worker];
    const locked = await db.query('SELECT d.id FROM rosie_cctas.work_ticket t JOIN rosie_cctas.delivery d ON d.ticket_id=t.id' +
      filter + ' FOR UPDATE OF t,d',values);
    if (locked.rows.length !== 1) throw new CctasError(404,'delivery_not_found');
    return (await db.query(joined+filter,values)).rows[0];
  }

  function verifyFences(row, input) {
    if (row.phase !== 'claimed' || row.state !== 'open' || !row.lease_current || row.delivery_fence !== input.delivery_fence ||
        row.ticket_fence !== input.ticket_fence) throw conflict('lease_stale');
  }

  return {
    async recordNonce(principal, nonce, expiresAt) {
      return transaction(async db => {
        await db.query('DELETE FROM rosie_cctas.service_nonce WHERE expires_at <= now()');
        const { rowCount } = await db.query(`INSERT INTO rosie_cctas.service_nonce VALUES ($1,$2,$3)
          ON CONFLICT DO NOTHING`, [principal,nonce,expiresAt]);
        return rowCount === 1;
      });
    },
    dial(context, input, key) {
      const hash = digest(input);
      return transaction(async db => {
        const candidate = randomUUID();
        const { rowCount } = await db.query(`INSERT INTO rosie_cctas.work_ticket
          (id,tenant,source_id,revision,correlation_id,issued_by,priority,brief,acceptance,evidence_ref)
          VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) ON CONFLICT (tenant,source_id) DO NOTHING`,
          [candidate,context.tenant,input.source_ref.id,input.source_ref.revision,randomUUID(),context.actor,
            input.priority,input.brief,input.acceptance,input.artifact_refs[0]]);
        if (rowCount) {
          const delivery = randomUUID();
          await db.query(`INSERT INTO rosie_cctas.delivery (id,ticket_id,recipient,idempotency_key,request_hash)
            VALUES ($1,$2,$3,$4,$5)`, [delivery,candidate,context.worker,key,hash]);
          await event(db,candidate,'queued',context.actor,{message_id:delivery,target:'support.triage'});
        }
        const { rows: [row] } = await db.query(joined + ' WHERE t.tenant=$1 AND t.source_id=$2',
          [context.tenant,input.source_ref.id]);
        if (row.idempotency_key !== key || row.request_hash !== hash) throw conflict('idempotency_conflict');
        return receipt({...row,state:'open',phase:'queued'});
      });
    },
    claim(context) {
      return transaction(async db => {
        await recover(db,context.tenant);
        const {rows:[row]} = await db.query(joined + ` WHERE t.tenant=$1 AND d.recipient=$2 AND t.state='open'
          AND d.phase='queued' ORDER BY t.priority,t.created_at LIMIT 1 FOR UPDATE OF t,d SKIP LOCKED`,
          [context.tenant,context.worker]);
        if (!row) return null;
        const deliveryFence = randomUUID();
        const ticketFence = randomUUID();
        await db.query(`UPDATE rosie_cctas.delivery SET phase='claimed',attempts=attempts+1,delivery_fence=$2,
          delivery_until=now()+interval '90 seconds' WHERE id=$1`, [row.message_id,deliveryFence]);
        await db.query(`UPDATE rosie_cctas.work_ticket SET ticket_fence=$2,ticket_until=now()+interval '90 seconds'
          WHERE id=$1`, [row.ticket_id,ticketFence]);
        await event(db,row.ticket_id,'claimed',context.worker,{message_id:row.message_id,attempt:row.attempts+1});
        return {...receipt({...row,phase:'claimed'}), revision:row.revision, brief:row.brief, acceptance:row.acceptance,
          evidence_ref:row.evidence_ref, delivery_fence:deliveryFence,ticket_fence:ticketFence};
      });
    },
    renew(context,input) {
      return transaction(async db => {
        const row = await leased(db,context,input);
        verifyFences(row,input);
        await db.query(`UPDATE rosie_cctas.delivery SET delivery_until=now()+interval '90 seconds' WHERE id=$1`,[row.message_id]);
        await db.query(`UPDATE rosie_cctas.work_ticket SET ticket_until=now()+interval '90 seconds' WHERE id=$1`,[row.ticket_id]);
        return {message_id:row.message_id,renewed:true};
      });
    },
    result(context,input) {
      const { recommendation, evidence_ref } = input;
      const hash = digest(input);
      return transaction(async db => {
        const row = await leased(db,context,input);
        if (row.phase === 'result') {
          if (row.result_id !== input.event_id || row.result_hash !== hash) throw conflict('result_conflict');
          return {...receipt(row),event_id:row.result_id,replayed:true};
        }
        verifyFences(row,input);
        if (input.revision !== row.revision || evidence_ref !== row.evidence_ref) throw conflict('result_scope_changed');
        await db.query(`UPDATE rosie_cctas.delivery SET phase='result',result_id=$2,result_hash=$3,result=$4,
          delivery_fence=NULL,delivery_until=NULL WHERE id=$1`,
          [row.message_id,input.event_id,hash,JSON.stringify({recommendation,evidence_ref})]);
        await db.query(`UPDATE rosie_cctas.work_ticket SET state='review',ticket_fence=NULL,ticket_until=NULL
          WHERE id=$1`,[row.ticket_id]);
        await event(db,row.ticket_id,'result_committed',context.worker,{event_id:input.event_id,message_id:row.message_id});
        return {...receipt({...row,phase:'result',state:'review'}),event_id:input.event_id,replayed:false};
      }).catch(error => { if(error.code==='23505') throw conflict('result_conflict'); throw error; });
    },
    review(context,input) {
      return transaction(async db => {
        const {rows:[row]} = await db.query(joined+' WHERE t.tenant=$1 AND t.id=$2 FOR UPDATE OF t,d',[context.tenant,input.ticket_id]);
        if (!row) throw new CctasError(404,'ticket_not_found');
        if (row.issued_by === context.actor) throw new CctasError(403,'independent_review_required');
        if (row.state !== 'review' || row.result_id !== input.event_id || row.revision !== input.revision) {
          throw conflict('review_scope_changed');
        }
        const state = input.decision === 'accept' ? 'verified' : 'escalated';
        await db.query('UPDATE rosie_cctas.work_ticket SET state=$2 WHERE id=$1',[row.ticket_id,state]);
        await event(db,row.ticket_id,'review_'+input.decision,context.actor,{event_id:input.event_id,notes:input.notes});
        return receipt({...row,state});
      });
    },
    acknowledgeArchive(context,input) {
      return transaction(async db => {
        const {rows:[row]} = await db.query(joined+' WHERE t.tenant=$1 AND t.id=$2 FOR UPDATE OF t,d',[context.tenant,input.ticket_id]);
        if (!row) throw new CctasError(404,'ticket_not_found');
        if (row.result_id !== input.event_id || row.revision !== input.revision) throw conflict('archive_scope_changed');
        if (row.state === 'closed' && row.guardian_receipt === input.receipt_id) return receipt(row);
        if (row.state !== 'verified') throw conflict('independent_review_required');
        await db.query("UPDATE rosie_cctas.work_ticket SET state='closed',guardian_receipt=$2 WHERE id=$1",[row.ticket_id,input.receipt_id]);
        await event(db,row.ticket_id,'guardian_archived',context.actor,{receipt_id:input.receipt_id,event_id:input.event_id});
        return receipt({...row,state:'closed'});
      }).catch(error => { if(error.code==='23505') throw conflict('archive_receipt_conflict'); throw error; });
    },
    reconcile(context) { return transaction(db => recover(db,context.tenant)); },
    async status(context,id) {
      const {rows:[row]} = await pool.query(joined+' WHERE t.tenant=$1 AND t.id=$2',[context.tenant,id]);
      if (!row) throw new CctasError(404,'ticket_not_found');
      const { rows: events } = await pool.query(`SELECT e.event_id,e.kind,e.actor,e.recorded_at,e.detail
        FROM rosie_cctas.ticket_event e JOIN rosie_cctas.work_ticket t ON e.ticket_id=t.id
        WHERE t.tenant=$1 AND t.id=$2 ORDER BY e.sequence`,[context.tenant,id]);
      return {...receipt(row),revision:row.revision,recipient:row.recipient,attempts:row.attempts,
        result_id:row.result_id,result:row.result,guardian_receipt:row.guardian_receipt,events};
    },
  };
}
