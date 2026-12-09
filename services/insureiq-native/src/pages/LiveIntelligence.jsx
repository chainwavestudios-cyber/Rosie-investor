import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useWorkspace } from '@/lib/workspace';
import { callFn } from '@/lib/api';
import { Activity, Headphones, Mic, Play, Square, ShieldCheck, FileAudio, BookOpen, Sparkles, Save, UserRoundCheck, Download, AlertCircle, RefreshCw, Radio, BrainCircuit } from 'lucide-react';
import './LiveIntelligence.css';

const invoke=(action,payload={})=>callFn('liveIntelligence',{action,...payload});
const errorText=e=>e?.response?.data?.error||e?.message||'The operation failed';
const badgeName={qa:'Live Q&A',coach:'AI Coach',objection:'Objection Engine',intent:'Intent Engine',smart_listen:'Smart Listen'};
const download=(name,content,type='text/plain')=>{
 const url=URL.createObjectURL(new Blob([content],{type}));
 const a=document.createElement('a');a.href=url;a.download=name;a.click();
 setTimeout(()=>URL.revokeObjectURL(url),3000);
};
const fmtSeconds=s=>{const n=Math.max(0,Math.floor(Number(s)||0));return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')};
function resultLines(kind,p){
 if(kind==='qa')return (p.questions||[]).map(x=>({title:x.question,body:x.answer,meta:(x.sources||[]).join(' · ')||'No verified reference',warning:x.certainty==='insufficient'}));
 if(kind==='coach')return (p.tips||[]).map(x=>({title:x.trigger||'Coach suggestion',body:x.say,meta:x.reason}));
 if(kind==='objection')return (p.objections||[]).map(x=>({title:x.label,body:x.rebuttal,meta:x.quote,warning:x.severity==='high'}));
 if(kind==='intent')return [{title:'Readiness '+(p.readiness??0)+'/100 · Interest '+(p.interest??0)+'/100',body:p.next_step,meta:'Trust '+(p.trust??0)+' · Urgency '+(p.urgency??0)+' · Sentiment '+(p.sentiment||'—')}];
 if(kind==='smart_listen')return (p.facts||[]).map(x=>({title:x.field,body:x.value,meta:x.evidence}));
 return [];
}
export default function LiveIntelligence(){
 const {agencyId}=useWorkspace();
 const [params]=useSearchParams();
 const [mode,setMode]=useState('demo');
 const [contactType,setContactType]=useState(params.get('contact_type')||'');
 const [contactId,setContactId]=useState(params.get('contact_id')||'');
 const [smart,setSmart]=useState(params.get('smart_listen')==='1');
 const [customerSpeaker,setCustomerSpeaker]=useState('Unknown');
 const [consent,setConsent]=useState(false);
 const [prospects,setProspects]=useState([]);
 const [clients,setClients]=useState([]);
 const [preflight,setPreflight]=useState(null);
 const [demoSources,setDemoSources]=useState([]);
 const [demoSelected,setDemoSelected]=useState('');
 const [demoTitle,setDemoTitle]=useState('');
 const [demoText,setDemoText]=useState('');
 const [audioFile,setAudioFile]=useState(null);
 const [audioUrl,setAudioUrl]=useState('');
 const [status,setStatus]=useState('Ready for a session');
 const [busy,setBusy]=useState(false);
 const [active,setActive]=useState(null);
 const [startedAt,setStartedAt]=useState(0);
 const [seconds,setSeconds]=useState(0);
 const [transcriptLines,setTranscriptLines]=useState([]);
 const [interim,setInterim]=useState('');
 const [signals,setSignals]=useState([]);
 const [suggestions,setSuggestions]=useState([]);
 const [history,setHistory]=useState([]);
 const [selectedReport,setSelectedReport]=useState(null);
 const [message,setMessage]=useState('');
 const audioRef=useRef(null);
 const ws=useRef(null),ctx=useRef(null),source=useRef(null),media=useRef(null),worklet=useRef(null),sink=useRef(null);
 const sessionRef=useRef(null),sequence=useRef(0),pendingWrites=useRef(Promise.resolve()),seen=useRef(new Set());
 const thinking=useRef(false),closing=useRef(false),lastAnalysis=useRef(0),startedMs=useRef(0);

 const load=useCallback(async()=>{
  if(!agencyId)return;
  const [p,c,k,h,ready]=await Promise.allSettled([
   base44.entities.Prospect.filter({agency_id:agencyId},{limit:150,sort:'-updated_date'}),
   base44.entities.Client.filter({agency_id:agencyId},{limit:150,sort:'-updated_date'}),
   base44.entities.InsureDemoKnowledge.filter({agency_id:agencyId},{limit:50,sort:'-created_at'}),
   invoke('history'),invoke('preflight')
  ]);
  if(p.status==='fulfilled')setProspects(p.value.items||[]);
  if(c.status==='fulfilled')setClients(c.value.items||[]);
  if(k.status==='fulfilled')setDemoSources(k.value.items||[]);
  if(h.status==='fulfilled')setHistory(h.value.sessions||[]);
  if(ready.status==='fulfilled')setPreflight(ready.value);
  if(ready.status==='rejected')setMessage('Connection preflight: '+errorText(ready.reason));
 },[agencyId]);
 useEffect(()=>{load();},[load]);
 useEffect(()=>{
  if(!audioFile){setAudioUrl('');return;}
  const url=URL.createObjectURL(audioFile);setAudioUrl(url);
  return ()=>URL.revokeObjectURL(url);
 },[audioFile]);
 useEffect(()=>{
  const handler=e=>{if(sessionRef.current){e.preventDefault();e.returnValue='Your session is recording. Stop and save it first.'}};
  window.addEventListener('beforeunload',handler);
  return ()=>window.removeEventListener('beforeunload',handler);
 },[]);
 useEffect(()=>{
  if(!active)return;
  const timer=setInterval(()=>{
    const elapsed=(Date.now()-startedMs.current)/1000;setSeconds(elapsed);
    if(elapsed-lastAnalysis.current>=30&&!thinking.current&&!closing.current){
      lastAnalysis.current=elapsed;
      analyzeWindow();
    }
  },1000);
  return ()=>clearInterval(timer);
 },[active]);

 const setFile=e=>{const f=e.target.files?.[0]||null;if(f&&!(f.type.startsWith('audio/')||/\.(mp3|m4a|wav|ogg)$/i.test(f.name))){setMessage('Select an MP3, M4A, WAV or OGG recording.');return;}setAudioFile(f);setDemoTitle(f?.name?.replace(/\.[^.]+$/,'')||'')};
 const noteToDemo=async()=>{
  setBusy(true);setMessage('');
  try{const res=await invoke('demoNote',{title:demoTitle||'Demo reference',content:demoText});
    setDemoSources(x=>[{...res.source,content:demoText},...x]);setDemoSelected(res.source.id);setDemoText('');setMessage('Demo reference added to this agency only.');
  }catch(e){setMessage(errorText(e))}finally{setBusy(false)}
 };
 const indexMp3=async()=>{
  if(!audioFile)return setMessage('Choose an MP3 recording first.');
  if(!consent)return setMessage('Confirm recording and transcription permission first.');
  setBusy(true);setMessage('Privately uploading and indexing the recording through Deepgram…');
  try{
    const {file_uri}=await base44.integrations.Core.UploadPrivateFile({file:audioFile});
    const res=await invoke('demoAudio',{file_uri,file_name:audioFile.name,title:demoTitle||audioFile.name,consent:true});
    setDemoSources(x=>[res.source,...x]);setDemoSelected(res.source.id);
    setMessage('Indexed '+res.source.characters+' characters in the isolated demo brain. Now play the MP3 live.');
  }catch(e){setMessage('Demo index failed: '+errorText(e))}finally{setBusy(false)}
 };
 const cleanup=async()=>{
  try{if(media.current){media.current.getTracks().forEach(t=>t.stop());media.current=null}}catch{}
  try{if(audioRef.current)audioRef.current.pause()}catch{}
  try{worklet.current?.disconnect();source.current?.disconnect();sink.current?.disconnect()}catch{}
  try{await ctx.current?.close()}catch{}
  ctx.current=null;source.current=null;worklet.current=null;sink.current=null;
  if(ws.current){try{ws.current.close()}catch{}ws.current=null}
 };
 const appendSegment=(line)=>{
  const sid=sessionRef.current?.id;if(!sid)return;
  const key=[line.start_seconds,line.end_seconds,line.text].join('|');
  if(seen.current.has(key))return;seen.current.add(key);
  const entry={...line,sequence:++sequence.current};
  setTranscriptLines(x=>[...x,entry]);setInterim('');
  pendingWrites.current=pendingWrites.current.catch(()=>{}).then(async()=>{
   for(let attempt=0;attempt<3;attempt++){
    try{await invoke('append',{session_id:sid,...entry});return}
    catch(e){if(attempt===2)throw e;await new Promise(r=>setTimeout(r,400*(attempt+1)))}
   }
  }).catch(e=>{setMessage('Transcript save interrupted. Stop and retry only after connectivity returns: '+errorText(e));throw e});
 };
 const onDeepgramMessage=(event)=>{
  try{
   const data=JSON.parse(event.data);
   if(data.type!=='Results')return;
   const alt=data.channel?.alternatives?.[0];
   const text=alt?.transcript?.trim();if(!text)return;
   const line={text,speaker:alt.words?.[0]?.speaker===undefined?'Unknown':'Speaker '+(alt.words[0].speaker+1),
    start_seconds:Number(data.start)||0,end_seconds:(Number(data.start)||0)+(Number(data.duration)||0)};
   if(data.is_final)appendSegment(line);else setInterim(text);
  }catch(e){setMessage('Transcription parsing issue: '+errorText(e))}
 };
 const analyzeWindow=async(force=false)=>{
  const sid=sessionRef.current?.id;if(!sid||thinking.current)return;
  thinking.current=true;setStatus('Analyzing conversation · Q&A / Coach / Objections / Intent'+(smart?' / Smart Listen':''));
  try{
   await pendingWrites.current;
   const r=await invoke('analyze',{session_id:sid,force});
   if(r.signals?.length)setSignals(x=>[...r.signals.reverse(),...x].slice(0,80));
   if(r.suggestions?.length)setSuggestions(x=>[...r.suggestions,...x]);
   if(r.errors?.length)setMessage('Some AI engines need attention: '+r.errors.join(' · '));
   setStatus('Listening and analyzing');
  }catch(e){setStatus('Listening · analysis paused');setMessage(errorText(e))}
  finally{thinking.current=false}
 };
 // Stable live toggle value while timers and websocket handlers use closures.
 const setupAudio=async(isDemo)=>{
  const audioContext=new (window.AudioContext||window.webkitAudioContext)();
  ctx.current=audioContext;
  if(!audioContext.audioWorklet)throw new Error('This browser does not support AudioWorklet. Use an updated Chrome, Edge or Safari.');
  await audioContext.audioWorklet.addModule('/insure-pcm16.js');
  const node=new AudioWorkletNode(audioContext,'insure-pcm16');
  worklet.current=node;
  const gain=audioContext.createGain();gain.gain.value=0;sink.current=gain;
  node.connect(gain);gain.connect(audioContext.destination);
  node.port.onmessage=e=>{
   if(ws.current?.readyState===WebSocket.OPEN && ws.current.bufferedAmount<750000)ws.current.send(e.data);
  };
  if(isDemo){
   if(!audioRef.current)throw new Error('Audio player not ready');
   const input=audioContext.createMediaElementSource(audioRef.current);
   source.current=input;input.connect(node);input.connect(audioContext.destination);
   await audioContext.resume();
   await audioRef.current.play();
  }else{
   const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:false});
   media.current=stream;
   const input=audioContext.createMediaStreamSource(stream);source.current=input;input.connect(node);
   await audioContext.resume();
  }
 };
 const start=async()=>{
  if(active||busy)return;
  if(!consent){setMessage('Confirm that the recording, transcription and AI analysis are authorized.');return}
  if(mode==='demo'&&!audioFile){setMessage('Choose an MP3 recording for the demo.');return}
  setBusy(true);setMessage('');setSignals([]);setSuggestions([]);setTranscriptLines([]);setInterim('');
  sequence.current=0;seen.current.clear();pendingWrites.current=Promise.resolve();closing.current=false;lastAnalysis.current=0;
  try{
   const res=await invoke('start',{mode,contact_type:contactType,contact_id:contactId,
     demo_source_id:mode==='demo'?demoSelected:'',consent:true,smart_listen:smart,customer_speaker:customerSpeaker});
   sessionRef.current=res.session;
   startedMs.current=Date.now();setStartedAt(startedMs.current);setSeconds(0);
   const u=new URL('wss://api.deepgram.com/v1/listen');
   Object.entries({model:'nova-3',encoding:'linear16',sample_rate:'16000',channels:'1',
     smart_format:'true',punctuate:'true',interim_results:'true',endpointing:'400',
     utterance_end_ms:'1000',diarize:'true'}).forEach(([k,v])=>u.searchParams.set(k,v));
   // The only credential reaching the browser is Deepgram's short-lived JWT.
   const socket=new WebSocket(u.toString(),['bearer',res.token]);
   ws.current=socket;
   socket.onmessage=onDeepgramMessage;
   socket.onerror=()=>{setMessage('Deepgram websocket could not connect. Check token grant and network permissions.');setStatus('Audio connection error')};
   socket.onclose=e=>{
    if(!closing.current&&sessionRef.current){setStatus('Deepgram disconnected ('+e.code+'). Stop to preserve transcript.');setMessage('Transcription stopped unexpectedly; saved segments remain on the server.')}
   };
   await new Promise((resolve,reject)=>{
    const timeout=setTimeout(()=>reject(new Error('Deepgram connection timed out')),14000);
    socket.onopen=()=>{clearTimeout(timeout);resolve()};
    socket.addEventListener('close',()=>{clearTimeout(timeout);if(socket.readyState!==WebSocket.OPEN)reject(new Error('Deepgram rejected the temporary credential'))},{once:true});
   });
   await setupAudio(mode==='demo');
   setActive(res.session);
   setStatus(mode==='demo'?'Playing MP3 · Deepgram transcribing live':'Microphone live · Deepgram transcribing');
  }catch(e){
   setMessage('Live session could not start: '+errorText(e));setStatus('Not connected');
   await cleanup();
   if(sessionRef.current){
    try{await invoke('finish',{session_id:sessionRef.current.id,duration_seconds:0})}catch{}
   }
   sessionRef.current=null;
  }finally{setBusy(false)}
 };
 const stop=async()=>{
  const s=sessionRef.current;if(!s||closing.current)return;
  closing.current=true;setBusy(true);setStatus('Finalizing transcript and AI reports…');
  try{
   if(audioRef.current)audioRef.current.pause();
   if(ws.current?.readyState===WebSocket.OPEN){
    ws.current.send(JSON.stringify({type:'Finalize'}));
    await new Promise(r=>setTimeout(r,1600));
   }
   await cleanup();
   await pendingWrites.current;
   const elapsed=(Date.now()-startedMs.current)/1000;
   // Short demo recordings also trigger all engines at least once.
   if(elapsed<31 || signals.length===0){
     try{
      const results=await invoke('analyze',{session_id:s.id,force:true});
      if(results.signals?.length)setSignals(x=>[...results.signals.reverse(),...x]);
      if(results.suggestions?.length)setSuggestions(x=>[...results.suggestions,...x]);
     }catch(e){setMessage('Live signal analysis: '+errorText(e))}
   }
   const result=await invoke('finish',{session_id:s.id,duration_seconds:elapsed});
   setSelectedReport(result.session);
   setStatus('Transcript saved · post-call report '+(result.report_error?'partially completed':'ready'));
   if(result.report_error)setMessage(result.report_error);
   await load();
  }catch(e){
   setMessage('Unable to finish this session: '+errorText(e)+'. The saved transcript chunks can be recovered server-side.');
   setStatus('Finish encountered an error');
  }finally{
   sessionRef.current=null;setActive(null);closing.current=false;setBusy(false);
  }
 };
 const smartToggle=async(checked)=>{
  setSmart(checked);
  if(active){
   try{await invoke('toggleSmart',{session_id:active.id,enabled:checked})}
   catch(e){setSmart(!checked);setMessage('Smart Listen toggle failed: '+errorText(e))}
  }
 };
 const review=async(note,decision)=>{
  setBusy(true);setMessage('');
  try{
   await invoke('reviewSuggestion',{suggestion_id:note.id,decision});
   setSuggestions(x=>x.map(v=>v.id===note.id?{...v,status:decision==='approve'?'applied':'rejected'}:v));
   setMessage('Suggestion '+(decision==='approve'?'applied to blank contact field':'dismissed')+'.');
  }catch(e){setMessage(errorText(e))}finally{setBusy(false)}
 };
 const changeSpeaker=async value=>{
  const previous=customerSpeaker;setCustomerSpeaker(value);
  if(active){try{await invoke('setCustomerSpeaker',{session_id:active.id,customer_speaker:value})}
   catch(e){setCustomerSpeaker(previous);setMessage('Speaker assignment could not be saved: '+errorText(e))}}
 };
 const recover=async s=>{
  if(active)return;setBusy(true);setMessage('Finalizing saved transcript segments…');
  try{const r=await invoke('finish',{session_id:s.id,duration_seconds:s.duration_seconds||0});setSelectedReport(r.session);await load();setMessage('Recovered session finalized. '+(r.report_error||''))}
  catch(e){setMessage('Recovery failed: '+errorText(e))}finally{setBusy(false)}
 };
 const contactList=contactType==='Client'?clients:prospects;
 const currentContact=contactList.find(c=>c.id===contactId);
 const effectiveSignals=signals.filter(x=>(x.payload&&(x.kind==='intent'||resultLines(x.kind,x.payload).length)));

 return <div className="uwi-live-page">
  <header className="uwi-live-hero">
    <div>
      <p className="uwi-live-eyebrow"><Radio size={14}/> INSUREIQ · CONVERSATION INTELLIGENCE</p>
      <h1>Live Q&A <span>+ AI Coach</span></h1>
      <p>One continuous intelligence layer for client calls, live demonstrations, objection handling, verified knowledge and next-call readiness.</p>
    </div>
    <div className="uwi-live-hero-status">
      <span className={active?'is-active':''}><span className="uwi-live-status-dot"/> {active?'LIVE STREAM':'STANDBY'}</span>
      <strong>{fmtSeconds(seconds)}</strong>
      <small>{status}</small>
    </div>
  </header>
  {preflight&&(!preflight.deepgram_configured||!preflight.deepgram_enabled||!preflight.ai_access)&&<div className="uwi-live-warning">
    <AlertCircle size={17}/><div><strong>Live audio prerequisites</strong><p>{preflight.message} Deepgram's permanent credential stays on the backend; only a short-lived token reaches the browser.</p></div>
  </div>}
  {message&&<div className="uwi-live-notice" role="status">{message}<button onClick={()=>setMessage('')} aria-label="Dismiss">×</button></div>}
  <section className="uwi-live-config">
    <div className="uwi-live-section-head"><div><p>01 / CONFIGURE</p><h2>Session control</h2></div><span>Deepgram Nova-3 · 16 kHz PCM</span></div>
    <div className="uwi-live-grid">
      <div className="uwi-live-panel">
        <label className="uwi-live-label">Conversation source</label>
        <div className="uwi-live-mode">
          <button className={mode==='demo'?'selected':''} disabled={!!active||busy} onClick={()=>setMode('demo')}><FileAudio size={16}/> MP3 Demo</button>
          <button className={mode==='live'?'selected':''} disabled={!!active||busy} onClick={()=>setMode('live')}><Mic size={16}/> Microphone</button>
        </div>
        <p className="uwi-live-hint">{mode==='demo'?'The MP3 plays at normal speed while Deepgram receives actual audio frames. This is not a prewritten transcript animation.':'This captures a selected browser microphone. Direct telephone-system audio requires a connected call-media feed.'}</p>
        {mode==='demo'&&<div className="uwi-live-file">
          <label className="uwi-live-file-picker"><FileAudio size={19}/>{audioFile?audioFile.name:'Choose demo MP3 / audio'}<input type="file" accept=".mp3,.wav,.m4a,.ogg,audio/*" onChange={setFile} disabled={!!active||busy}/></label>
          <audio ref={audioRef} controls={false} src={audioUrl} preload="auto" onEnded={()=>{if(sessionRef.current&&!closing.current)stop()}}/>
          {audioFile&&<p className="uwi-live-hint">Loaded {Math.round(audioFile.size/1024)} KB · Playback is audible and transcribed in real time</p>}
        </div>}
      </div>
      <div className="uwi-live-panel">
        <label className="uwi-live-label">Connected prospect / client (optional)</label>
        <div className="uwi-live-inline">
          <select value={contactType} disabled={!!active} onChange={e=>{setContactType(e.target.value);setContactId('')}}>
            <option value="">Unlinked</option><option value="Prospect">Prospect</option><option value="Client">Client</option>
          </select>
          <select value={contactId} disabled={!!active||!contactType} onChange={e=>setContactId(e.target.value)}>
            <option value="">Choose contact</option>{contactList.map(c=><option key={c.id} value={c.id}>{c.full_name}</option>)}
          </select>
        </div>
        {currentContact&&<p className="uwi-live-hint">{currentContact.full_name} · {currentContact.email||currentContact.phone||'Contact selected'}</p>}
        <label className="uwi-live-switch"><input type="checkbox" checked={smart} onChange={e=>smartToggle(e.target.checked)}/><span><strong>Smart Listen</strong><small>Every 30 seconds: extract explicit contact facts and propose updates. High-confidence blanks can be filled on real calls only.</small></span></label>
        {smart&&<div style={{marginTop:14}}><label className="uwi-live-label">Which voice is the client?</label><select value={customerSpeaker} onChange={e=>changeSpeaker(e.target.value)} disabled={busy}><option value="Unknown">Unknown — review-only</option><option value="Speaker 1">Speaker 1</option><option value="Speaker 2">Speaker 2</option><option value="Speaker 3">Speaker 3</option></select><p className="uwi-live-hint">Deepgram labels speakers in order of first speech. Until a client speaker is selected, no AI-extracted field auto-fills.</p></div>}
        {mode==='demo'&&smart&&<p className="uwi-live-hint">Demo safeguard: extracted information will be shown as suggestions, never written to real contacts.</p>}
      </div>
      <div className="uwi-live-panel">
        <label className="uwi-live-label">Privacy and permissions</label>
        <label className="uwi-live-switch"><input type="checkbox" checked={consent} disabled={!!active} onChange={e=>setConsent(e.target.checked)}/><span><strong>Confirm recording permission</strong><small>I confirm authorization to record/transcribe this audio, provide it to AI services, and retain its transcript in this organization's workspace.</small></span></label>
        <p className="uwi-live-hint">Transcripts are saved by finalized segments and mirrored into a full call record. Always comply with applicable call-recording and privacy requirements.</p>
        <div className="uwi-live-actions">
          {!active?<button className="uwi-live-primary" disabled={busy||!consent||!preflight?.deepgram_configured||!preflight?.deepgram_enabled||!preflight?.ai_access} onClick={start}><Play size={16}/>{busy?'Connecting…':mode==='demo'?'Play & analyze live':'Start live listening'}</button>:
            <button className="uwi-live-stop" disabled={busy} onClick={stop}><Square size={15}/>{busy?'Saving…':'Stop & save report'}</button>}
          <button className="uwi-live-secondary" disabled={busy||!!active} onClick={load}><RefreshCw size={14}/> Refresh</button>
        </div>
      </div>
    </div>
  </section>
  {mode==='demo'&&<section className="uwi-live-demo">
    <div className="uwi-live-section-head"><div><p>02 / DEMONSTRATION BRAIN</p><h2>Private demo knowledge base</h2></div><span><BookOpen size={14}/> {demoSources.length} indexed sources</span></div>
    <p className="uwi-live-summary">Pre-index the same MP3 into the demo brain, or add a reference script or product notes. This data is separated from approved carrier knowledge and cannot cross organization boundaries.</p>
    <div className="uwi-live-demo-grid">
      <div className="uwi-live-panel">
        <label className="uwi-live-label">Demo source title</label>
        <input value={demoTitle} onChange={e=>setDemoTitle(e.target.value)} placeholder="Example · Insurance discovery call"/>
        <label className="uwi-live-label">Approved demonstration notes / scripted references</label>
        <textarea value={demoText} onChange={e=>setDemoText(e.target.value)} rows={4} placeholder="Paste talking points, example FAQs or your demonstration reference notes…"/>
        <div className="uwi-live-actions">
          <button className="uwi-live-secondary" disabled={busy||demoText.trim().length<20} onClick={noteToDemo}><Save size={14}/> Add reference notes</button>
          <button className="uwi-live-secondary" disabled={busy||!audioFile||!consent} onClick={indexMp3}><BrainCircuit size={14}/> Index MP3 with Deepgram</button>
        </div>
      </div>
      <div className="uwi-live-panel">
        <label className="uwi-live-label">Active demo context</label>
        <select value={demoSelected} disabled={!!active} onChange={e=>setDemoSelected(e.target.value)}>
          <option value="">All demo reference entries</option>
          {demoSources.map(s=><option value={s.id} key={s.id}>{s.title} ({s.source_kind||'note'})</option>)}
        </select>
        <div className="uwi-live-source-list">
          {demoSources.length?demoSources.slice(0,8).map(s=><button key={s.id} type="button" onClick={()=>setDemoSelected(s.id)} className={demoSelected===s.id?'chosen':''}><BookOpen size={13}/><span>{s.title}</span><small>{s.source_kind==='audio'?'Transcribed MP3':'Reference'}</small></button>):<p>No demo sources yet. Add notes or index the MP3 before playing.</p>}
        </div>
      </div>
    </div>
  </section>}
  <section className="uwi-live-output">
    <div className="uwi-live-section-head"><div><p>03 / LIVE MONITORING</p><h2>Transcript & AI signals</h2></div><span><Activity size={14}/> 30-second analysis cycles</span></div>
    <div className="uwi-live-monitor-grid">
      <div className="uwi-live-monitor">
        <div className="uwi-live-monitor-header"><strong><Headphones size={15}/> Deepgram transcript</strong><span>{transcriptLines.length} finalized segments</span></div>
        <div className="uwi-live-transcript" aria-live="polite">
          {transcriptLines.length?transcriptLines.map((t,i)=><div className="uwi-live-transcript-line" key={i}><time>{fmtSeconds(t.start_seconds)}</time><div><small>{t.speaker}</small><p>{t.text}</p></div></div>):<p className="uwi-live-empty">Finalized speech will appear here. Every finalized segment is sent to the organization's saved call log.</p>}
          {interim&&<div className="uwi-live-transcript-line interim"><time>•••</time><div><small>Listening…</small><p>{interim}</p></div></div>}
        </div>
        <div className="uwi-live-actions"><button className="uwi-live-secondary" disabled={!transcriptLines.length} onClick={()=>download('insureiq-transcript.txt',transcriptLines.map(t=>fmtSeconds(t.start_seconds)+' '+t.speaker+': '+t.text).join('\n'))}><Download size={14}/> Export onscreen transcript</button></div>
      </div>
      <div className="uwi-live-monitor">
        <div className="uwi-live-monitor-header"><strong><Sparkles size={15}/> Live intelligence feed</strong><span>{effectiveSignals.length} cycles</span></div>
        <div className="uwi-live-signal-feed">
          {effectiveSignals.length?effectiveSignals.map(s=><article key={s.id} className="uwi-live-signal">
            <header><span>{badgeName[s.kind]||s.kind}</span><small>{fmtSeconds(s.window_end)}</small></header>
            {resultLines(s.kind,s.payload||{}).map((line,i)=><div className={'uwi-live-signal-line'+(line.warning?' warning':'')} key={i}><strong>{line.title}</strong><p>{line.body}</p>{line.meta&&<small>{line.meta}</small>}</div>)}
          </article>):<p className="uwi-live-empty">Q&A, coaching, objections and intent appear here when the audio yields usable speech. They are actual AI responses, not preset demo cards.</p>}
        </div>
      </div>
    </div>
    {suggestions.length>0&&<section className="uwi-live-suggestions">
      <h3><UserRoundCheck size={17}/> Smart Listen · evidence-backed contact updates</h3>
      {suggestions.map(s=><div className="uwi-live-suggestion" key={s.id}><div><strong>{s.field}: {s.proposed_value}</strong><p>“{s.evidence}” · confidence {Math.round((s.confidence||0)*100)}%</p><small>{s.status}{s.auto_applied?' · added to a blank field':''}</small></div>
        {s.status==='pending'&&<div className="uwi-live-actions"><button disabled={busy||mode==='demo'} onClick={()=>review(s,'approve')}>Apply</button><button disabled={busy} onClick={()=>review(s,'reject')}>Dismiss</button></div>}
      </div>)}
    </section>}
  </section>
  <section className="uwi-live-history">
    <div className="uwi-live-section-head"><div><p>04 / MEMORY & CONTINUITY</p><h2>Post-call and follow-up intelligence</h2></div><span><ShieldCheck size={14}/> Organization-private records</span></div>
    <div className="uwi-live-history-layout">
      <div className="uwi-live-history-list">{history.length?history.map(s=><button key={s.id} className={selectedReport?.id===s.id?'selected':''} onClick={()=>setSelectedReport(s)}><strong>{s.contact_label|| (s.mode==='demo'?'Demo call':'Unlinked call')}</strong><span>{s.mode} · {s.status} · {s.started_at?new Date(s.started_at).toLocaleString():''}</span></button>):<p className="uwi-live-empty">Completed recordings and their follow-up reports appear here.</p>}</div>
      <div className="uwi-live-report">{selectedReport?<div>
        <div className="uwi-live-report-header"><h3>{selectedReport.contact_label||'Conversation'} · report</h3><div className="uwi-live-actions"><button onClick={()=>download('insureiq-call-report.json',JSON.stringify({report:selectedReport.report,followup_report:selectedReport.followup_report},null,2),'application/json')}><Download size={14}/> Report</button><button onClick={()=>download('insureiq-full-transcript.txt',selectedReport.transcript||'')}><Download size={14}/> Transcript</button></div></div>
        {selectedReport.status!=="complete"&&<div className="uwi-live-actions"><button disabled={busy||!!active} onClick={()=>recover(selectedReport)}><Save size={14}/> Finalize saved transcript</button></div>}
        {selectedReport.error_message&&<p className="uwi-live-hint">Report note: {selectedReport.error_message}</p>}
        {selectedReport.report&&Object.keys(selectedReport.report).length?<div className="uwi-live-report-body">
          <div className="uwi-live-score-row"><div><small>Intent</small><strong>{selectedReport.report.intent_score??'—'}</strong></div><div><small>Quality</small><strong>{selectedReport.report.quality_score??'—'}</strong></div><div><small>Outcome</small><strong>{selectedReport.report.outcome||'—'}</strong></div></div>
          <p>{selectedReport.report.summary}</p>
          <h4>Multi-factor intent scoring</h4><div className="uwi-live-metrics">{Object.entries(selectedReport.report.intent_breakdown||{}).map(([name,value])=><div key={name}><span>{name.replaceAll('_',' ')}</span><strong>{value}/100</strong></div>)}</div>
          {['objections','buying_signals','hesitation_signals','client_questions','compliance_review','knowledge_gaps','coaching'].map(k=><div key={k} className="uwi-live-report-list"><h4>{k.replaceAll('_',' ')}</h4>{(selectedReport.report[k]||[]).length?<ul>{selectedReport.report[k].map((x,i)=><li key={i}>{String(x)}</li>)}</ul>:<p>No identified evidence</p>}</div>)}
          <h4>Follow-up brief</h4><p>{selectedReport.followup_report?.opening}</p>
          <p><strong>Next action:</strong> {selectedReport.followup_report?.next_best_action||'Not identified'}</p>
          {(selectedReport.followup_report?.questions||[]).map((q,i)=><p key={i}>• {q}</p>)}
        </div>:<p className="uwi-live-empty">A full transcript is retained. Analysis is pending or incomplete.</p>}
      </div>:<p className="uwi-live-empty">Select a previous session to see the complete report and a continuity brief for the next call.</p>}</div>
    </div>
  </section>
 </div>;
}

