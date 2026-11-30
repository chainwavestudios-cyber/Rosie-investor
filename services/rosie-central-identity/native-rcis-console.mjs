import { createHmac, randomBytes } from 'node:crypto';

// Console from rosie-core-platform PR #81 (a2686857fc0fce8ddd25b174ed198167d9ad6555).
// The staging gateway remains the authority for the contract, inbox, and receipts.
const NATIVE_RCIS_APP = 'rosie-core-native-staging';
const NATIVE_RCIS_ORG = 'rosie-core-internal';
const nativeRcisSubject = /^native:[A-Za-z0-9_-]{8,120}$/;

const gateway = 'https://rosie-core-agent-gateway-staging.onrender.com';
const agentId = /^A[0-9]{2,4}$/;
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const routes = { roles: '/v1/core/roles', note: '/v1/core/mention', status: '/v1/core/mention/status' };
const headers = { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer' };
const fail = (status, error) => Response.json({ ok: false, error, worker_started: false }, { status, headers });

async function boundedJson(stream, limit) {
  const chunks = [];
  let length = 0;
  for await (const chunk of stream ?? []) {
    length += chunk.length;
    if (length > limit) throw new Error('body_limit_exceeded');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

/** Mount on the authenticated native Core origin. resolveOperator must use Core's live session and grant. */
export function createNativeRcisConsole({ consoleOrigin, resolveOperator, key, transport = fetch }) {
  const configuredOrigin = new URL(consoleOrigin);
  if (configuredOrigin.protocol !== 'https:' || consoleOrigin !== configuredOrigin.origin ||
      typeof resolveOperator !== 'function' || typeof key !== 'string' || key.length < 40) {
    throw new Error('invalid_native_rcis_configuration');
  }

  return async function nativeRcisConsole(request) {
    const method = request.method;
    if (method !== 'GET' && method !== 'POST') return fail(405, 'method_not_allowed');
    if (new URL(request.url).origin !== consoleOrigin ||
        (method === 'POST' && request.headers.get('origin') !== consoleOrigin)) return fail(403, 'origin_denied');

    let operator;
    try { operator = await resolveOperator(request); }
    catch { return fail(503, 'native_core_authority_unavailable'); }
    if (!operator) return fail(401, 'native_core_session_required');
    const actor = typeof operator.subject === 'string' ? 'native:' + operator.subject : '';
    if (!nativeRcisSubject.test(actor) || operator.environment !== 'staging' ||
        operator.organization !== NATIVE_RCIS_ORG || operator.active !== true ||
        !['administrator', 'tester'].includes(operator.grant)) return fail(403, 'native_rcis_grant_required');
    if (method === 'GET') return renderConsole();
    if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type') ?? '')) {
      return fail(415, 'json_required');
    }

    let input;
    try { input = await boundedJson(request.body, 3000); }
    catch { return fail(400, 'invalid_rcis_request'); }
    if (!input || typeof input !== 'object' || Array.isArray(input) ||
        typeof input.action !== 'string' || !Object.hasOwn(routes, input.action)) {
      return fail(400, 'invalid_rcis_request');
    }
    const { action, event_id: eventId, recipient_agent_id: recipient, message } = input;
    const expectedKeys = action === 'roles' ? 1 : action === 'status' ? 2 : 4;
    if (Object.keys(input).length !== expectedKeys ||
        (action !== 'roles' && (typeof eventId !== 'string' || !uuid.test(eventId))) ||
        (action === 'note' && (typeof recipient !== 'string' || !agentId.test(recipient) ||
          typeof message !== 'string' || !message.trim() || /^[{\[]/.test(message.trimStart()) ||
          Buffer.byteLength(message) > 1200))) return fail(400, 'invalid_rcis_request');

    const path = routes[action];
    const payload = { app_id: NATIVE_RCIS_APP, org_id: NATIVE_RCIS_ORG, environment: 'staging', actor_id: actor };
    if (action !== 'roles') payload.event_id = eventId;
    if (action === 'note') Object.assign(payload, { recipient_agent_id: recipient, message });
    const body = JSON.stringify(payload);
    const stamp = String(Math.floor(Date.now() / 1000));
    const signature = createHmac('sha256', key).update(['POST', path, stamp, body].join('\n')).digest('hex');
    try {
      const upstream = await transport(gateway + path, {
        method: 'POST', redirect: 'error', signal: AbortSignal.timeout(12000), body,
        headers: { 'content-type': 'application/json', 'x-rosie-timestamp': stamp, 'x-rosie-signature': 'sha256=' + signature },
      });
      const result = await boundedJson(upstream.body, 350000);
      if (!upstream.ok) {
        if (upstream.status === 404 && result?.error === 'mention_not_found') return fail(404, 'mention_not_found');
        if (upstream.status === 404 || upstream.status === 409) return fail(upstream.status, 'mention_rejected');
        return fail(503, 'native_rcis_gateway_unavailable');
      }
      if (result?.ok !== true || result.worker_started !== false) return fail(502, 'invalid_rcis_readback');
      if (action === 'roles') {
        if (result.contract !== 'rosie.core.role_directory.staging.v1' || result.org_id !== NATIVE_RCIS_ORG ||
            !Array.isArray(result.agents) || result.agents.length > 1000 ||
            !result.agents.every(row => row && typeof row.agent_id === 'string' && agentId.test(row.agent_id) &&
              typeof row.display_name === 'string' && typeof row.note_recipient_enrolled === 'boolean' &&
              (row.note_transport_configured === undefined || typeof row.note_transport_configured === 'boolean'))) {
          return fail(502, 'invalid_rcis_readback');
        }
        const agents = result.agents.filter(row => row.note_recipient_enrolled)
          .map(({ agent_id, display_name, note_transport_configured }) => ({ agent_id, display_name, note_transport_configured }));
        return Response.json({ ok: true, agents, worker_started: false }, { headers });
      }
      if (result.contract !== 'rosie.core.mention.staging.v1' || result.event_id !== eventId ||
          !uuid.test(result.delivery_ack ?? '') || result.durable_commit !== true ||
          !agentId.test(result.recipient_agent_id ?? '') ||
          (action === 'note' && (result.recipient_agent_id !== recipient || result.state !== 'persisted')) ||
          !['persisted', 'acknowledged'].includes(result.state) ||
          (result.state === 'acknowledged' && !Number.isFinite(Date.parse(result.recipient_ack_at ?? '')))) {
        return fail(502, 'invalid_rcis_readback');
      }
      const { event_id, delivery_ack, recipient_agent_id, state, recipient_ack_at } = result;
      return Response.json({ ok: true, event_id, delivery_ack, recipient_agent_id, state,
        recipient_ack_at: state === 'acknowledged' ? recipient_ack_at : null, worker_started: false },
      { status: upstream.status, headers });
    } catch {
      return fail(503, 'native_rcis_gateway_unavailable');
    }
  };
}

function renderConsole() {
  const nonce = randomBytes(18).toString('base64');
  return new Response(`<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Rosie Core | Agent messages</title>
<style nonce="${nonce}">body{max-width:34rem;margin:3rem auto;padding:0 1rem;font:1rem system-ui;color:#172535}label,textarea,select{display:block;margin:.75rem 0}textarea,select{width:100%;box-sizing:border-box;padding:.65rem;font:inherit}button{font:inherit;padding:.5rem .75rem;margin:0 .5rem .5rem 0}output{display:block;margin-top:1rem;overflow-wrap:anywhere}</style>
<main><h1>Agent messages</h1>
<button id="load" type="button">Load agents</button>
<form id="compose"><label for="agent">Mention an agent</label><select id="agent" required></select>
<label for="message">Message</label><textarea id="message" required rows="4" maxlength="1200"></textarea>
<button id="send" disabled>Send nudge</button><button id="check" type="button" disabled>Check acknowledgment</button>
<button id="reset" type="button" hidden>Start another note</button></form><output id="notice" role="status"></output></main>
<script nonce="${nonce}">(${consoleScript.toString()})();</script></html>`, {
    headers: { ...headers, 'content-type': 'text/html; charset=utf-8',
      'content-security-policy': `default-src 'none'; style-src 'nonce-${nonce}'; script-src 'nonce-${nonce}'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'` },
  });
}

function consoleScript() {
  const byId = id => document.getElementById(id);
  const load = byId('load'), send = byId('send'), check = byId('check'), reset = byId('reset');
  const agent = byId('agent'), message = byId('message'), notice = byId('notice');
  let busy = false, pending, receipt;
  function update() {
    load.disabled = busy || Boolean(pending || receipt);
    agent.disabled = message.disabled = busy || Boolean(pending || receipt);
    send.disabled = busy || !agent.value || Boolean(receipt);
    send.textContent = pending ? 'Retry this nudge' :
      agent.selectedOptions[0]?.dataset.receiverPending === 'true' ? 'Queue nudge' : 'Send nudge';
    check.disabled = busy || !pending && !receipt;
    reset.hidden = !receipt;
  }
  async function request(body, onSuccess) {
    if (busy) return;
    busy = true;
    update();
    try {
      const response = await fetch(location.pathname, { method: 'POST', credentials: 'same-origin',
        headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
      const data = await response.json();
      if (!response.ok || data.ok !== true) throw new Error(data.error || 'request_failed');
      onSuccess(data);
    } catch (error) {
      notice.textContent = error.message.replaceAll('_', ' ');
    } finally {
      busy = false;
      update();
    }
  }
  function showReceipt(data) {
    receipt = data;
    pending = undefined;
    notice.textContent = data.state === 'acknowledged'
      ? '@' + data.recipient_agent_id + ' acknowledged at ' + new Date(data.recipient_ack_at).toLocaleString() + '.'
      : 'Stored for @' + data.recipient_agent_id + '. Recipient acknowledgment is pending.';
    notice.textContent += ' Receipt: ' + data.event_id;
  }
  load.onclick = () => request({ action: 'roles' }, data => {
    agent.replaceChildren(...data.agents.map(row => {
      const receiverPending = row.note_transport_configured === false;
      const option = new Option('@' + row.agent_id + ' · ' + row.display_name +
        (receiverPending ? ' · receiver setup pending' : ''), row.agent_id);
      option.dataset.receiverPending = String(receiverPending);
      return option;
    }));
    notice.textContent = agent.value ? '' : 'No agents are enrolled for messaging.';
  });
  agent.onchange = update;
  byId('compose').onsubmit = event => {
    event.preventDefault();
    if (busy || receipt || !agent.value) return;
    if (!pending && (!message.value.trim() || /^[{\[]/.test(message.value.trimStart()) || new TextEncoder().encode(message.value).length > 1200)) {
      notice.textContent = 'Enter a plain-text message of up to 1,200 bytes.';
      return;
    }
    pending ??= { action: 'note', event_id: crypto.randomUUID(), recipient_agent_id: agent.value, message: message.value };
    request(pending, showReceipt);
  };
  check.onclick = () => request({ action: 'status', event_id: (receipt ?? pending).event_id }, showReceipt);
  reset.onclick = () => { receipt = undefined; message.value = ''; notice.textContent = ''; update(); };
}
