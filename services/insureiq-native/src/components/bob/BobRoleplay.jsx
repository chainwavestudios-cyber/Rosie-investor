import {useEffect,useRef,useState} from 'react';
import {callFn} from '@/lib/api';
import {Headphones,Play,Send,Square,ShieldCheck,Download,Sparkles} from 'lucide-react';
const invoke=(action,p={})=>callFn('insureBobSimulator',{action,...p});
const err=e=>e?.response?.data?.error||e?.message||'BOB is unavailable';
const styles={field:'w-full p-2.5 rounded-md border border-border bg-background text-sm',btn:'border border-border rounded-md px-3 py-2 text-xs font-semibold'};
export default function BobRoleplay(){
 const [scenarios,setScenarios]=useState([]),[previous,setPrevious]=useState([]),[scenario,setScenario]=useState('life_discovery'),[difficulty,setDifficulty]=useState('intermediate');
 const [available,setAvailable]=useState(false);
 const [session,setSession]=useState(''),[history,setHistory]=useState([]),[status,setStatus]=useState(''),[message,setMessage]=useState('');
 const [hint,setHint]=useState(''),[progress,setProgress]=useState(''),[score,setScore]=useState(null),[working,setWorking]=useState(false),[error,setError]=useState(''),[note,setNote]=useState('');
 const scroll=useRef(null);
 const load=async()=>{try{const r=await invoke('list');setScenarios(r.scenarios||[]);setPrevious(r.sessions||[]);setAvailable(r.available===true);if(r.available===false)setNote(r.message)}catch(e){setError(err(e))}};
 useEffect(()=>{load()},[]);
 useEffect(()=>{scroll.current?.scrollTo({top:scroll.current.scrollHeight,behavior:'smooth'})},[history.length]);
 const start=async()=>{
  setWorking(true);setError('');setNote('');
  try{const r=await invoke('start',{scenario_id:scenario,difficulty});setSession(r.session_id);setHistory(r.history);setStatus('active');setScore(null);setHint('');setProgress('');setMessage('');await load()}
  catch(e){setError(err(e))}finally{setWorking(false)}
 };
 const resume=async id=>{
  setWorking(true);setError('');
  try{const r=await invoke('view',{session_id:id});setSession(id);setHistory(r.history||[]);setScore(r.score||null);setStatus(r.status||'active')}
  catch(e){setError(err(e))}finally{setWorking(false)}
 };
 const turn=async()=>{
  if(!message.trim()||working||status!=='active')return;
  setWorking(true);setError('');
  const text=message;
  try{const r=await invoke('turn',{session_id:session,message:text,message_key:crypto.randomUUID().replace(/-/g,'')});
   setHistory(r.history||[]);setHint(r.coach_hint||'');setProgress(r.progress||'');setMessage('')}
  catch(e){setError(err(e))}finally{setWorking(false)}
 };
 const finish=async()=>{
  if(!session)return;
  setWorking(true);setError('');
  try{const r=await invoke('finish',{session_id:session});setScore(r.score||null);setStatus(r.analysis_pending?'analysis_pending':'complete');setNote(r.note||'Practice saved.');await load()}
  catch(e){setError(err(e))}finally{setWorking(false)}
 };
 const exportTranscript=()=>{
  const text=history.map(x=>(x.role==='customer'?'Customer':'Agent')+': '+x.text).join('\n\n');
  const url=URL.createObjectURL(new Blob([text],{type:'text/plain'}));const a=document.createElement('a');a.href=url;a.download='insureiq-bob-training.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)
 };
 return <div className="space-y-4">
  <div className="flex items-center justify-between gap-3 flex-wrap"><div><p className="text-xs text-muted-foreground uppercase tracking-widest">BOB · Training University</p><h2 className="text-xl font-semibold mt-2">Live conversation practice</h2><p className="text-xs text-muted-foreground mt-2">Train privately against realistic fictional customers before speaking with real policyholders. Training scores are educational, not insurance compliance approval.</p></div><ShieldCheck className="text-emerald-600" size={25}/></div>
  {error&&<div role="alert" className="border border-rose-400/30 rounded-md px-4 py-3 text-xs text-rose-500">{error}</div>}
  {note&&<p role="status" className="text-xs border border-border rounded p-3">{note}</p>}
  <div className="flex gap-3 flex-wrap items-end border border-border rounded-lg p-3">
   <label className="text-xs flex-1 min-w-[190px]">Scenario<select value={scenario} disabled={working||status==='active'} onChange={e=>setScenario(e.target.value)} className={styles.field+' mt-1'}>{scenarios.length?scenarios.map(x=><option value={x.id} key={x.id}>{x.label}</option>):<option value="life_discovery">Life insurance · discovery</option>}</select></label>
   <label className="text-xs min-w-[150px]">Difficulty<select value={difficulty} disabled={working||status==='active'} onChange={e=>setDifficulty(e.target.value)} className={styles.field+' mt-1'}>{['beginner','intermediate','advanced'].map(x=><option key={x}>{x}</option>)}</select></label>
   <button disabled={working||!available} onClick={start} className="rounded-md bg-emerald-700 px-4 py-3 text-white text-xs font-semibold flex gap-2 items-center"><Play size={14}/> {session?'New practice':'Start practice'}</button>
   {session&&<button className={styles.btn} disabled={working||status!=='active'} onClick={finish}><Square size={13} className="inline mr-2"/> Finish & score</button>}
  </div>
  <div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(250px,.65fr)]">
    <section className="border border-border rounded-lg overflow-hidden flex flex-col min-h-[400px]">
     <header className="flex items-center justify-between gap-2 px-4 py-3 border-b border-border"><strong className="text-xs flex items-center gap-2"><Headphones size={15}/> {session?'Fictional customer live chat':'Practice room'}</strong><span className="text-[11px] text-muted-foreground">{status||'Choose a scenario'}</span></header>
     <div ref={scroll} className="flex-1 px-4 py-5 max-h-[550px] min-h-64 overflow-y-auto space-y-4">
      {history.length?history.map((m,i)=><div key={i} className={'flex '+(m.role==='agent'?'justify-end':'justify-start')}><div className={'max-w-[85%] rounded-xl px-4 py-3 border '+(m.role==='agent'?'bg-emerald-700 text-white border-emerald-700':'border-border bg-card')}><span className="block text-[10px] uppercase tracking-wider opacity-65 mb-2">{m.role==='agent'?'Your response':'BOB · customer'}</span><p className="text-sm whitespace-pre-wrap leading-relaxed">{m.text}</p></div></div>):
       <p className="text-xs text-muted-foreground text-center mt-16">Select a scenario and start to practice an insurance conversation.</p>}
     </div>
     <div className="border-t border-border p-3 flex gap-2 items-end"><textarea rows={3} placeholder="Speak as the agent. What would you say next?" className={styles.field+' flex-1 resize-y'} value={message} onChange={e=>setMessage(e.target.value)} disabled={working||status!=='active'} onKeyDown={e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();turn()}}}/><button onClick={turn} disabled={!message.trim()||working||status!=='active'} className="bg-emerald-700 text-white rounded-md p-3"><Send size={18}/></button></div>
    </section>
    <aside className="space-y-4">
     <section className="border border-border rounded-lg p-4"><h3 className="font-semibold text-sm flex items-center gap-2"><Sparkles size={15}/> Coaching notes</h3><p className="text-xs text-muted-foreground mt-3 leading-relaxed">{hint||'BOB will offer a short coaching hint after each exchange.'}</p>{progress&&<p className="text-xs mt-3 border-t border-border pt-3">{progress}</p>}</section>
     {score?<section className="border border-border rounded-lg p-4"><p className="text-xs uppercase tracking-wider text-muted-foreground">Training score</p><strong className="text-3xl block mt-1">{score.overall_score??'—'}/100</strong>{['rapport','needs_discovery','accuracy_and_caution','objection_handling','closing_and_next_step'].map(k=><div key={k} className="text-xs flex justify-between gap-2 border-t border-border py-2"><span>{k.replaceAll('_',' ')}</span><strong>{score[k]??'—'}</strong></div>)}<p className="text-xs mt-3 font-semibold">Improve next</p>{(score.improvements||[]).slice(0,4).map((x,i)=><p key={i} className="text-xs mt-2">{x}</p>)}</section>:null}
     {session&&<button className={styles.btn+' flex items-center gap-2'} onClick={exportTranscript}><Download size={14}/> Export practice transcript</button>}
     {previous.length>0&&<section className="border border-border rounded-lg p-4"><h3 className="text-sm font-semibold">Previous practice sessions</h3><div className="max-h-52 overflow-y-auto mt-2 space-y-2">{previous.slice(0,10).map(x=><button key={x.id} onClick={()=>resume(x.id)} className="block text-left w-full text-xs border-b border-border py-2">{scenarios.find(v=>v.id===x.scenario_id)?.label||x.scenario_id}<small className="block text-muted-foreground mt-1">{x.status} · {x.turn_count||0} turns</small></button>)}</div></section>}
    </aside>
  </div>
 </div>
}
