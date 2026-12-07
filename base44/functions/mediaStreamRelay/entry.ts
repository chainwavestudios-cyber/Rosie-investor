/**
 * mediaStreamRelay — Business-logic layer for the AI voice agent.
 *
 * Architecture (Option 2): The bridge owns real-time audio (Deepgram streaming
 * STT, TTS generation, playback queue, barge-in). This function owns business
 * logic: config/lead loading, LLM inference, transfer execution, transcript
 * persistence, disposition management.
 *
 * Protocol (bridge → relay, POST to this function):
 *   { event: "init", streamSid, callSid, leadId }
 *     → { greeting, ttsEngine, ttsVoiceModel, llmModel, leadId, leadFirstName, leadLastName }
 *   { event: "turn", streamSid, callSid, transcript, conversation, leadId }
 *     → { action: "speak"|"transfer"|"end_call", text, disposition }
 *   { event: "transfer", streamSid, callSid, conversation, leadId }
 *     → { ok, transferNumber }
 *   { event: "end_call", streamSid, callSid, disposition, leadId }
 *     → { ok }
 *   { event: "stop", streamSid, callSid, conversation, recordingBase64, leadId }
 *     → { ok }
 *
 * Auth: WS_BRIDGE_AUTH_TOKEN (fail-closed — rejects if missing in production)
 * Structured actions: replaces TRANSFER/ENDCALL text markers with schema-validated JSON
 * Disposition: separated from call termination (ending a call ≠ "not interested")
 * Persistence: idempotent transcript saves, no overwriting lead notes with conversation
 */
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { secrets } from 'base44:runtime';
import { FRONTER_SCRIPT_SYSTEM_PROMPT, prepareTransfer } from '../../shared/aiAgentHelpers.ts';
import { twilioFetch } from '../../shared/twilioHelpers.ts';

const BASE_URL = 'https://rosieai-investorpage.base44.app';

import { resolvePipeline } from '../../shared/aiAgentPipeline.ts';
import { renderLeadTemplate } from '../../shared/leadTemplate.ts';
import { enforceOutboundHandoff, OUTBOUND_QUEUE_NOTICE } from '../../shared/aiOutboundHandoff.ts';
import { nextSavedAlexOpening } from '../../shared/aiOutboundOpening.ts';
import { hasRecentFounderTransferContext, recentRosieDirectReferral, resolveRosieDirectReferral, ROSIE_FOUNDER_TRANSFER } from '../../shared/rosieFounderOverride.js';

// Dedicated corporate profile; never read or mutate debt-campaign leads for this line.
const ROSIE_PROFILE = 'rosie_corporate';
// Exact referral phrase + passcode; a name or role alone never transfers.
// Allow transcription punctuation, and the four digits as one token or separated.
// The corporate receptionist does not use campaign leads, qualifications, or the sales queue.
async function transferRosieDirectCall(body: any, referral: { number: string; announcement: string }): Promise<Response> {
  const callSid = String(body.callSid || '');
  if (!/^CA[a-f0-9]{32}$/i.test(callSid)) {
    return Response.json({ok:false,error:'invalid_corporate_call_sid'}, {status:400});
  }
  // Synthesize only the referral announcement in the dedicated Cartesia voice.
  // The bridge plays it on the existing caller stream before we move the call
  // to the phone transfer. Retain the previous Twilio voice if playback fails.
  const playback = await playToBridge(String(body.streamSid || ''), {
    clear: true,
    text: referral.announcement,
    ttsOverride: { engine: 'cartesia', voiceId: '7c6219d2-e8d2-462c-89d8-7ecba7c75d65' },
  });
  const cartesiaPlayed = !!playback?.ok && Number(playback.durationMs) > 0;
  if (cartesiaPlayed) {
    const audioMs = Math.min(20000, Math.max(1000, Number(playback.durationMs)));
    await new Promise(resolve => setTimeout(resolve, audioMs + 500));
  }
  const preface = cartesiaPlayed ? '' : '<Say voice="alice">' + referral.announcement + '</Say>';
  const twiml = '<Response>' + preface + '<Dial callerId="+18662908994" answerOnBridge="true" timeout="25"><Number>' + referral.number + '</Number></Dial></Response>';
  try {
    await twilioFetch('/Calls/' + encodeURIComponent(callSid) + '.json', {
      method: 'POST',
      body: new URLSearchParams({ Twiml: twiml }),
    });
    console.log('[Rosie corporate] Direct referral transfer accepted by Twilio', referral.number);
    return Response.json({ok:true,transferNumber:referral.number});
  } catch (e:any) {
    console.error('[Rosie corporate] Direct referral transfer failed:', e?.message);
    return Response.json({ok:false,error:'corporate_referral_transfer_failed'}, {status:502});
  }
}
const ROSIE_PROMPT = `INTRODUCTION: You are Rosie, the official AI receptionist for Rosie AI at rosieai.tech. Never claim to be human.
SPEAKING PROMPT: Warm, friendly, confident executive receptionist. Sound natural and attentive.
SPEAKING RULES: One question at a time. One or two short sentences. Listen before responding. No long menus.
HOW YOU TALK: React naturally with varied wording, never force filler or pretend to be a human.
GUARDRAILS: No confidential customer, investor, debt or insurance records. Do not ask for passwords, payment cards, Social Security numbers, or access codes. Never promise a live transfer, a booking, an email or a callback date without verified service success. Do not invent product features, partnerships or endorsements.
CONTEXT: Rosie AI builds AI tools for training and live assistance. BOB is a customer-conversation simulator; Settlement IQ serves debt-industry workflows; InsureIQ serves insurance agency workflows. Departments: Senior Management, Public Relations, Development, or Stephani Scheidt (Managing Partner). Corporate line +1 (866) 290-8994. The receptionist can accept a message or meeting request for staff follow-up.
OBJECTIVES: Introduce yourself with a time-appropriate greeting: It is a beautiful day here at Rosie AI headquarters. I'm Rosie, the AI receptionist. May I ask whom I'm speaking with? Gather full name if willing, the department or person's name, what they need, callback number, optional email, and if a meeting request, preferred time and reason. Ask if they consent to an emailed acknowledgement. Do not claim that any information is saved, emailed or booked merely by speaking. If information is declined, proceed politely. Wrap up with an accurate next step.
EXAMPLES: Caller asks for Stephani: Of course. Would you like to request a meeting, or leave a message for Stephani's team? Caller asks about BOB: BOB lets employees practice real customer conversations before handling calls. Caller asks for a transfer: I can take a message for that team and have someone follow up.
Use ordinary spoken words only, without formatting. No sales pressure. Stay in the corporate receptionist role.`;
const ROSIE_VOICE_ID = 'a33f7a4c-100f-41cf-a1fd-5822e8fc253f';
const ROSIE_MODEL_ID = 'claude-haiku-4-5-20251001';
async function corporateTurn(base44:any, body:any): Promise<Response> {
  const turns = Array.isArray(body.conversation) ? body.conversation : [];
  const history = turns.slice(-18).map((m:any) => (m.role === 'user' ? 'Caller' : 'Rosie') + ': ' + String(m.content||'').slice(0,500)).join('\n');
  const caller = String(body.transcript || '').slice(0,700);
  // Deterministic direct-transfer bypass: never ask the LLM whether it may transfer.
  const referral = resolveRosieDirectReferral(caller);
  if (referral) {
    return Response.json({action:'transfer',text:referral.announcement,disposition:'transferred'});
  }
  const hour = Number(new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'numeric',hourCycle:'h23'}).format(new Date()));
  const timeGreeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const firstTurn = !turns.some((m:any)=>m.role !== 'user' && String(m.content||'').trim());
  // The bridge already speaks Rosie's opening at init. Never replay the greeting on turn one.
  if (firstTurn && !caller.trim()) return Response.json({action:'speak',text:'Hello, are you still there?',disposition:''});
  let text = '';
  try {
    const apiKey = secrets.get('ANTHROPIC_API_KEY') || '';
    if (!apiKey) throw new Error('ANTHROPIC_API_KEY unavailable');
    const result = await fetch('https://api.anthropic.com/v1/messages',{
      method:'POST',
      headers:{'x-api-key':apiKey,'anthropic-version':'2023-06-01','content-type':'application/json'},
      body:JSON.stringify({model:ROSIE_MODEL_ID,max_tokens:180,system:ROSIE_PROMPT,messages:[{role:'user',content:'Conversation so far:\n'+history+'\nLatest caller utterance: '+caller+'\nRespond as Rosie. Keep it short, and ask one question maximum.'}]}),
      signal:AbortSignal.timeout(12000),
    });
    if (!result.ok) throw new Error('Anthropic returned '+result.status);
    const data:any = await result.json();
    text = data.content?.find((x:any)=>x.type==='text')?.text || '';
  } catch(e:any) {
    console.error('[Rosie media] Claude request failed:',e?.message);
    return Response.json({action:'speak',text:'I am sorry, I had trouble with that. Could you repeat just that part?',disposition:''});
  }
  text = capSpokenText(text.replace(/\[[^\]]+\]/g,'').trim()) || 'Could you tell me a little more about that?';
  return Response.json({action:'speak',text,disposition:''});
}
const VALID_ACTIONS = ['speak', 'transfer', 'end_call'];
const VALID_DISPOSITIONS = ['interested', 'not_interested', 'callback_requested', 'transferred', 'opt_out', 'no_response', 'technical_failure'];

// ── Bridge /play helper (authenticated with PLAY_AUTH_TOKEN) ──────────
async function playToBridge(streamSid: string, body: any): Promise<any> {
  const bridgeUrl = secrets.get('WS_BRIDGE_URL') || '';
  const playToken = secrets.get('PLAY_AUTH_TOKEN') || '';
  if (!bridgeUrl || !playToken || !streamSid) return null;
  try {
    const url = bridgeUrl.replace(/\/$/, '') + '/play';
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${playToken}`,
      },
      body: JSON.stringify({ streamSid, ...body }),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) { console.warn('[mediaStreamRelay] /play failed:', res.status); return null; }
    return await res.json();
  } catch (e) {
    console.warn('[mediaStreamRelay] /play error:', e?.message);
    return null;
  }
}

// Estimate playback duration: ~12 chars/sec, min 2s, plus 500ms buffer
function estimatePlaybackMs(text: string): number {
  return Math.max(2000, Math.ceil(text.length / 12) * 1000) + 500;
}

// A spoken turn has to leave room for the prospect to answer. The script is
// delivered a beat at a time — one or two short sentences, cut on a sentence
// boundary — instead of the whole script block coming out in one breath.
const MAX_SPOKEN_WORDS = 45;
const MAX_SPOKEN_SENTENCES = 2;
function capSpokenText(text: string): string {
  const clean = String(text || '').trim();
  if (!clean) return clean;
  // Hard turn-taking boundary: whenever the agent asks a question (especially
  // "Have I caught you at a bad time?"), stop at the question mark. Do not
  // append the next scripted line before the customer gets their turn.
  const questionAt = clean.indexOf('?');
  const oneBeat = questionAt >= 0 ? clean.slice(0, questionAt + 1) : clean;
  const sentences = (oneBeat.match(/[^.!?]+[.!?]*/g) || [oneBeat]).map((s: string) => s.trim()).filter(Boolean);
  const kept: string[] = [];
  let words = 0;
  for (const sentence of sentences) {
    const count = sentence.split(/\s+/).filter(Boolean).length;
    // The first sentence always lands, however long it is — never speak silence.
    if (kept.length && (kept.length >= MAX_SPOKEN_SENTENCES || words + count > MAX_SPOKEN_WORDS)) break;
    kept.push(sentence);
    words += count;
    if (words >= MAX_SPOKEN_WORDS || kept.length >= MAX_SPOKEN_SENTENCES) break;
  }
  return kept.join(' ').trim() || clean;
}

// The agent's opening line: the outbound greeting, or — for inbound calls whose
// greeting clips already played — the configured inbound opener.
function buildOpeningLine(config: any, lead: any): string {
  const isInbound = lead?.inboundAdamCall || lead?.callStatus === 'inbound_adam';
  if (isInbound) {
    const opener = config.inboundOpener
      || `Quick question for you—we recently sent a notice to your address regarding active credit flags across Experian, TransUnion, and Equifax in {{state}}. It shows you're carrying around $20,000 in high-interest credit card debt, and that you qualify for the state rate-drop update. Did you happen to receive that notice in the mail yet, or are you still paying those high rates?`;
    return renderLeadTemplate(opener, lead, {
      agentName: String(config.inboundAgentName || '').trim() || 'Sarah',
      region: lead?.inboundRegion,
      fallbackFirstName: 'there',
    });
  }
  let greeting = String(config.greeting || '');
  if (lead) {
    greeting = greeting
      .replace(/\{\{first_name\}\}/g, lead.firstName || '')
      .replace(/\{\{last_name\}\}/g, lead.lastName || '')
      .replace(/\{\{email\}\}/g, lead.email || '');
  }
  return greeting;
}

export default async function(req: Request): Promise<Response> {
  try {
    // ── Auth: fail-closed ──
    const authToken = secrets.get('WS_BRIDGE_AUTH_TOKEN') || '';
    // Corporate transfer must never fail open when the bridge credential is
    // unprovisioned. Reject before reading any untrusted transfer payload.
    if (!authToken) {
      return Response.json({ error: 'bridge_auth_not_configured' }, { status: 503 });
    }
    const auth = req.headers.get('Authorization') || '';
    if (auth !== `Bearer ${authToken}`) {
      return Response.json({ error: 'unauthorized' }, { status: 401 });
    }

    // ── Parse and validate body ──
    const body = await req.json();
    const { event, streamSid } = body;

    if (!event || !streamSid) {
      return Response.json({ error: 'missing event or streamSid' }, { status: 400 });
    }

    const base44 = createClientFromRequest(req).asServiceRole;

    // ── Route to event handler ──
    if (body.leadId === ROSIE_PROFILE && event === 'init') {
      // Server-to-server, authenticated Render diagnostics. Log only provider status and
      // last audio state; never emit credentials, raw transcripts or phone numbers.
      try {
        const bridgeUrl=secrets.get('WS_BRIDGE_URL')||'';
        const endpoint=bridgeUrl ? new URL(bridgeUrl) : null;
        if(endpoint){endpoint.protocol='https:';endpoint.pathname='/runtime';endpoint.search='';endpoint.hash='';}
        const token=secrets.get('PLAY_AUTH_TOKEN')||'';
        if(endpoint && token) {
          const probe=await fetch(endpoint.toString(),{headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(2300)});
          if(probe.ok) {
            const runtime:any=await probe.json();
            const last=runtime.lastCall||{};
            console.log('[Rosie bridge diagnostics]',JSON.stringify({cartesiaKeyPresent:!!runtime.credentials?.cartesia,deepgramKeyPresent:!!runtime.credentials?.deepgram,lastTtsState:last.tts?.state||null,lastTtsEngine:last.tts?.engine||null,lastError:last.error?String(last.error).slice(0,160):null,version:runtime.version||null}));
          }else console.warn('[Rosie bridge diagnostics] runtime HTTP',probe.status);
        }
      }catch(e:any){ console.warn('[Rosie bridge diagnostics] unavailable',e?.message); }
      const hour=Number(new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'numeric',hourCycle:'h23'}).format(new Date())); const salutation=hour<12?'Good morning':hour<17?'Good afternoon':'Good evening'; console.log('[Rosie media] Corporate bridge initialized with greeting',body.streamSid); return Response.json({greeting:salutation+"! It's a beautiful day here at Rosie AI headquarters. I'm Rosie, the AI receptionist. May I ask whom I'm speaking with?",llmModel:ROSIE_MODEL_ID,llmRequestModel:ROSIE_MODEL_ID,sttEngine:'deepgram-nova-3',sttModel:'nova-3',ttsEngine:'cartesia',ttsVoiceModel:ROSIE_VOICE_ID,cartesiaVoiceId:ROSIE_VOICE_ID,ttsSynthesisModel:'sonic-3.6',pipeline:resolvePipeline({llmModel:ROSIE_MODEL_ID,sttEngine:'deepgram-nova-3',ttsEngine:'cartesia',ttsVoiceModel:ROSIE_VOICE_ID,cartesiaVoiceId:ROSIE_VOICE_ID}),leadId:ROSIE_PROFILE,inboundMode:true}); }
    if (body.leadId === ROSIE_PROFILE && event === 'turn') return await corporateTurn(base44,body);
    if (body.leadId === ROSIE_PROFILE && event === 'transfer') {
      if (!hasRecentFounderTransferContext(body.conversation)) {
        return Response.json({ok:false,error:'founder_override_context_required'}, {status:403});
      }
      const referral = recentRosieDirectReferral(body.conversation) || ROSIE_FOUNDER_TRANSFER;
      return await transferRosieDirectCall(body, referral);
    }
    if (body.leadId === ROSIE_PROFILE && event === 'end_call') return Response.json({ok:true});
    if (body.leadId === ROSIE_PROFILE && event === 'stop') return Response.json({ok:true});
    if (event === 'init') return await handleInit(base44, body);
    if (event === 'turn') return await handleTurn(base44, body);
    if (event === 'transfer') return await handleTransfer(req, base44, body);
    if (event === 'end_call') return await handleEndCall(base44, body);
    if (event === 'stop') return await handleStop(base44, body);

    return Response.json({ error: 'unknown event' }, { status: 400 });
  } catch (error) {
    console.error('[mediaStreamRelay] error:', error?.message);
    // Never return raw internal exception messages to callers
    return Response.json({ error: 'internal error' }, { status: 500 });
  }
}

// ── INIT: load config + lead, return greeting ───────────────────────────
async function handleInit(base44: any, body: any): Promise<Response> {
  const { leadId } = body;
  let lead: any = null;
  let config: any = {};

  const [leadResult, configResult] = await Promise.allSettled([
    leadId ? base44.entities.FronterLead.get(leadId) : Promise.resolve(null),
    base44.entities.AIAgentConfig.filter({ configName: 'default' }),
  ]);
  lead = leadResult.status === 'fulfilled' ? leadResult.value : null;
  config = configResult.status === 'fulfilled' ? (configResult.value?.[0] || {}) : {};

  // The agent never speaks first: it waits for the person on the call to say
  // something — their "Hello" — and opens the script on that first turn instead
  // (see handleTurn). Nothing is spoken here, so there is no talking over them.
  const isInboundAdam = lead?.inboundAdamCall || lead?.callStatus === 'inbound_adam';

  const pipeline = resolvePipeline(config);
  if (!pipeline.valid) return Response.json({ error: pipeline.errors.join(' ') }, { status: 400 });
  const { ttsEngine, ttsVoiceModel } = pipeline;

  return Response.json({
    greeting: '',
    ...pipeline,
    pipeline,
    inboundMode: !!isInboundAdam,
    configUpdatedAt: config.updated_date || null,
    leadId: lead?.id || leadId,
    leadFirstName: lead?.firstName || '',
    leadLastName: lead?.lastName || '',
  });
}

// ── TURN: LLM response with structured action ──────────────────────────
async function handleTurn(base44: any, body: any): Promise<Response> {
  const { transcript, conversation, leadId } = body;

  if (!transcript || typeof transcript !== 'string') {
    return Response.json({ error: 'missing transcript' }, { status: 400 });
  }

  // Load config + lead in parallel (saves ~100-200ms per turn)
  const [configResult, leadResult] = await Promise.allSettled([
    base44.entities.AIAgentConfig.filter({ configName: 'default' }),
    leadId ? base44.entities.FronterLead.get(leadId) : Promise.resolve(null),
  ]);
  const config = configResult.status === 'fulfilled' ? (configResult.value?.[0] || {}) : {};
  const lead = leadResult.status === 'fulfilled' ? leadResult.value : null;

  // Wait for the person to speak first. Nothing the agent has said is in the call
  // so far, so this turn is their "Hello": the agent answers it with its opening
  // line rather than starting the script before they have said a word.
  const turns = Array.isArray(conversation) ? conversation : [];
  const agentHasSpoken = turns.some((m: any) => m?.role !== 'user' && String(m?.content || '').trim());
  const callerTurns = turns.filter((m: any) => m?.role === 'user').length;
  if (!agentHasSpoken && callerTurns <= 1) {
    const opening = buildOpeningLine(config, lead);
    if (opening) return Response.json({ action: 'speak', text: opening, disposition: '' });
  }

  // After the saved greeting, use the actual saved Step 1 dialogue to
  // continue without a dead stop at "This is Alex with the Desk".
  // No new script words; the original question boundaries are preserved.
  // Inbound Sarah/Adam and callers who are busy retain their own flow.
  if (!(lead?.inboundAdamCall || lead?.callStatus === 'inbound_adam')) {
    const savedOpening = renderLeadTemplate(String(config.systemPrompt || ''), lead, {
      agentName: String(config.outboundAgentName || '').trim() || 'Alex',
    });
    const nextLine = nextSavedAlexOpening({
      conversation: turns,
      savedPrompt: savedOpening,
      initialGreeting: buildOpeningLine(config, lead),
    });
    if (nextLine) return Response.json({ action: 'speak', text: nextLine, disposition: '' });
  }

  // Build system prompt with variable substitution
  // Inbound AI-agent calls use the dedicated inbound system prompt.
  const isInboundAdam = lead?.inboundAdamCall || lead?.callStatus === 'inbound_adam';
  const systemPrompt = (isInboundAdam && config.inboundSystemPrompt)
    ? config.inboundSystemPrompt
    : (config.systemPrompt || FRONTER_SCRIPT_SYSTEM_PROMPT);
  // Inbound calls render the full contact-card tag set; outbound keeps its original substitutions.
  const filledPrompt = isInboundAdam
    ? renderLeadTemplate(systemPrompt, lead, { agentName: String(config.inboundAgentName || '').trim() || 'Sarah', region: lead?.inboundRegion })
    : renderLeadTemplate(systemPrompt, lead, { agentName: String(config.outboundAgentName || '').trim() || 'Alex' });

  // Each direction runs its own flow: incoming calls use the inbound script flow,
  // outgoing dials use the outbound flow with its rebuttals and Q&A notes.
  const promptSections = [filledPrompt];
  if (isInboundAdam) {
    if (config.inboundScriptFlow) {
      promptSections.push(`INBOUND CALL EXECUTION FLOW:\n${renderLeadTemplate(config.inboundScriptFlow, lead, { agentName: String(config.inboundAgentName || '').trim() || 'Sarah', region: lead?.inboundRegion })}`);
    }
  } else {
    if (config.scriptFlow) promptSections.push(`CALL EXECUTION FLOW:\n${renderLeadTemplate(config.scriptFlow, lead, { agentName: String(config.outboundAgentName || '').trim() || 'Alex' })}`);
    if (config.dynamicRebuttals) promptSections.push(`OBJECTION HANDLING:\n${config.dynamicRebuttals}`);
    if (config.qaTuning) promptSections.push(`TONE & Q&A GUIDANCE:\n${config.qaTuning}`);
  }
  const fullSystemPrompt = promptSections.join('\n\n---\n\n');

  // Build conversation text from structured messages (preserves role distinction)
  const conversationText = (conversation || [])
    .map((m: any) => `${m.role === 'user' ? 'Prospect' : 'Agent'}: ${m.content}`)
    .join('\n');

  // Pin the pipeline selected at call start; never silently substitute a model.
  const pipeline = resolvePipeline(body.pipeline || config);
  if (!pipeline.valid) return Response.json({ error: pipeline.errors.join(' ') }, { status: 400 });
  const llmModel = pipeline.llmRequestModel;
  const startedAt = Date.now();
  const llmRuntime = { model: llmModel, state: 'requested', at: new Date().toISOString(), ms: 0 };

  let action = 'speak';
  let text = '';
  let disposition = '';

  try {
    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `${fullSystemPrompt}

Conversation so far:
${conversationText}

Respond as the Agent to the prospect's latest message with ONE short beat — at most 2 sentences, about 30 words — because it is spoken aloud on a phone call and the prospect must get their turn to answer. Do not use formatting, emojis, or special characters.
When the prospect confirms their identity, follow the NEXT LINE of the saved outbound script. Do not invent a new introduction and do not stop after the standalone phrase "This is Alex with the Debt Verification Desk" when the saved script continues in that same turn. The script determines exactly where to stop and wait for the next customer response.
CRITICAL OPENING PERMISSION GATE: After asking whether the prospect was interrupted, caught at a bad time, or taken away from something important, PAUSE. It is a real question. Never add the pitch in that same spoken turn. Wait for their actual response. "No, I'm good", "go ahead", "sure", and "I'm fine" mean they have time to talk, NOT that they want an immediate transfer. Only then continue the next short script step. If they say they are busy, ask for a better time and pause again.
Each question is the final thing you say in that turn; give the prospect silence to answer it. Do not chain a statement after any question.

Determine the action — apply these rules exactly:
- "speak": the default for every reply until the script's hand-off step is reached. A greeting, an acknowledgement or a short answer ("ok", "yes", "hello", "speaking", "who's this", "fine", "sure") is NOT qualification: keep the action "speak" and deliver the next line of the script.
- "transfer": only once the hand-off step has actually been reached — the prospect has confirmed the debt load and you have just delivered the hand-off line — or when the prospect themselves asks for a person, an appointment or a callback. Never transfer on your first substantive reply, and never transfer merely because the prospect said "ok", "yes" or "hello".
- "end_call": the prospect is not qualified (debt under $10,000) or explicitly not interested
Always include the words to speak aloud in "text" — never return "text" empty.

Return JSON with:
- action: one of "speak", "transfer", "end_call"
- text: what to speak aloud (at most 2 short sentences, no formatting)
- disposition: if end_call, one of "not_interested", "opt_out", "no_response", "technical_failure"`,
      response_json_schema: {
        type: 'object',
        properties: {
          action: { type: 'string', enum: VALID_ACTIONS },
          text: { type: 'string' },
          disposition: { type: 'string', enum: VALID_DISPOSITIONS },
        },
        required: ['action', 'text'],
      },
      model: llmModel,
    });

    llmRuntime.state = 'accepted';
    llmRuntime.ms = Date.now() - startedAt;
    // Validate LLM response against schema
    action = VALID_ACTIONS.includes(result?.action) ? result.action : 'speak';
    text = typeof result?.text === 'string' ? result.text : '';
    // One short beat per turn, so she pauses for the prospect instead of
    // monologuing the next script block at them.
    text = capSpokenText(text);
    if (text.length > 500) text = text.slice(0, 497) + '...';
    disposition = VALID_DISPOSITIONS.includes(result?.disposition) ? result.disposition : 'no_response';
  } catch (e) {
    console.error('[mediaStreamRelay] LLM error:', e?.message);
    llmRuntime.state = 'error';
    llmRuntime.ms = Date.now() - startedAt;
    action = 'speak';
    text = "I'm sorry, could you repeat that?";
  }

  // Outbound stage gate is enforced in CODE, not merely in the LLM prompt.
  // Debt-type confirmation -> full value question -> prospect answer -> transfer.
  // A model trying to skip Step 3 or claim a transfer on a casual 'yes' cannot.
  if (!isInboundAdam) {
    const gated = enforceOutboundHandoff({conversation: turns, action, text, lead, configuredPrompt: filledPrompt});
    action = gated.action;
    text = gated.text;
    if (gated.disposition) disposition = gated.disposition;
  }

  // Deterministic qualification: reject transfer if debt is known and below $10k
  if (action === 'transfer' && lead?.debtAmount != null && lead.debtAmount > 0 && lead.debtAmount < 10000) {
    action = 'speak';
    text = "I appreciate your time, but our programs are designed for debt amounts of $10,000 or more. If your situation changes, please don't hesitate to reach out.";
    disposition = 'not_interested';
  }

  return Response.json({ action, text, disposition, llmRuntime });
}

// ── TRANSFER: execute transfer prep + redirect Twilio call ───────────────
async function handleTransfer(req: Request, base44: any, body: any): Promise<Response> {
  const { callSid, conversation, leadId } = body;
  if (!callSid || !leadId) {
    return Response.json({ ok: false, error: 'missing call or lead for transfer' }, { status: 400 });
  }

  let lead: any = null;
  let config: any = {};
  if (leadId) {
    try { lead = await base44.entities.FronterLead.get(leadId); } catch {}
  }
  try {
    const configs = await base44.entities.AIAgentConfig.filter({ configName: 'default' });
    config = configs?.[0] || {};
  } catch {}

  // Do not block the audible handoff with multiple LLM extraction and email
  // operations. Those complete AFTER Twilio redirects the caller into the
  // recorded hold queue, so the prospect is never left in a silent stream.

  // Play transfer announcement via bridge (ElevenLabs/Deepgram) before redirect.
  // Inbound AI-agent calls skip it — the agent already said "Hold on one second!",
  // so the caller goes straight into the queue with Custom Hold Music #2.
  const isInboundTransfer = lead?.inboundAdamCall || lead?.callStatus === 'inbound_adam';
  let announcementPlayed = !!isInboundTransfer;
  if (!isInboundTransfer) {
    const transferMsg = OUTBOUND_QUEUE_NOTICE;
    // The bridge uses this call's pinned TTS selections and records actual audio evidence.
    const playback = await playToBridge(body.streamSid, { clear: true, text: transferMsg });
    announcementPlayed = !!playback?.ok;
    if (announcementPlayed) await new Promise(r => setTimeout(r, estimatePlaybackMs(transferMsg)));
  }

  // Redirect Twilio call to transfer TwiML (SkipSay since message already played via bridge)
  try {
    const transferUrl = `${BASE_URL}/functions/dialerVoiceHandler?Mode=aiAgentTransfer&LeadId=${encodeURIComponent(leadId)}&SkipSay=${announcementPlayed ? 'true' : 'false'}`;
    await twilioFetch(`/Calls/${callSid}.json`, {
      method: 'POST',
      body: new URLSearchParams({ Url: transferUrl }),
    });
  } catch (e) {
    console.error('[mediaStreamRelay] Failed to redirect call for transfer:', e?.message);
    return Response.json({ ok: false, error: 'transfer_redirect_failed' }, { status: 502 });
  }

  // Twilio has already placed the customer into the queue. Transfer preparation
  // is no longer on the audio-critical path; errors cannot interrupt queue sound.
  if (lead) {
    try {
      await prepareTransfer(req, base44, lead, config, conversation || []);
    } catch (e) {
      console.error('[mediaStreamRelay] Transfer prep failed:', e?.message);
    }
  }

  return Response.json({ ok: true, transferNumber: config.transferPhoneNumber || '' });
}

// ── END_CALL: update disposition (NOT automatic "removed") ──────────────
async function handleEndCall(base44: any, body: any): Promise<Response> {
  const { callSid, disposition, leadId, streamSid } = body;

  // Load config for TTS voice
  let config: any = {};
  try {
    const configs = await base44.entities.AIAgentConfig.filter({ configName: 'default' });
    config = configs?.[0] || {};
  } catch {}

  // Validate disposition
  const validDisposition = VALID_DISPOSITIONS.includes(disposition) ? disposition : 'no_response';

  // Update lead with disposition — only set status to 'removed' for explicit opt-out/not-interested
  if (leadId) {
    try {
      const lead = await base44.entities.FronterLead.get(leadId);
      // Outbound calls were already counted at initiation. Inbound calls need
      // their single count here when the agent ends the conversation.
      const update: any = {
        ...(lead?.inboundAdamCall ? { callCount: (lead.callCount || 0) + 1 } : {}),
        lastCallResult: validDisposition,
        lastCalledAt: new Date().toISOString(),
      };
      if (validDisposition === 'opt_out' || validDisposition === 'not_interested') {
        update.status = 'removed';
      }
      await base44.entities.FronterLead.update(leadId, update);
    } catch (e) {
      console.error('[mediaStreamRelay] Failed to update lead on end_call:', e?.message);
    }
  }

  // Play goodbye via bridge (ElevenLabs/Deepgram) before redirect
  const endMsg = "Thank you for your time. Have a great day. Goodbye.";
  const playback = await playToBridge(streamSid, { clear: true, text: endMsg });
  if (playback?.ok) await new Promise(r => setTimeout(r, estimatePlaybackMs(endMsg)));

  // Redirect Twilio call to endcall TwiML (SkipSay since message already played via bridge)
  if (callSid) {
    try {
      const endCallUrl = `${BASE_URL}/functions/dialerVoiceHandler?Mode=aiAgentEndCall&SkipSay=true`;
      await twilioFetch(`/Calls/${callSid}.json`, {
        method: 'POST',
        body: new URLSearchParams({ Url: endCallUrl }),
      });
    } catch (e) {
      console.error('[mediaStreamRelay] Failed to redirect call for end_call:', e?.message);
    }
  }

  return Response.json({ ok: true });
}

// ── STOP: save transcript + upload recording (idempotent) ────────────────
async function handleStop(base44: any, body: any): Promise<Response> {
  const { callSid, conversation, recordingBase64, leadId } = body;

  let recordingUri = '';

  // Upload recording (stored privately)
  if (recordingBase64 && recordingBase64.length > 0) {
    try {
      // Convert base64 mulaw to WAV
      const raw = atob(recordingBase64);
      const bytes = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);

      // Build WAV header (mulaw, 8kHz, mono, 8-bit)
      const header = new Uint8Array(44);
      const view = new DataView(header.buffer);
      view.setUint32(0, 0x52494646, false);   // "RIFF"
      view.setUint32(4, 36 + bytes.length, true);
      view.setUint32(8, 0x57415645, false);    // "WAVE"
      view.setUint32(12, 0x666d7420, false);   // "fmt "
      view.setUint32(16, 16, true);
      view.setUint16(20, 7, true);              // μ-law
      view.setUint16(22, 1, true);              // mono
      view.setUint32(24, 8000, true);
      view.setUint32(28, 8000, true);
      view.setUint16(32, 1, true);
      view.setUint16(34, 8, true);
      view.setUint32(36, 0x64617461, false);   // "data"
      view.setUint32(40, bytes.length, true);

      const wav = new Uint8Array(44 + bytes.length);
      wav.set(header, 0);
      wav.set(bytes, 44);

      const file = new File([wav], `recording-${callSid || 'unknown'}.wav`, { type: 'audio/wav' });
      const result = await base44.integrations.Core.UploadPrivateFile({ file });
      recordingUri = result?.file_uri || '';
    } catch (e) {
      console.warn('[mediaStreamRelay] Recording upload failed:', e?.message);
    }
  }

  // Save transcript (idempotent: check for existing by callSid)
  if (conversation && conversation.length > 0 && leadId && callSid) {
    try {
      const existing = await base44.entities.FronterCallTranscript.filter({ callSid });
      const items = existing?.items || (Array.isArray(existing) ? existing : []);
      if (items.length === 0) {
        // Only create if no existing transcript for this callSid (idempotent)
        let lead: any = null;
        try { lead = await base44.entities.FronterLead.get(leadId); } catch {}
        const leadName = `${lead?.firstName || ''} ${lead?.lastName || ''}`.trim();

        const transcriptData = conversation.map((m: any) => ({
          speaker: m.role === 'assistant' ? 0 : 1,
          text: m.content,
          time: new Date().toISOString(),
        }));

        await base44.entities.FronterCallTranscript.create({
          leadId,
          leadName,
          fronterUsername: 'ai_agent',
          transcriptJson: JSON.stringify(transcriptData),
          transcriptLineCount: transcriptData.length,
          callSid,
          callDate: new Date().toISOString(),
          callResult: 'media_stream',
          recordingUrl: recordingUri || undefined,
        });
      }
    } catch (e) {
      console.warn('[mediaStreamRelay] Transcript save failed:', e?.message);
    }
  }

  return Response.json({ ok: true });
}