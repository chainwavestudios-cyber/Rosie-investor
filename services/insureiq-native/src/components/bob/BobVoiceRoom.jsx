import {useCallback,useEffect,useRef,useState} from 'react';
import {Mic,PhoneOff,ShieldCheck,RefreshCw,Headphones,Square,Pause} from 'lucide-react';
import {callFn} from '@/lib/api';
import {useInsureBobBrowserBridge} from '@/hooks/useInsureBobBrowserBridge';

const SCENARIOS=[
 {id:'life_discovery',label:'Life insurance · discovery'},
 {id:'annuity_review',label:'Annuities · retirement review'},
 {id:'final_expense',label:'Senior life · final expense'},
 {id:'objection_close',label:'Price objection'},
 {id:'referral_handoff',label:'Licensed producer handoff'}
];
const VOICES=[['flux-cliff-en','Cliff · Warm'],['flux-miles-en','Miles · Confident'],['flux-hannah-en','Hannah · Thoughtful'],['flux-alexis-en','Alexis · Bright'],['flux-sienna-en','Sienna · Approachable'],['flux-kit-en','Kit · Friendly'],['flux-brooke-en','Brooke · Clear'],['flux-drew-en','Drew · Direct']];
const explain=e=>e?.response?.data?.error||e?.message||'InsureIQ voice practice unavailable';
/** @param {any} props */
export default function BobVoiceRoom(props={}){
 const {embedded=false,onTranscriptMessage,onVoiceState}=props;
 const [scenario,setScenario]=useState('life_discovery');
 const [scenarioCatalog,setScenarioCatalog]=useState(SCENARIOS);
 useEffect(()=>{let alive=true;callFn('insureBobSimulator',{action:'list'}).then(r=>{
  if(alive&&Array.isArray(r.scenarios)&&r.scenarios.length)setScenarioCatalog(r.scenarios);
 }).catch(()=>{});return()=>{alive=false}},[]);
 const [difficulty,setDifficulty]=useState('intermediate');
 const [voiceId,setVoiceId]=useState('flux-cliff-en');
 const [sessionId,setSessionId]=useState('');
 const [agencyId,setAgencyId]=useState('');
 const [items,setItems]=useState([]);
 const [saved,setSaved]=useState([]);
 const [score,setScore]=useState(null);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 const [notice,setNotice]=useState('');
 const [diagnostics,setDiagnostics]=useState(null);
 const scroll=useRef(null),started=useRef(false);
 const listeners=useRef({onTranscriptMessage,onVoiceState});
 useEffect(()=>{listeners.current={onTranscriptMessage,onVoiceState}},[onTranscriptMessage,onVoiceState]);
 const onTranscript=useCallback(message=>{
  const item={role:message.role,text:String(message.text||'').slice(0,2500),at:message.time||new Date().toISOString()};
  setItems(previous=>[...previous,item].slice(-150));
  listeners.current.onTranscriptMessage?.(item);
 },[]);
 const voice=useInsureBobBrowserBridge({onTranscript,recordingPolicy:'disabled'});
 const check=useCallback(async()=>{
  try{const res=await callFn('insureBobVoiceGateway',{action:'diagnostics',origin:window.location.origin});setDiagnostics(res);return res}
  catch(e){setError(explain(e));return null}
 },[]);
 useEffect(()=>{check()},[check]);
 useEffect(()=>{scroll.current?.scrollTo({top:scroll.current.scrollHeight,behavior:'smooth'})},[items.length]);
 const refreshHistory=useCallback(async id=>{
  if(!id)return;
  try{
   const r=await callFn('insureBobSimulator',{action:'view',session_id:id});
   setSaved(r.history||[]);setScore(r.score||null);return r
  }catch(e){setError(explain(e));return null}
 },[]);
 const start=async()=>{
  if(busy||voice.phase==='active'||voice.phase==='connecting')return;
  setBusy(true);setError('');setNotice('');setScore(null);setItems([]);setSaved([]);setSessionId('');
  try{
   const state=await check();
   if(!state?.bridge?.ready)throw Error('The InsureIQ voice bridge is not yet activated. Check the connection diagnostics below.');
   // A private agency-scoped training session is required before minting a ticket.
   const session=await callFn('insureBobSimulator',{action:'start',scenario_id:scenario,difficulty});
   if(!session.session_id)throw Error('Unable to open an InsureIQ training session');
   setSessionId(session.session_id);
   setSaved(session.history||[]);
   const grant=await callFn('insureBobVoiceGateway',{action:'grant',session_id:session.session_id,voice_id:voiceId});
   if(!grant.success||!grant.sessionTicket||!grant.organizationId)throw Error('The signed InsureIQ practice grant was not issued');
   setAgencyId(grant.organizationId);
   started.current=true;
   await voice.startCall({wsUrl:grant.wsUrl,sessionTicket:grant.sessionTicket,
    sessionId:grant.sessionId,organizationId:grant.organizationId,
    maxSessionSeconds:grant.maxSessionSeconds});
   setNotice('Microphone connected. You are speaking with a fictional insurance prospect.');
  }catch(e){
   started.current=false;setError(explain(e));voice.hangup();
  }finally{setBusy(false)}
 };
 const stop=async()=>{
  if(busy)return;
  voice.hangup();started.current=false;setNotice('Practice ended. Review the conversation, then score the session.');
  setTimeout(()=>refreshHistory(sessionId),1000);
 };
 const finish=async()=>{
  if(!sessionId||busy||voice.phase==='active'||voice.phase==='connecting')return;
  setBusy(true);setError('');
  try{
   await refreshHistory(sessionId);
   const result=await callFn('insureBobSimulator',{action:'finish',session_id:sessionId});
   setScore(result.score||null);
   setNotice(result.analysis_pending?'Transcript saved. Training score requires an authorized provider.':'Practice saved and scored.');
  }catch(e){setError(explain(e))}finally{setBusy(false)}
 };
 const status=diagnostics?.bridge?.status||'not_configured';
 const ready=diagnostics?.bridge?.ready===true;
 const allowedOrigin=diagnostics?.origin?.allowed||'';
 const originOk=diagnostics?.origin?.match!==false;
 const active=voice.phase==='active';
 useEffect(()=>{listeners.current.onVoiceState?.({sessionId,agencyId,scenario,difficulty,voiceId,phase:voice.phase,agentSpeaking:voice.agentSpeaking,paused:voice.paused,score})},[sessionId,agencyId,scenario,difficulty,voiceId,voice.phase,voice.agentSpeaking,voice.paused,score]);
 return <div className={'space-y-5'+(embedded?' iu-voice-embedded':'')}>
  <div className="flex flex-wrap items-center justify-between gap-4">
   <div>
    <p className="text-xs uppercase tracking-widest text-muted-foreground">InsureIQ BOB · Voice University</p>
    <h2 className="text-xl font-semibold mt-2">Practice with a real-time AI customer</h2>
    <p className="mt-2 text-xs text-muted-foreground max-w-2xl">Private insurance-roleplay audio through Rosie Core's shared bridge. Training only; no real client call, policy approval, or compliance certification.</p>
   </div>
   <div className={'rounded-full border px-3 py-1 text-xs font-semibold '+(ready?'border-emerald-500/40 text-emerald-700':'border-border text-muted-foreground')}>
    {ready?'Bridge ready':'Bridge: '+status.replaceAll('_',' ')}
   </div>
  </div>
  <section className="border border-border rounded-xl p-4 space-y-4">
   <div className="flex gap-3 items-center justify-between flex-wrap">
    <div className="flex gap-2 items-center"><ShieldCheck size={16}/><strong className="text-sm">Private agency voice session</strong></div>
    <button className="text-xs border border-border px-3 py-2 rounded-md flex gap-2 items-center" onClick={check} disabled={busy}><RefreshCw size={13}/> Refresh connection</button>
   </div>
   <div className="grid sm:grid-cols-2 gap-3">
    <label className="text-xs">Training scenario
     <select className="mt-1 w-full p-2.5 border border-border rounded-md bg-background" value={scenario} disabled={active||busy} onChange={e=>setScenario(e.target.value)}>
      {scenarioCatalog.map(s=><option key={s.id} value={s.id}>{s.label}{s.custom?' · Agency approved':''}</option>)}
     </select>
    </label>
    <label className="text-xs">Difficulty
     <select className="mt-1 w-full p-2.5 border border-border rounded-md bg-background" value={difficulty} disabled={active||busy} onChange={e=>setDifficulty(e.target.value)}>
      {['beginner','intermediate','advanced','expert'].map(x=><option key={x}>{x}</option>)}
     </select>
    </label>
   </div>
   <div className="grid sm:grid-cols-3 gap-3">
    <label className="text-xs">Customer voice · Plain BOB
     <select className="mt-1 w-full p-2.5 border border-border rounded-md bg-background" value={voiceId} disabled={active||busy} onChange={e=>setVoiceId(e.target.value)}>
      {VOICES.map(([id,label])=><option value={id} key={id}>{label}</option>)}
     </select>
    </label>
    <label className="text-xs">Microphone
     <select className="mt-1 w-full p-2.5 border border-border rounded-md bg-background" value={voice.micDeviceId||''} disabled={active||busy} onChange={e=>voice.setMicDeviceId(e.target.value)}>
      <option value="">System default</option>{(voice.micDevices||[]).map((d,i)=><option key={d.deviceId||i} value={d.deviceId}>{d.label||'Microphone '+(i+1)}</option>)}
     </select>
    </label>
    <label className="text-xs">Audio output
     <select className="mt-1 w-full p-2.5 border border-border rounded-md bg-background" value={voice.outputDeviceId||''} disabled={active||busy} onChange={e=>voice.setOutputDeviceId(e.target.value)}>
      <option value="">System default</option>{(voice.outputDevices||[]).map((d,i)=><option key={d.deviceId||i} value={d.deviceId}>{d.label||'Speaker '+(i+1)}</option>)}
     </select>
    </label>
   </div>
   {error||voice.error?<div role="alert" className="text-xs rounded-md border border-rose-500/30 text-rose-600 p-3">{error||voice.error}</div>:null}
   {notice?<p role="status" className="text-xs text-muted-foreground">{notice}</p>:null}
   <div className="flex flex-wrap gap-3">
    <button disabled={!ready||!originOk||active||busy||voice.phase==='connecting'} onClick={start}
     className="flex gap-2 items-center bg-emerald-700 disabled:opacity-50 text-white text-xs font-semibold rounded-md px-4 py-3">
     <Mic size={15}/>{busy?'Connecting…':'Start voice practice'}
    </button>
    {active&&<button onClick={()=>voice.paused?voice.resumeCall():voice.pauseCall()}
     className="flex gap-2 items-center text-xs border border-border rounded-md px-4 py-3"><Pause size={14}/>{voice.paused?'Resume listening':'Pause listening'}</button>}
    <button disabled={!active} onClick={stop}
     className="flex gap-2 items-center text-xs border border-border rounded-md px-4 py-3 disabled:opacity-50"><PhoneOff size={15}/> End call</button>
    <button disabled={!sessionId||active||busy||voice.phase==='connecting'} onClick={finish}
     className="flex gap-2 items-center text-xs border border-border rounded-md px-4 py-3 disabled:opacity-50"><Square size={14}/> Finish & score</button>
   </div>
   <p className="text-[11px] text-muted-foreground">Status: {voice.phase}{active?(voice.paused?' · Microphone paused':voice.agentSpeaking?' · BOB speaking':' · Listening'):''} · Mono 8 kHz μ-law · Session signed and agency-bound · No browser provider keys</p>
  </section>
  <section className="border border-border rounded-xl overflow-hidden">
   <div className="border-b border-border px-4 py-3 flex gap-2 items-center text-sm font-semibold"><Headphones size={15}/> Practice transcript</div>
   <div ref={scroll} className="max-h-[450px] min-h-[260px] overflow-y-auto space-y-3 p-4">
    {(items.length?items:saved).length?(items.length?items:saved).map((x,i)=><div key={i} className={'flex '+(x.role==='agent'?'justify-end':'justify-start')}>
      <div className={'rounded-lg border px-4 py-2 max-w-[86%] '+(x.role==='agent'?'bg-emerald-700 text-white border-emerald-700':'border-border bg-card')}>
       <small className="block text-[10px] uppercase mb-1 opacity-75">{x.role==='agent'?'You · trainee':'BOB · customer'}</small>
       <p className="text-sm whitespace-pre-wrap">{x.text}</p>
      </div>
     </div>):<p className="text-sm text-muted-foreground text-center pt-16">Start a signed practice call to speak with a simulated insurance customer.</p>}
   </div>
  </section>
  {score?<section className="border border-border rounded-xl p-4">
   <p className="text-xs uppercase tracking-wider text-muted-foreground">Training score — educational only</p>
   <strong className="text-2xl block mt-1">{score.overall_score??'—'}/100</strong>
   <div className="grid grid-cols-2 gap-2 mt-3">{['rapport','needs_discovery','accuracy_and_caution','objection_handling','closing_and_next_step'].map(k=><div key={k} className="border border-border rounded-lg p-2"><p className="text-[10px] opacity-75">{k.replaceAll('_',' ')}</p><strong className="text-sm">{score[k]??'—'}/100</strong></div>)}</div>
   {(score.improvements||[]).slice(0,4).map((x,i)=><p key={i} className="text-xs mt-2">{x}</p>)}
   {(score.evidence_quotes||[]).length>0&&<div className="mt-4 border-t border-border pt-3"><p className="text-xs font-semibold">Transcript evidence</p>{score.evidence_quotes.slice(0,6).map((x,i)=><blockquote key={i} className="mt-2 rounded-md border border-border p-3 text-xs"><b>{x.competency}</b><p className="italic mt-1">“{x.quote}”</p><p className="mt-2 opacity-80">{x.observation}</p></blockquote>)}</div>}
  </section>:null}
  {!ready&&<p className="text-xs text-muted-foreground">Voice mode is staged but disabled until the separate InsureIQ Render credentials and signed callback have been tested. The existing text practice tab remains available.</p>}
  {ready&&!originOk&&<p className="text-xs text-destructive">Voice practice is bound to <b>{allowedOrigin}</b>. You are currently on <b>{diagnostics?.origin?.browser}</b>, so the microphone handshake would be refused. Open the published address to run a signed session.</p>}
 </div>;
}