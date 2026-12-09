import {useCallback,useEffect,useRef,useState} from 'react';
import {callFn} from '@/lib/api';
import {CheckCircle2,FilePlus,History,Send,ShieldCheck,SlidersHorizontal,LockKeyhole,RefreshCw} from 'lucide-react';
const invoke=(action,body={})=>callFn('insureBobScenarioStudio',{action,...body});
const err=e=>e?.response?.data?.error||e?.message||'Scenario service unavailable';
const EXAMPLES=[
 'Create a difficult annuity prospect, age 64, worried about surrender charges and liquidity.',
 'Make the customer more skeptical and sensitive to high-pressure sales tactics.',
 'Add a daughter who participates in major financial decisions.',
 'Reveal an existing deferred annuity only after the trainee asks about previous contracts.'
];
const TITLES={life:'Life insurance',annuity:'Annuities',single_premium_life:'Single-premium life',senior_health:'Senior health care',general_insurance:'General insurance'};
const riskLabels={skepticism:'Skepticism',resistance:'Resistance',objection_frequency:'Objection frequency',time_pressure:'Time pressure',emotional_volatility:'Emotional volatility',product_knowledge:'Product knowledge',interruption:'Interruptions',disclosure_willingness:'Willingness to share'};
export default function BobScenarioStudio(){
 const [catalog,setCatalog]=useState([]),[canManage,setCanManage]=useState(false);
 const [selected,setSelected]=useState(''),[current,setCurrent]=useState(null),[history,setHistory]=useState([]);
 const [versions,setVersions]=useState([]),[message,setMessage]=useState('');
 const [busy,setBusy]=useState(''),[error,setError]=useState(''),[note,setNote]=useState(''),[review,setReview]=useState(false);
 const end=useRef(null);
 const list=useCallback(async()=>{try{const r=await invoke('list');setCatalog(r.scenarios||[]);setCanManage(r.canManage===true)}
 catch(e){setError(err(e))}},[]);
 useEffect(()=>{list()},[list]);
 useEffect(()=>{end.current?.scrollIntoView({behavior:'smooth',block:'nearest'})},[history.length]);
 const open=async id=>{
  if(!id){setSelected('');setCurrent(null);setHistory([]);setVersions([]);setReview(false);setNote('');return}
  setBusy('load');setError('');
  try{const r=await invoke('get',{scenario_id:id});
   setSelected(id);setCurrent({...r.scenario,status:r.status,version:r.version});
   setHistory(r.conversation||[]);setVersions(r.versions||[]);setReview(false);setNote('')}
  catch(e){setError(err(e))}finally{setBusy('')}
 };
 const send=async(text=message)=>{
  const value=String(text||'').trim();if(value.length<8||!canManage||busy)return;
  setBusy('chat');setError('');setNote('');
  try{const r=await invoke('chat',{scenario_id:selected||undefined,message:value});
   setSelected(r.scenario_id);setCurrent({...r.scenario,status:r.status,version:r.version});
   setHistory(r.conversation||[]);setMessage('');setReview(false);await list()}
  catch(e){setError(err(e))}finally{setBusy('')}
 };
 const publish=async()=>{
  if(!selected||!review||!canManage)return;setBusy('publish');setError('');
  try{await invoke('publish',{scenario_id:selected,review_confirmed:true});setReview(false);setNote('Scenario published to your agency’s BOB training library. It will appear in Voice Practice after reentering the room.');await open(selected);await list()}
  catch(e){setError(err(e))}finally{setBusy('')}
 };
 const archive=async()=>{
  if(!selected||!canManage)return;setBusy('archive');setError('');
  try{await invoke('archive',{scenario_id:selected});await open('');await list();setNote('Scenario archived. Existing version-pinned training sessions remain unchanged.')}
  catch(e){setError(err(e))}finally{setBusy('')}
 };
 return <div style={{display:'grid',gap:16}}>
  <header className="iu-workbar">
   <div><div className="iu-eyebrow">YOUR BROKERAGE · TRAINING DESIGN</div><h1 className="iu-section-title" style={{marginTop:7}}>AI Scenario Designer</h1><p className="iu-subtext" style={{marginTop:8}}>Build realistic insurance customer characters by chatting with AI, review their behavior controls, and publish only after approval.</p></div>
   <button className="iu-btn" onClick={list} disabled={!!busy}><RefreshCw size={14}/> Refresh library</button>
  </header>
  {error&&<div className="iu-inline-error" role="alert">{error}</div>}
  {note&&<div className="iu-quote" role="status">{note}</div>}
  <div className="iu-studio-grid">
   <aside className="iu-card" style={{padding:15,display:'flex',flexDirection:'column',gap:11}}>
    <div className="iu-panel-head"><strong className="iu-panel-title">Agency scenario library</strong><span className="iu-chip">{catalog.length}</span></div>
    {canManage&&<button className="iu-btn primary" onClick={()=>open('')}><FilePlus size={14}/> New AI scenario</button>}
    <div style={{display:'grid',gap:7}}>
     {catalog.map(x=><button key={x.id} className={'iu-guide-step'+(selected===x.id?' active':'')} onClick={()=>open(x.id)} style={{display:'block'}}>
      <span style={{display:'block',fontWeight:710}}>{x.title}</span><span className="iu-subtext">{TITLES[x.product_category]||'Insurance'} · v{x.current_version}</span>
      <span className="iu-eyebrow" style={{display:'block',marginTop:6,color:x.status==='published'?'var(--iu-green)':'var(--iu-gold)'}}>{x.status}</span>
     </button>)}
     {!catalog.length&&<div className="iu-empty">No agency scenarios have been published yet.</div>}
    </div>
   </aside>
   <section className="iu-card" style={{display:'flex',flexDirection:'column',minHeight:520,padding:0}}>
    <header className="iu-panel-head" style={{padding:16,borderBottom:'1px solid var(--iu-border)'}}>
     <div><div className="iu-eyebrow">AI DESIGN CONVERSATION</div><div className="iu-panel-title" style={{marginTop:4}}>{current?.title||'Create your first custom persona'}</div></div>
     {current&&<span className="iu-chip">Version {current.version}</span>}
    </header>
    <div className="iu-scroll" style={{flex:1,display:'flex',flexDirection:'column',gap:12,padding:18,maxHeight:510}}>
     {!history.length?<><p className="iu-lede">Describe your ideal simulated customer. BOB will propose a structured persona with difficulty settings, hidden concerns, objectives, and an opening line.</p>
      <div className="iu-eyebrow">TRY AN EXAMPLE</div>
      {EXAMPLES.map((x,i)=><button key={i} className="iu-event" style={{textAlign:'left'}} onClick={()=>setMessage(x)}>{x}</button>)}</>:
      history.map((x,i)=><div key={i} className={'iu-transcript-msg '+(x.role==='manager'?'agent':'customer')} style={{alignSelf:x.role==='manager'?'flex-end':'flex-start',maxWidth:'90%'}}>
       <div className="iu-msg-label">{x.role==='manager'?'Manager':'Scenario designer'}</div>{x.text}
      </div>)}
     <div ref={end}/>
    </div>
    {canManage?<div style={{padding:15,borderTop:'1px solid var(--iu-border)',display:'flex',gap:9,alignItems:'flex-end'}}>
      <textarea className="iu-field" rows={3} style={{resize:'vertical',flex:1}} value={message} onChange={e=>setMessage(e.target.value)}
       disabled={!!busy||current?.status==='published'} placeholder={current?.status==='published'?'Published scenarios are locked. Start a new draft for revisions.':'Describe a scenario or tell BOB what to change…'}
       onKeyDown={e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();send()}}}/>
      <button className="iu-btn primary" disabled={!!busy||message.trim().length<8||current?.status==='published'} onClick={()=>send()}>
       <Send size={14}/>{busy==='chat'?'Designing…':'Send'}
      </button>
     </div>:<div className="iu-empty"><LockKeyhole size={15} style={{display:'inline',marginRight:8}}/>Only authorized agency training managers can design and publish scenarios.</div>}
   </section>
   <aside className="iu-card" style={{display:'flex',flexDirection:'column',gap:13,padding:16}}>
    <div className="iu-panel-head"><strong className="iu-panel-title">Scenario blueprint</strong><SlidersHorizontal size={16} color="var(--iu-green)"/></div>
    {current?<>
     <span className="iu-chip good">{TITLES[current.product_category]||current.product_category}</span>
     <h3 style={{fontWeight:760,fontSize:17}}>{current.persona?.name||'Fictional customer'}</h3>
     <p className="iu-subtext">{current.description}</p>
     {[['Age range',current.persona?.age_range],['Occupation',current.persona?.occupation],['Family',current.persona?.family],['Main concern',current.persona?.main_concern]].map(([k,v])=><div key={k} style={{borderBottom:'1px solid var(--iu-border)',paddingBottom:8}}><div className="iu-eyebrow">{k}</div><p className="iu-training-text">{v||'Not specified'}</p></div>)}
     <div className="iu-eyebrow">Behavior settings · 1–10</div>
     <div style={{display:'grid',gap:10}}>
      {Object.entries(riskLabels).map(([k,label])=><div key={k}><div className="iu-panel-head" style={{fontSize:10}}><span>{label}</span><b>{current.difficulty?.[k]??'—'}</b></div>
       <div style={{height:4,borderRadius:7,background:'var(--iu-card2)',overflow:'hidden',marginTop:4}}>
        <div style={{width:Math.min(100,Math.max(0,Number(current.difficulty?.[k]||0)*10))+'%',height:'100%',background:'var(--iu-teal)'}}/>
       </div>
      </div>)}
     </div>
     <div className="iu-eyebrow">Training objectives</div>
     {(current.objectives||[]).map((v,i)=><p key={i} className="iu-subtext">• {v}</p>)}
     <div className="iu-eyebrow">Hidden customer concerns</div>
     {(current.persona?.hidden_concerns||[]).map((v,i)=><p key={i} className="iu-subtext">• {v}</p>)}
     {canManage&&current.status==='draft'&&<div style={{display:'grid',gap:10,borderTop:'1px solid var(--iu-border)',paddingTop:12}}>
      <label style={{display:'flex',alignItems:'start',gap:8,fontSize:11,lineHeight:1.5}}>
       <input type="checkbox" checked={review} onChange={e=>setReview(e.target.checked)}/>
       I reviewed this fictional scenario for the agency's training program.
      </label>
      <button className="iu-btn primary" disabled={!review||!!busy||!(current.objectives||[]).length} onClick={publish}><ShieldCheck size={14}/> Publish approved scenario</button>
      <button className="iu-btn sm" disabled={!!busy} onClick={archive}>Archive draft</button>
     </div>}
     {current.status==='published'&&<div className="iu-quote"><CheckCircle2 size={14} style={{display:'inline',marginRight:6}}/>Published to agency Voice Practice. Existing sessions keep their original version.</div>}
     {versions.length>0&&<div style={{borderTop:'1px solid var(--iu-border)',paddingTop:12}}><div className="iu-eyebrow"><History size={13} style={{display:'inline',marginRight:5}}/>Version history</div>
      {versions.slice(0,6).map(x=><div key={x.id} className="iu-row-item" style={{fontSize:11}}><span>v{x.version}</span><span className="iu-subtext">{String(x.created_at||'').slice(0,10)}</span></div>)}</div>}
    </>:<div className="iu-empty">Scenario details, difficulty controls, hidden concerns, and version history appear here as you work with the AI.</div>}
   </aside>
  </div>
  <p className="iu-subtext">Approval is for internal training content only, not insurance product certification or regulatory compliance. Real carrier facts must still come from separately approved InsureIQ knowledge sources.</p>
 </div>;
}
