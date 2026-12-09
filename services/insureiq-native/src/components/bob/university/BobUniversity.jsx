import {useCallback,useEffect,useRef,useState} from 'react';
import {base44} from '@/api/base44Client';
import {callFn} from '@/lib/api';
import {
 Activity,AudioLines,BookOpen,BrainCircuit,Check,ChevronRight,ClipboardCheck,
 FileText,GraduationCap,Headphones,LayoutDashboard,LayoutGrid,Maximize2,MessageSquareText,Plus,RefreshCw,Save,Search,ShieldCheck,
 Sparkles,Sun,Moon,X,ArrowUpRight,Target,Users
} from 'lucide-react';
import BobVoiceRoom from '@/components/bob/BobVoiceRoom';
import BobRoleplay from '@/components/bob/BobRoleplay';
import CoachPanel from '@/components/bob/CoachPanel';
import AskPanel from '@/components/bob/AskPanel';
import UniversityFloatWindow from './UniversityFloatWindow';
import BobScenarioStudio from './BobScenarioStudio';
import BobManagerConsole from './BobManagerConsole';
import './bob-university.css';

const load=(a,p={})=>callFn('insureBobUniversityWorkspace',{action:a,...p});
const tools=(a,p={})=>callFn('insureBobUniversityAI',{action:a,...p});
const explain=e=>e?.response?.data?.error||e?.message||'Unable to complete that action.';
/** @type {{section:string,items:Array<[string,string,any]>}[]} */
const MENU=[
 {section:'UNIVERSITY',items:[['dashboard','Overview',LayoutDashboard],['training','Live training room',Headphones],['text','Text simulation',MessageSquareText]]},
 {section:'BUILD & LEARN',items:[['scenarios','AI scenario designer',Sparkles],['scripts','AI script studio',FileText],['knowledge','Knowledge Q&A',BookOpen],['callcoach','Existing call coach',BrainCircuit]]},
 {section:'TEAM & MANAGEMENT',items:[['management','Training management',Users]]}
];
const GUIDES={
 life_discovery:{product:'Life insurance',label:'Protection discovery',sections:[
  ['Introduction','Ask permission to explore their reasons for reviewing coverage.','What prompted you to think about life insurance now?'],
  ['Household','Explore dependents, existing coverage and desired beneficiaries without collecting sensitive identifiers.','Who would you most want to protect financially?'],
  ['Objectives','Clarify desired protection, budgeting comfort and decision horizon.','What would you most want a policy to accomplish?'],
  ['Product understanding','Discuss term and permanent coverage at a conceptual level. Refer product-specific terms to approved material.','Would it help to compare types of coverage in plain language?'],
  ['Next step','Summarize needs and offer an authorized licensed producer review.','Would you like to review your options with a licensed producer?']
 ]},
 annuity_review:{product:'Annuities',label:'Retirement discovery',sections:[
  ['Retirement priorities','Learn intended outcomes, retirement horizon and the purpose of these funds.','What income concerns are most important to you in retirement?'],
  ['Liquidity','Ask about access to funds and potential unexpected needs.','How much flexibility would you need to access this money?'],
  ['Existing arrangements','Discover existing investments or annuity contracts without recommending replacements.','Are there accounts or contracts that you are already relying on?'],
  ['Understand limitations','Explain that contracts, riders, surrender provisions and guarantees need verified carrier documents.','Which product tradeoffs would you want explained first?'],
  ['Authorized review','Escalate product-specific suitability questions to authorized personnel.','Can we schedule a licensed review of the relevant details?']
 ]},
 final_expense:{product:'Senior life insurance',label:'Final expense discovery',sections:[
  ['Permission','Introduce the purpose clearly and respect concerns about privacy.','Would it be alright if I asked a few general planning questions?'],
  ['Goals','Clarify intended expenses, family priorities and beneficiary concerns.','What would you most want your family to have covered?'],
  ['Existing coverage','Understand whether they already have a policy.','Have you arranged any coverage for this purpose?'],
  ['Questions','Acknowledge health, price or eligibility questions without claiming approval.','What would you need clarified to feel comfortable exploring options?'],
  ['Follow-up','Identify next steps for an authorized producer.','Would reviewing approved information with an agent help?']
 ]},
 objection_close:{product:'Insurance objections',label:'Price and trust',sections:[
  ['Acknowledge','Validate concerns without defensive or high-pressure language.','I understand the concern. What feels most difficult about the cost?'],
  ['Explore','Discover whether the objection is budget, trust, timing or product fit.','Is the monthly amount the main issue, or is something else holding you back?'],
  ['Clarify','Offer approved factual materials; avoid invented premium examples.','Would it help if we reviewed the actual policy documents?'],
  ['Respect choice','Give the fictional customer a safe option to decline or continue.','Would you prefer to revisit this later?']
 ]},
 referral_handoff:{product:'Licensed producer handoff',label:'Referral handoff',sections:[
  ['Identify role','Be transparent about the trainee or appointment-setter role.','Let me explain my role before we continue.'],
  ['Understand need','Ask only appropriate discovery questions for the trainee role.','What would you like the licensed producer to know?'],
  ['Handoff','Summarize needs accurately, without offering regulated recommendations.','Would you like me to arrange a conversation with an authorized producer?'],
  ['Confirm','Reiterate what a simulated handoff means in training.','Shall we practice the introduction for the handoff?']
 ]}
};
const DEFAULT_PANES={
 script:{open:true,floating:false,minimized:false,rect:{x:65,y:120,w:370,h:620}},
 assistant:{open:true,floating:false,minimized:false,rect:{x:680,y:115,w:430,h:610}},
 transcript:{open:true,floating:false,minimized:false,rect:{x:810,y:160,w:380,h:530}}
};
/** @type {any} */
const DEFAULT_LAYOUT={version:2,mode:'standard',panes:DEFAULT_PANES};
const n=(v,f=0)=>Number.isFinite(Number(v))?Number(v):f;

function Signal({active=false}){
 return <span className={'iu-signal'+(active?' active':'')} aria-label={active?'Speaking activity':'Standing by'}>{Array.from({length:15},(_,i)=><i key={i}/>)}</span>
}
function TimeCounter({active}){
 const [seconds,setSeconds]=useState(0);
 useEffect(()=>{if(!active){setSeconds(0);return}
  const id=setInterval(()=>setSeconds(s=>s+1),1000);return()=>clearInterval(id)},[active]);
 return <span style={{fontVariantNumeric:'tabular-nums',fontSize:11,color:'var(--iu-sub)'}}>{String(Math.floor(seconds/60)).padStart(2,'0')}:{String(seconds%60).padStart(2,'0')}</span>
}
function ScriptPane({scenario='life_discovery',scripts=[],onEdit}){
 const guide=GUIDES[scenario]||GUIDES.life_discovery;
 const [step,setStep]=useState(0);
 const [selectedScript,setSelectedScript]=useState('');
 const [done,setDone]=useState({});
 useEffect(()=>{setStep(0);setDone({})},[scenario]);
 const chosen=scripts.find(x=>x.id===selectedScript);
 return <div style={{padding:13,display:'grid',gap:13}}>
  <div className="iu-chip good"><BookOpen size={12}/> {guide.product}</div>
  <div>
   <div className="iu-eyebrow">Interactive talk track</div>
   <h3 style={{fontSize:15,fontWeight:760,marginTop:5}}>{guide.label}</h3>
   <p className="iu-subtext" style={{marginTop:5}}>Educational training guide — verify carrier and product-specific details in your approved library.</p>
  </div>
  {scripts.length>0&&<label><span className="iu-field-label">My saved script</span>
   <select value={selectedScript} onChange={e=>setSelectedScript(e.target.value)} className="iu-field">
    <option value="">Built-in guided script</option>
    {scripts.map(s=><option key={s.id} value={s.id}>{s.title}</option>)}
   </select>
  </label>}
  {chosen?<><div className="iu-training-text">{chosen.body}</div><button className="iu-btn sm" onClick={onEdit}><FileText size={12}/> Edit script in Studio</button></>:
   <>
    <div style={{display:'flex',flexDirection:'column',gap:6}}>
     {guide.sections.map(([title],i)=><button key={i} type="button" onClick={()=>setStep(i)} className={'iu-guide-step'+(step===i?' active':'')}>
      <span className="index">{String(i+1).padStart(2,'0')}</span><span style={{flex:1}}>{title}</span>
      {done[i]?<Check size={13}/>:<ChevronRight size={13}/>}
     </button>)}
    </div>
    <div className="iu-quote">
      <div className="iu-eyebrow" style={{marginBottom:7}}>Coaching objective</div>
      {guide.sections[step][1]}
    </div>
    <div><div className="iu-eyebrow" style={{marginBottom:7}}>Question to practice</div><p className="iu-training-text">{guide.sections[step][2]}</p></div>
    <button type="button" className="iu-btn sm" onClick={()=>setDone(v=>({...v,[step]:!v[step]}))}>
      <ClipboardCheck size={13}/>{done[step]?'Mark for additional practice':'Mark stage practiced'}
    </button>
   </>}
 </div>
}
function AssistantPane({voiceState,history,openQa=false}){
 const [tab,setTab]=useState(openQa?'qa':'coach'),[question,setQuestion]=useState(''),[qa,setQa]=useState(null);
 const [analysis,setAnalysis]=useState(null),[busy,setBusy]=useState(''),[error,setError]=useState(''),[auto,setAuto]=useState(false),[autoQa,setAutoQa]=useState(false);
 const lastAuto=useRef(0),lastQa=useRef(''),lastQaAt=useRef(0);
 const review=useCallback(async()=>{
  if(!voiceState.sessionId)return;
  setBusy('analyze');setError('');
  try{const r=await tools('analyze',{session_id:voiceState.sessionId});setAnalysis(r.analysis||null)}
  catch(e){setError(explain(e))}finally{setBusy('')}
 },[voiceState.sessionId]);
 const ask=async()=>{
  if(question.trim().length<5)return;setBusy('ask');setError('');
  try{setQa(await tools('ask',{question:question.trim()}))}
  catch(e){setError(explain(e))}finally{setBusy('')}
 };
 const agentTurns=history.filter(x=>x.role==='agent').length;
 useEffect(()=>{
  if(!autoQa||voiceState.phase!=='active'||!voiceState.sessionId||busy)return;
  const last=history[history.length-1];
  if(!last||last.role!=='customer'||!/\?|^(how|what|why|can|could|would|when|where|which|is|are|do)\b/i.test(String(last.text||'')))return;
  const key=voiceState.sessionId+':'+history.length;
  if(lastQa.current===key||Date.now()-lastQaAt.current<14000)return;
  const id=setTimeout(async()=>{
   lastQa.current=key;lastQaAt.current=Date.now();setQuestion(String(last.text||'').slice(0,800));setBusy('ask');setError('');
   try{setQa(await tools('ask',{question:String(last.text||'').slice(0,800)}));setTab('qa')}
   catch(e){setError(explain(e))}finally{setBusy('')}
  },2400);
  return()=>clearTimeout(id);
 },[autoQa,voiceState.phase,voiceState.sessionId,history,busy]);
 useEffect(()=>{
  if(!auto||voiceState.phase!=='active'||!voiceState.sessionId||agentTurns<2||agentTurns%2||agentTurns===lastAuto.current)return;
  const id=setTimeout(()=>{lastAuto.current=agentTurns;review()},2900);
  return()=>clearTimeout(id);
 },[auto,voiceState.phase,voiceState.sessionId,agentTurns,review]);
 const categories=[
  ['coach','Coach'],['qa','Knowledge Q&A'],['objections','Objections'],
  ['intent','Intent'],['compliance','Learning alerts'],['profile','Customer profile']
 ];
 const events=analysis||{};
 return <div>
  <div className="iu-tool-tabs">{categories.map(([id,label])=><button key={id} onClick={()=>setTab(id)}
   className={'iu-tool-tab'+(tab===id?' active':'')}>{label}</button>)}</div>
  <div className="iu-tool-content">
   {error&&<div className="iu-inline-error" role="alert">{error}</div>}
   {tab==='qa'?<>
    <p className="iu-subtext">Ask from this agency's approved sources. Results include the exact source and review status; unsupported questions are flagged.</p>
    <label style={{display:'flex',gap:8,alignItems:'center',fontSize:11,color:'var(--iu-sub)'}}><input type="checkbox" checked={autoQa} onChange={e=>setAutoQa(e.target.checked)}/> Automatically look up fictional customer questions (metered AI)</label>
    <textarea className="iu-field" style={{minHeight:100,resize:'vertical'}} placeholder="What documents support an annuity liquidity discussion?" value={question} onChange={e=>setQuestion(e.target.value)}/>
    <button className="iu-btn primary sm" disabled={busy!==''||question.trim().length<5} onClick={ask}><Search size={13}/> {busy==='ask'?'Checking sources…':'Ask approved knowledge'}</button>
    {qa&&<div className="iu-event">
     <div className="iu-eyebrow">{qa.covered?'Source-grounded answer':'Needs review'}</div>
     <p className="iu-training-text">{qa.answer}</p>
     {(qa.sources||[]).map(s=><div key={s.id} className="iu-row-item" style={{display:'block',padding:'8px 0'}}>
       <b>{s.title}</b><div className="iu-subtext">{[s.carrier,s.product,s.authority,s.version?'v'+s.version:''].filter(Boolean).join(' · ')}</div>
      </div>)}
    </div>}
   </>:<>
    <div className="iu-panel-head"><div><div className="iu-eyebrow">Live training insights</div><p className="iu-subtext" style={{marginTop:4}}>Based on this practice session's saved transcript.</p></div>
     <button className="iu-btn sm" disabled={busy!==''||!voiceState.sessionId||agentTurns===0} onClick={review}><RefreshCw size={12}/> {busy==='analyze'?'Reviewing…':'Analyze'}</button>
    </div>
    <label style={{display:'flex',gap:8,alignItems:'center',fontSize:11,color:'var(--iu-sub)'}}>
     <input type="checkbox" checked={auto} onChange={e=>setAuto(e.target.checked)}/> Auto-coach every 2 trainee turns (AI metered)
    </label>
    {!analysis?<div className="iu-empty">Start a practice conversation, then select Analyze to generate evidence-based coaching, objection detection, intent estimates, or a structured fictional customer profile.</div>:
     <>
      {tab==='coach'&&<><p className="iu-subtext">{events.summary}</p>
       {(events.coach||[]).length?(events.coach||[]).map((x,i)=><div key={i} className="iu-event"><span className="iu-eyebrow">Coaching opportunity {i+1}</span><div>{x.suggestion}</div>{x.quote&&<p className="iu-subtext" style={{marginTop:7}}>Evidence: “{x.quote}”</p>}</div>):<div className="iu-empty">No supported coaching observations yet.</div>}
       {events.next_step&&<div className="iu-quote">Next exercise: {events.next_step}</div>}
       </>}
      {tab==='objections'&&((events.objections||[]).length?(events.objections||[]).map((x,i)=><div key={i} className="iu-event"><span className="iu-eyebrow">{x.category||'Objection'}</span><p>{x.response}</p>{x.quote&&<p className="iu-subtext">Customer: “{x.quote}”</p>}</div>):<div className="iu-empty">No objection was substantiated by the transcript.</div>)}
      {tab==='intent'&&<div className="iu-event">{['interest','trust','hesitation','trend'].map(k=><div className="iu-row-item" key={k}><span style={{textTransform:'capitalize'}}>{k}</span><b>{events.intent?.[k]||'unknown'}</b></div>)}<p className="iu-subtext">AI estimate for fictional training only. {events.intent?.evidence||''}</p></div>}
      {tab==='compliance'&&((events.learning_alerts||[]).length?events.learning_alerts.map((x,i)=><div className="iu-event" key={i}><span className="iu-eyebrow">Possible learning review</span><p>{x.concern}</p>{x.quote&&<p className="iu-subtext">“{x.quote}”</p>}</div>):<div className="iu-empty">No transcript-backed learning alerts identified. This does not constitute regulatory approval.</div>)}
      {tab==='profile'&&<div style={{display:'grid',gap:9}}>
       {(events.profile?.stated_facts||[]).map((x,i)=><div className="iu-event" key={i}><span className="iu-eyebrow">Customer-stated fact</span>{x.fact}{x.quote&&<p className="iu-subtext">“{x.quote}”</p>}</div>)}
       {(events.profile?.inferences||[]).map((x,i)=><div className="iu-event" key={i}><span className="iu-eyebrow">Unverified inference</span>{x.hypothesis}</div>)}
       {!(events.profile?.stated_facts||[]).length&&!(events.profile?.inferences||[]).length&&<div className="iu-empty">No profile details supported by this simulation so far.</div>}
      </div>}
     </>}
   </>}
  </div>
 </div>;
}
function TranscriptPane({messages,phase}){
 return <div className="iu-transcript" aria-live="polite">
  <div className="iu-panel-head"><span className="iu-chip">{messages.length} live entries</span><span className={'iu-chip'+(phase==='active'?' good':'')}>{phase==='active'?'Listening to session':'Not connected'}</span></div>
  {messages.length?messages.map((m,i)=><div key={i} className={'iu-transcript-msg '+(m.role==='agent'?'agent':'customer')}><div className="iu-msg-label">{m.role==='agent'?'You · trainee':'BOB · fictional customer'}</div><div>{m.text}</div></div>):<div className="iu-empty">The live transcript appears here when you speak with BOB. No text from another organization is loaded.</div>}
 </div>
}
function ScriptStudio({scripts,onSaved}){
 const [selected,setSelected]=useState(''),[title,setTitle]=useState(''),[product,setProduct]=useState('Life insurance'),[body,setBody]=useState(''),[scenario,setScenario]=useState('First-time insurance inquiry'),[goal,setGoal]=useState('Ask clear, respectful discovery questions.');
 const [busy,setBusy]=useState(''),[error,setError]=useState(''),[notice,setNotice]=useState('');
 const pick=id=>{setSelected(id);const s=scripts.find(x=>x.id===id);setTitle(s?.title||'');setProduct(s?.product||'Life insurance');setBody(s?.body||'');};
 const generate=async()=>{setBusy('generate');setError('');setNotice('');try{
  const r=await tools('draftScript',{scenario,product,goal});setTitle(r.title);setBody(r.body);setSelected('');setNotice('AI draft created. Review accuracy before saving it to your private script library.');
 }catch(e){setError(explain(e))}finally{setBusy('')}};
 const save=async()=>{setBusy('save');setError('');try{const r=await load('saveScript',{script_id:selected||undefined,title,product,body,scenario_id:'custom'});setSelected(r.id);setNotice('Script saved to your private agency training workspace.');await onSaved()}
 catch(e){setError(explain(e))}finally{setBusy('')}};
 const remove=async()=>{if(!selected)return;setBusy('delete');setError('');try{await load('deleteScript',{script_id:selected});pick('');setNotice('Script removed.');await onSaved()}
 catch(e){setError(explain(e))}finally{setBusy('')}};
 return <div className="iu-script-grid">
  <div className="iu-card" style={{display:'flex',flexDirection:'column',gap:14}}>
   <div className="iu-eyebrow">Conversational writing assistant</div><h2 className="iu-section-title">Insurance script studio</h2>
   <p className="iu-subtext">Generate an editable educational script with an authorized AI provider. It will not silently invent carrier terms, premiums, or compliance approvals.</p>
   <label><span className="iu-field-label">Insurance product</span><select className="iu-field" value={product} onChange={e=>setProduct(e.target.value)}>{['Life insurance','Annuities','Single-premium life','Senior health care','Licensed producer handoff'].map(x=><option key={x}>{x}</option>)}</select></label>
   <label><span className="iu-field-label">Customer situation</span><textarea className="iu-field" rows={4} value={scenario} onChange={e=>setScenario(e.target.value)}/></label>
   <label><span className="iu-field-label">Training objective</span><textarea className="iu-field" rows={3} value={goal} onChange={e=>setGoal(e.target.value)}/></label>
   <button className="iu-btn primary" disabled={!!busy} onClick={generate}><Sparkles size={15}/>{busy==='generate'?'Writing…':'Generate a new draft'}</button>
   <hr style={{borderColor:'var(--iu-border)'}}/>
   <span className="iu-eyebrow">My saved scripts</span>
   <select className="iu-field" value={selected} onChange={e=>pick(e.target.value)}><option value="">New unsaved script</option>{scripts.map(s=><option key={s.id} value={s.id}>{s.title}</option>)}</select>
  </div>
  <div className="iu-card" style={{display:'flex',flexDirection:'column',gap:13}}>
   <div className="iu-panel-head"><h3 className="iu-panel-title">Editable training script</h3><span className="iu-chip"><ShieldCheck size={12}/> Private by organization</span></div>
   {error&&<div className="iu-inline-error">{error}</div>}{notice&&<div className="iu-quote">{notice}</div>}
   <label><span className="iu-field-label">Title</span><input className="iu-field" value={title} onChange={e=>setTitle(e.target.value)} placeholder="My annuity discovery script"/></label>
   <label><span className="iu-field-label">Script content</span><textarea className="iu-field" rows={22} style={{resize:'vertical',lineHeight:1.7}} value={body} onChange={e=>setBody(e.target.value)} placeholder="Use Generate or enter your own talk track..."/></label>
   <div style={{display:'flex',gap:8,justifyContent:'flex-end'}}><button className="iu-btn" disabled={!selected||!!busy} onClick={remove}><X size={14}/> Delete</button>
    <button className="iu-btn primary" disabled={!!busy||title.length<2||body.length<10} onClick={save}><Save size={14}/>{busy==='save'?'Saving…':'Save training script'}</button></div>
  </div>
 </div>;
}
export default function BobUniversity(){
 const [view,setView]=useState('dashboard'),[theme,setTheme]=useState(()=>{try{return localStorage.getItem('insureiq.bob.university.theme')||'dark'}catch{return 'dark'}});
 const [user,setUser]=useState(null),[agencyId,setAgencyId]=useState('');
 const [layout,setLayout]=useState(DEFAULT_LAYOUT),[loaded,setLoaded]=useState(false);
 const [scripts,setScripts]=useState([]),[recent,setRecent]=useState([]),[stats,setStats]=useState(null),[error,setError]=useState('');
 const [voiceState,setVoiceState]=useState({phase:'idle',sessionId:'',scenario:'life_discovery',agentSpeaking:false});
 const [messages,setMessages]=useState([]),[prospects,setProspects]=useState([]),[focused,setFocused]=useState('assistant');
 const lastPhase=useRef('idle');
 const refresh=useCallback(async()=>{
  try{const r=await load('load');setScripts(r.scripts||[]);setRecent(r.recent||[]);setStats(r.statistics||null);
   if(!loaded&&r.layout)setLayout(r.layout);setLoaded(true);setError('')}
  catch(e){setLoaded(true);setError(explain(e))}
 },[loaded]);
 useEffect(()=>{base44.auth.me().then(u=>{setUser(u);setAgencyId(u.agency_id||u.data?.agency_id||'')}).catch(()=>{});
  refresh();},[]);
 useEffect(()=>{if(!loaded||!agencyId)return;const id=setTimeout(()=>load('saveLayout',{layout}).catch(()=>{}),850);return()=>clearTimeout(id)},[layout,loaded,agencyId]);
 useEffect(()=>{try{localStorage.setItem('insureiq.bob.university.theme',theme)}catch{}},[theme]);
 const setPane=useCallback((id,update)=>setLayout(v=>({...v,panes:{...v.panes,[id]:{...v.panes[id],...update}}})),[]);
 const changeMode=mode=>setLayout(v=>({...v,mode,panes:Object.fromEntries(Object.entries(v.panes).map(([key,p])=>[key,{...p,open:mode==='script'?key!=='assistant':mode==='assisted'?key!=='script':true,floating:false,minimized:false}]))}));
 const onVoiceState=useCallback(next=>{setVoiceState(next);if(next.phase==='active'&&lastPhase.current!=='active'){setLayout(v=>({...v,panes:Object.fromEntries(Object.entries(v.panes).map(([k,p])=>[k,{...p,open:true,minimized:false}]))}));setMessages([])}lastPhase.current=next.phase},[]);
 const onTranscript=useCallback(m=>setMessages(v=>[...v,m].slice(-180)),[]);
 const navigate=id=>{
  if(voiceState.phase==='active'&&id!=='training'){setError('End the live training call before navigating away, to preserve the conversation.');return}
  setError('');setView(id);
 };
 useEffect(()=>{if(view!=='callcoach'&&view!=='knowledge')return;if(!agencyId)return;
  base44.entities.Prospect.filter({agency_id:agencyId},{sort:'-updated_date',limit:70}).then(r=>setProspects(r.items||[])).catch(()=>setProspects([]))},[view,agencyId]);
 const guide=GUIDES[voiceState.scenario]||GUIDES.life_discovery;
 const navTitle=MENU.flatMap(g=>g.items).find(x=>x[0]===view)?.[1]||'Overview';
 const paintPane=(id,content,title,icon)=>{
  const p=layout.panes?.[id]||DEFAULT_PANES[id];if(!p?.open)return <div className="iu-empty" style={{border:'1px dashed var(--iu-border)',borderRadius:12}}>The {title.toLowerCase()} panel is hidden. Reopen it using the toolbar above.</div>;
  return <UniversityFloatWindow id={id} title={title} icon={icon} visible={p.open}
   rect={p.rect} onRectChange={r=>setPane(id,{rect:r})} inline={!p.floating} theme={theme}
   minimized={p.minimized} onToggleMinimize={()=>setPane(id,{minimized:!p.minimized})}
   onToggleDock={()=>setPane(id,{floating:!p.floating,minimized:false})}
   onClose={()=>setPane(id,{open:false})}
   zIndex={30000+(['script','assistant','transcript'].indexOf(id)===['script','assistant','transcript'].indexOf(focused)?10:0)}
   onFocus={()=>setFocused(id)}>{content}</UniversityFloatWindow>
 };
 return <div className="iu-university" data-theme={theme}>
  <aside className="iu-nav">
   <div className="iu-brand"><div className="iu-brand-emblem"><GraduationCap size={22}/></div><div><div className="iu-brand-name">BOB University</div><div className="iu-eyebrow" style={{marginTop:4}}>INSUREIQ INTELLIGENCE</div></div></div>
   {MENU.map(group=><nav key={group.section} className="iu-nav-group" aria-label={group.section}>
    <div className="iu-nav-label iu-eyebrow">{group.section}</div>
    {group.items.map(([id,label,Icon])=><button key={id} className={'iu-nav-item'+(view===id?' active':'')} aria-current={view===id?'page':undefined} onClick={()=>navigate(id)}>
     <Icon size={16}/>{label}{id==='training'&&voiceState.phase==='active'&&<span className="iu-status-dot" style={{marginLeft:'auto'}}/>}
    </button>)}
   </nav>)}
   <div className="iu-nav-footer"><div className="iu-eyebrow">AGENCY PRIVATE</div><strong>Practice with confidence</strong><p>Sessions and scripts belong to your authorized InsureIQ workspace. Training scores do not certify insurance compliance.</p></div>
  </aside>
  <div className="iu-main">
   <header className="iu-topbar">
    <div className="iu-topbar-left"><span className="iu-breadcrumb">University / <b>{navTitle}</b></span></div>
    <div className="iu-topbar-right">
     <span className={'iu-status'+(voiceState.phase==='active'?' good':'')}><i className={'iu-status-dot'+(voiceState.phase==='active'?'':' off')}/>{voiceState.phase==='active'?'Voice session active':'Private training environment'}</span>
     <button className="iu-icon-btn" title={theme==='dark'?'Switch to light':'Switch to dark'} aria-label="Toggle training theme" onClick={()=>setTheme(v=>v==='dark'?'light':'dark')}>{theme==='dark'?<Sun size={16}/>:<Moon size={16}/>}</button>
     <span className="iu-chip"><Users size={12}/>{user?.full_name||user?.name||'Authorized trainee'}</span>
    </div>
   </header>
   <div className="iu-content">
    {error&&<div className="iu-inline-error" style={{marginBottom:14}} role="alert">{error}</div>}
    {view==='dashboard'&&<div style={{display:'grid',gap:16}}>
     <div className="iu-hero"><div className="iu-chip" style={{background:'rgba(104,219,192,.12)',borderColor:'rgba(104,219,192,.25)',color:'#9eead4'}}><Sparkles size={12}/> THE MODERN INSURANCE TRAINING UNIVERSITY</div>
      <h1 className="iu-display" style={{marginTop:18}}>Every conversation.<br/><span style={{color:'#80d8c4'}}>Better prepared.</span></h1>
      <p className="iu-lede" style={{color:'#c5d5dc',marginTop:14,maxWidth:520}}>Practice realistic insurance conversations with a live AI customer, private knowledge assistance, personalized scripts, and evidence-based coaching.</p>
      <div style={{display:'flex',gap:10,marginTop:22,flexWrap:'wrap'}}><button className="iu-btn primary" onClick={()=>navigate('training')}><Headphones size={15}/> Enter training room <ArrowUpRight size={13}/></button><button className="iu-btn" onClick={()=>navigate('scripts')}><FileText size={15}/> Create a script</button></div>
     </div>
     <div className="iu-grid4">
      {[[stats?.sessions??'—','Recent practice sessions',Headphones],[stats?.completed??'—','Completed reviews',ClipboardCheck],[stats?.average_score==null?'—':stats.average_score+'/100','Average scored practice',Target],[stats?.active??'—','Open practice sessions',Activity]].map(([v,label,Icon],i)=><div className="iu-stat" key={i}><div className="iu-panel-head"><div className="iu-eyebrow">{label}</div><Icon size={17} color="var(--iu-green)"/></div><b>{v}</b><small>{stats?.is_partial?'Last 40 sessions only':'From authorized training history'}</small></div>)}
     </div>
     <div className="iu-dashboard-bottom">
      <section className="iu-card"><div className="iu-panel-head"><h2 className="iu-panel-title">Your recent training</h2><button className="iu-btn sm" onClick={refresh}><RefreshCw size={12}/> Refresh</button></div>
       {recent.length?recent.slice(0,6).map(r=><div className="iu-row-item" key={r.id}><div><div style={{fontSize:12,fontWeight:700}}>{GUIDES[r.scenario_id]?.label||r.scenario_id}</div><div className="iu-subtext">{r.difficulty||'Standard'} · {r.turn_count||0} trainee turns · {String(r.created_at||'').slice(0,10)}</div></div><span className="iu-chip">{r.status}</span></div>):<div className="iu-empty">No completed training history yet. Your practice results will appear here after you start.</div>}
      </section>
      <section className="iu-card"><div className="iu-panel-title">Recommended practice</div><p className="iu-subtext" style={{marginTop:10}}>Choose a product area and rehearse discovery questions, objections, and safe next steps.</p>
       {Object.entries(GUIDES).slice(0,4).map(([id,g])=><button onClick={()=>navigate('training')} className="iu-row-item" style={{width:'100%',textAlign:'left',fontSize:12}} key={id}><span>{g.label}</span><ChevronRight size={14}/></button>)}
       <p className="iu-subtext" style={{marginTop:7}}>Exercises are suggestions, not inferred proficiency scores.</p>
      </section>
     </div>
    </div>}
    {view==='training'&&<div>
     <div className="iu-workbar">
      <div><div className="iu-eyebrow">THE LIVE SIMULATION WORKBENCH</div><h1 className="iu-section-title" style={{marginTop:4}}>Training room</h1><p className="iu-subtext" style={{marginTop:4}}>Personal script · fictional AI customer · private assistance</p></div>
      <div className="iu-workbar-actions">
       <span className="iu-chip"><Signal active={voiceState.agentSpeaking&&voiceState.phase==='active'}/>{voiceState.phase==='active'?'BOB speaking':voiceState.phase==='connecting'?'Connecting':'Mic idle'}</span>
       <TimeCounter active={voiceState.phase==='active'}/>
       {['standard','script','assisted','fullscreen'].map(m=><button key={m} className={'iu-btn sm'+(layout.mode===m?' selected':'')} onClick={()=>changeMode(m)}>{m==='fullscreen'?<Maximize2 size={12}/>:<LayoutGrid size={12}/>} {m==='script'?'Script focus':m==='assisted'?'AI focus':m==='fullscreen'?'All panels': 'Standard'}</button>)}
      </div>
     </div>
     <div className="iu-workbar-actions" style={{marginBottom:13}}>
      {[['script','Script'],['assistant','AI assistant'],['transcript','Transcript']].map(([id,label])=><button key={id} className={'iu-btn sm'+(layout.panes[id]?.open?' selected':'')} onClick={()=>setPane(id,{open:!layout.panes[id]?.open,minimized:false})}>{layout.panes[id]?.open?<Check size={12}/>:<Plus size={12}/>} {label}</button>)}
      <button className="iu-btn sm" onClick={()=>setLayout(DEFAULT_LAYOUT)}><RefreshCw size={12}/> Reset layout</button>
      <span className="iu-subtext" style={{alignSelf:'center'}}>Drag panel headers to move, corner to resize, dock icon to return inline. Your layout saves privately.</span>
     </div>
     <div className="iu-workgrid">
      <div>{paintPane('script',<ScriptPane scenario={voiceState.scenario} scripts={scripts} onEdit={()=>navigate('scripts')}/>, 'Interactive script',<BookOpen size={14}/>)}</div>
      <div className="iu-card" style={{padding:15,display:'flex',flexDirection:'column',gap:12,overflow:'hidden'}}>
       <div className="iu-panel-head"><div style={{display:'flex',alignItems:'center',gap:9}}><span className="iu-brand-emblem" style={{height:35,width:35,borderRadius:10}}><AudioLines size={18}/></span><div><div className="iu-eyebrow">SIMULATED CUSTOMER</div><div className="iu-panel-title" style={{marginTop:4}}>BOB · Insurance prospect</div></div></div><span className={'iu-chip'+(voiceState.phase==='active'?' good':'')}>{voiceState.phase==='active'?'Live two-way audio':'Plain BOB · Deepgram'}</span></div>
       <BobVoiceRoom embedded onTranscriptMessage={onTranscript} onVoiceState={onVoiceState}/>
      </div>
      <div>{paintPane('assistant',<AssistantPane voiceState={voiceState} history={messages}/>, 'AI training assistant',<BrainCircuit size={14}/>)}</div>
     </div>
     <div style={{marginTop:12,minHeight:210,maxHeight:320}}>{paintPane('transcript',<TranscriptPane messages={messages} phase={voiceState.phase}/>, 'Live transcript',<MessageSquareText size={14}/>)}</div>
    </div>}
    {view==='text'&&<div className="iu-card"><h1 className="iu-section-title" style={{marginBottom:14}}>Text-based training simulator</h1><p className="iu-subtext" style={{marginBottom:16}}>The original insured-agency text roleplay remains available as a separate practice mode.</p><BobRoleplay/></div>}
    {view==='scenarios'&&<BobScenarioStudio/>}
    {view==='management'&&<BobManagerConsole/>}
    {view==='scripts'&&<ScriptStudio scripts={scripts} onSaved={refresh}/>}
    {view==='knowledge'&&<div className="iu-card"><h1 className="iu-section-title">Ask your organization's brain</h1><p className="iu-subtext" style={{margin:'10px 0 20px'}}>Existing approved knowledge tools. Questions are based on the currently authorized sources.</p><AskPanel prospects={prospects}/></div>}
    {view==='callcoach'&&<div className="iu-card"><h1 className="iu-section-title">Coach past production calls</h1><p className="iu-subtext" style={{margin:'10px 0 20px'}}>Existing InsureIQ call coaching is separate from BOB's fictional training sessions and real client CRM records.</p><CoachPanel prospects={prospects}/></div>}
   </div>
  </div>
 </div>;
}
