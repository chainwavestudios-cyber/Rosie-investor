import {useCallback,useEffect,useState} from 'react';
import {callFn} from '@/lib/api';
import {Check,ClipboardCheck,MessageSquareText,RefreshCw,ShieldCheck,LockKeyhole} from 'lucide-react';
const api=(action,p={})=>callFn('insureBobScenarioStudio',{action,...p});
const err=e=>e?.response?.data?.error||e?.message||'Training manager service unavailable';
export default function BobManagerConsole(){
 const [scenarios,setScenarios]=useState([]),[members,setMembers]=useState([]),[assignments,setAssignments]=useState([]);
 const [selectedScenario,setSelectedScenario]=useState(''),[selectedMember,setSelectedMember]=useState(''),[dueDate,setDueDate]=useState('');
 const [canManage,setCanManage]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('');
 const [drafts,setDrafts]=useState({});
 const refresh=useCallback(async()=>{
  try{
   const catalog=await api('list');setCanManage(catalog.canManage===true);setScenarios((catalog.scenarios||[]).filter(x=>x.status==='published'));
   if(catalog.canManage){
    const [team,assign]=await Promise.all([api('team'),api('assignments')]);
    setMembers(team.members||[]);setAssignments(assign.assignments||[]);
   }
  }catch(e){setError(err(e))}
 },[]);
 useEffect(()=>{refresh()},[refresh]);
 const assign=async()=>{
  if(!selectedScenario||!selectedMember)return;
  setBusy(true);setError('');setNotice('');
  try{
   const response=await api('assign',{scenario_id:selectedScenario,trainee_user_id:selectedMember,due_at:dueDate});
   setNotice(response.duplicate?'That assignment already exists for this trainee.':'Scenario assigned to the authorized trainee.');
   await refresh();
  }catch(e){setError(err(e))}finally{setBusy(false)}
 };
 const saveFeedback=async(id)=>{
  const value=String(drafts[id]||'').trim();if(value.length<3)return;
  setBusy(true);setError('');
  try{await api('feedback',{assignment_id:id,feedback:value});setNotice('Feedback saved to the assigned training record.');await refresh()}
  catch(e){setError(err(e))}finally{setBusy(false)}
 };
 if(canManage===false)return <div className="iu-card" style={{maxWidth:610}}>
  <div className="iu-panel-title" style={{display:'flex',alignItems:'center',gap:9}}><LockKeyhole size={17}/> Manager workspace</div>
  <p className="iu-subtext" style={{marginTop:12}}>Training assignment and management functions are available only to your agency's authorized manager/admin seats. Your personal training workspace remains accessible.</p>
 </div>;
 return <div style={{display:'grid',gap:16}}>
  <div className="iu-workbar"><div><div className="iu-eyebrow">INSUREIQ · AGENCY AUTHORIZED</div><h1 className="iu-section-title" style={{marginTop:6}}>Training management</h1><p className="iu-subtext" style={{marginTop:8}}>Assign approved practice scenarios, review assignment status, and leave constructive feedback.</p></div><button className="iu-btn" onClick={refresh}><RefreshCw size={14}/> Refresh</button></div>
  {error&&<div className="iu-inline-error" role="alert">{error}</div>}
  {notice&&<div className="iu-quote" role="status">{notice}</div>}
  <div className="iu-grid4">
   <div className="iu-stat"><div className="iu-eyebrow">Assigned seats</div><b>{members.length}</b><small>Agency roster entries</small></div>
   <div className="iu-stat"><div className="iu-eyebrow">Approved scenarios</div><b>{scenarios.length}</b><small>Published by managers</small></div>
   <div className="iu-stat"><div className="iu-eyebrow">Assigned exercises</div><b>{assignments.length}</b><small>Your managed assignments</small></div>
   <div className="iu-stat"><div className="iu-eyebrow">Completed assignments</div><b>{assignments.filter(x=>x.status==='complete').length}</b><small>Authoritatively recorded status only</small></div>
  </div>
  <div className="iu-manager-grid">
   <section className="iu-card" style={{display:'flex',flexDirection:'column',gap:14}}>
    <div className="iu-panel-title"><ClipboardCheck size={15} style={{display:'inline',marginRight:8,color:'var(--iu-green)'}}/>Assign a practice exercise</div>
    <p className="iu-subtext">Only published training scenarios may be assigned. Every assignment is scoped to the signed-in manager's organization.</p>
    <label><span className="iu-field-label">Approved scenario</span>
     <select className="iu-field" value={selectedScenario} onChange={e=>setSelectedScenario(e.target.value)}><option value="">Choose a scenario…</option>{scenarios.map(x=><option value={x.id} key={x.id}>{x.title}</option>)}</select>
    </label>
    <label><span className="iu-field-label">Trainee seat</span><select className="iu-field" value={selectedMember} onChange={e=>setSelectedMember(e.target.value)}><option value="">Select a member…</option>
     {members.map(x=><option value={x.user_id} key={x.user_id}>{x.name} · {x.seat_role}</option>)}</select>
    </label>
    <label><span className="iu-field-label">Target date (optional)</span><input className="iu-field" type="date" value={dueDate} onChange={e=>setDueDate(e.target.value)}/></label>
    <button className="iu-btn primary" disabled={busy||!selectedMember||!selectedScenario} onClick={assign}><Check size={14}/> {busy?'Saving…':'Assign training'}</button>
    <div className="iu-quote" style={{fontSize:11}}><ShieldCheck size={14} style={{display:'inline',marginRight:6}}/>Live monitoring and recording are OFF. Future observation/talk-in requires explicit trainee consent and separate permission checks.</div>
   </section>
   <section className="iu-card">
    <div className="iu-panel-head"><h2 className="iu-panel-title">Training assignments</h2><span className="iu-chip">{assignments.length}</span></div>
    {assignments.length?assignments.map(x=><div key={x.id} style={{borderTop:'1px solid var(--iu-border)',padding:'15px 0',display:'grid',gap:8}}>
     <div className="iu-panel-head" style={{alignItems:'flex-start'}}><div><b style={{fontSize:12}}>{x.scenario_title}</b><p className="iu-subtext">{members.find(m=>m.user_id===x.trainee_user_id)?.name||'Agency trainee'} · Due {x.due_at||'not set'}</p></div><span className="iu-chip">{x.status}</span></div>
     <label><span className="iu-field-label">Manager feedback</span><textarea className="iu-field" rows={2} style={{resize:'vertical'}} value={drafts[x.id]??x.manager_feedback??''} onChange={e=>setDrafts(v=>({...v,[x.id]:e.target.value}))} placeholder="Areas to practice or follow-up coaching…"/></label>
     <button className="iu-btn sm" disabled={busy||String(drafts[x.id]??x.manager_feedback??'').trim().length<3} onClick={()=>saveFeedback(x.id)}><MessageSquareText size={13}/> Save feedback</button>
    </div>):<div className="iu-empty">No assignments created yet. Publish an insurance scenario, then assign it to a trainee.</div>}
   </section>
  </div>
  <p className="iu-subtext">Progress displays only recorded assignment states. Supervisors cannot monitor calls, view recordings, or access private transcripts from this screen.</p>
 </div>;
}
