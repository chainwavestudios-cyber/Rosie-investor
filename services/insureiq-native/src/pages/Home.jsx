import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Archive, UsersRound, UserRoundCheck, Flame, PhoneCall, CalendarClock, ChevronRight,
  ShieldCheck, BrainCircuit, Radar, Mail, GraduationCap, Activity, TrendingUp, RefreshCw, Database } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useWorkspace } from '@/lib/workspace';
import { PROSPECT_STAGES, shortDate } from '@/lib/display';
import './UnderwriterDashboard.css';

const countOrDash=v=>Number.isFinite(v)?v.toLocaleString('en-US'):'—';
const actions=[
 {to:'/prospects',icon:UsersRound,title:'Open prospects',sub:'Profiles, actions and insurance needs'},
 {to:'/vault',icon:Archive,title:'Lead Vault',sub:'Scrub, assign and qualify'},
 {to:'/email-center?tab=campaigns',icon:Mail,title:'Email Campaigns',sub:'Private campaigns and templates'},
 {to:'/knowledge',icon:BrainCircuit,title:'Certified Knowledge',sub:'Carrier product intelligence'},
 {to:'/bob',icon:GraduationCap,title:'BOB Training',sub:'AI-assisted agent rehearsal'},
 {to:'/audit',icon:ShieldCheck,title:'Audit & Provenance',sub:'Review sources and changes'},
];
const dateNow=()=>new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'});
const safe=(res,otherwise)=>res.status==='fulfilled'?res.value:otherwise;
function IconTile({icon:Icon}){return <div className="uwid-icon"><Icon size={19} strokeWidth={1.8}/></div>}
function Metric({icon:Icon,label,value,sub,to,color='gold'}){
 return <Link to={to} className={'uwid-metric uwid-metric-'+color}><div className="uwid-metric-top"><span>{label}</span><Icon size={16}/></div>
  <div className="uwid-metric-value">{countOrDash(value)}</div><span className="uwid-metric-sub">{sub}</span></Link>
}
function SectionHead({eyebrow,title,link,linkText='View all'}){
 return <div className="uwid-section-head"><div><span className="uwid-eyebrow">{eyebrow}</span><h2>{title}</h2></div>{link&&<Link to={link}>{linkText}<ArrowUpRight size={14}/></Link>}</div>
}
export default function Home(){
 const {agencyId,user,agency}=useWorkspace();
 const [data,setData]=useState(null),[failure,setFailure]=useState(false),[reloadCount,setReloadCount]=useState(0);
 useEffect(()=>{
  if(!agencyId)return;let alive=true;
  const load=async()=>{
   setFailure(false);
   try{
    const today=new Date().toISOString().slice(0,10);
    const results=await Promise.allSettled([
      base44.entities.Lead.count({agency_id:agencyId,status:'vault'}),
      base44.entities.Prospect.count({agency_id:agencyId}),
      base44.entities.Prospect.count({agency_id:agencyId,heat:'hot'}),
      base44.entities.Client.count({agency_id:agencyId}),
      base44.entities.Client.count({agency_id:agencyId,heat:'hot'}),
      base44.entities.CallRecord.count({agency_id:agencyId}),
      base44.entities.KnowledgeSource.count({agency_id:agencyId}),
      base44.entities.Prospect.filter({agency_id:agencyId},{sort:'-intent_score',limit:6}),
      base44.entities.Prospect.filter({agency_id:agencyId,next_action_date:{$lte:today}},{sort:'next_action_date',limit:6}),
      base44.entities.AuditEvent.filter({agency_id:agencyId},{sort:'-created_date',limit:7}),
      base44.entities.Prospect.aggregate({query:{agency_id:agencyId},groupBy:'stage'}),
    ]);
    if(!alive)return;
    const v=results.map((r,i)=>safe(r,i>=7?null:null));
    setData({vault:v[0],prospects:v[1],hotProspects:v[2],clients:v[3],hotClients:v[4],
      calls:v[5],knowledge:v[6],hot:v[7]?.items||[],due:v[8]?.items||[],
      events:v[9]?.items||[],stages:v[10]?.rows||[]});
    setFailure(results.some(r=>r.status==='rejected'));
   }catch{if(alive){setFailure(true);setData({vault:null,prospects:null,hotProspects:null,clients:null,hotClients:null,calls:null,knowledge:null,hot:[],due:[],events:[],stages:[]})}}
  };
  load();return()=>{alive=false}
 },[agencyId,reloadCount]);
 if(!data)return <div className="uwid-loading"><Radar size={18}/> Preparing your command center…</div>;
 const first=(user?.full_name||'').split(' ')[0]||'Agent';
 const stageCount=s=>data.stages.find(x=>x.stage===s)?.count??0;
 return <div className="uwid">
  <div className="uwid-hero">
   <div>
    <div className="uwid-eyebrow"><span className="uwid-pulse"/> AGENT WORKSPACE · {dateNow()}</div>
    <h1>Welcome back, <span>{first}.</span></h1>
    <p>Your insurance sales command center. Move from lead intake to client service without leaving the workspace.</p>
    <div className="uwid-hero-actions">
     <Link to="/prospects" className="uwid-primary"><UsersRound size={15}/> Open Prospects <ArrowUpRight size={13}/></Link>
     <Link to="/email-center" className="uwid-secondary"><Mail size={15}/> Email Studio</Link>
    </div>
   </div>
   <div className="uwid-hero-side">
    <div className="uwid-hero-side-label"><ShieldCheck size={14}/> PRIVATE INTELLIGENCE NETWORK</div>
    <div className="uwid-orgname">{agency?.name||'Organization'}</div>
    <div className="uwid-orginfo"><BrainCircuit size={14}/> Organization-scoped AI knowledge & activity</div>
    <Link to="/audit">Open provenance explorer <ChevronRight size={13}/></Link>
   </div>
  </div>
  {failure&&<div className="uwid-warning" role="status"><Activity size={15}/> Some workspace metrics are unavailable. Counts shown as a dash are not confirmed. <button onClick={()=>setReloadCount(i=>i+1)}><RefreshCw size={13}/>Retry</button></div>}
  <div className="uwid-metrics">
   <Metric icon={Archive} label="LEAD VAULT" value={data.vault} sub="Waiting for assignment" to="/vault"/>
   <Metric icon={UsersRound} label="PROSPECTS" value={data.prospects} sub={countOrDash(data.hotProspects)+' hot prospects'} to="/prospects" color="mint"/>
   <Metric icon={UserRoundCheck} label="ACTIVE CLIENT BOOK" value={data.clients} sub={countOrDash(data.hotClients)+' hot clients'} to="/clients" color="blue"/>
   <Metric icon={PhoneCall} label="CALLS RECORDED" value={data.calls} sub="Calls in this organization" to="/prospects" color="violet"/>
   <Metric icon={BrainCircuit} label="KNOWLEDGE SOURCES" value={data.knowledge} sub="Organization sources" to="/knowledge" color="gold"/>
  </div>
  <div className="uwid-main-grid">
   <section className="uwid-panel uwid-hot">
    <SectionHead eyebrow="PRIORITY QUEUE" title="Hot Prospects" link="/prospects"/>
    {data.hot.length?<div className="uwid-contact-list">{data.hot.map(p=><Link key={p.id} className="uwid-contact-row" to={'/prospects/'+p.id}>
     <div className="uwid-contact-avatar">{(p.full_name||'?').split(' ').slice(0,2).map(s=>s[0]).join('').toUpperCase()}</div>
     <div className="uwid-contact-body"><div className="uwid-contact-name">{p.full_name}<span className={'uwid-chip '+(p.heat==='hot'?'hot':'')}>{p.heat||'warm'}</span></div>
      <span>{p.headline||p.summary||'No summary yet'}</span></div>
     <div className="uwid-score"><strong>{p.intent_score??0}</strong><small>INTENT</small></div>
    </Link>)}</div>:<div className="uwid-empty"><Flame size={23}/><strong>No prioritized prospects yet</strong><span>Prospect intent and hot leads will surface here.</span><Link to="/prospects">View prospect pipeline <ArrowUpRight size={13}/></Link></div>}
   </section>
   <section className="uwid-panel">
    <SectionHead eyebrow="WORKFLOW ALERTS" title="Needs Attention" link="/prospects" linkText="Pipeline"/>
    {data.due.length?<div className="uwid-task-list">{data.due.map(p=><Link key={p.id} to={'/prospects/'+p.id} className="uwid-task">
     <div className="uwid-task-icon"><CalendarClock size={16}/></div><div><strong>{p.full_name}</strong><span>{p.next_action||'Next action not assigned'}</span></div>
     <small>{shortDate(p.next_action_date)}</small></Link>)}</div>:<div className="uwid-empty"><CalendarClock size={23}/><strong>No overdue follow-ups</strong><span>Scheduled prospect follow-ups will appear here.</span></div>}
   </section>
   <section className="uwid-panel uwid-flow">
    <SectionHead eyebrow="PIPELINE PULSE" title="Deal Flow" link="/prospects"/>
    <div className="uwid-flow-stages">{PROSPECT_STAGES.map((s,i)=><Link to="/prospects" key={s.key} className="uwid-stage"><span>{String(i+1).padStart(2,'0')} · {s.label}</span><strong>{stageCount(s.key)}</strong><div className="uwid-stage-bar"><i style={{width:(data.prospects>0?Math.min(100,stageCount(s.key)/data.prospects*100):0)+'%'}}/></div></Link>)}</div>
    <p className="uwid-panel-foot"><TrendingUp size={14}/> Pipeline counts reflect recorded prospect stages.</p>
   </section>
  </div>
  <div className="uwid-lower-grid">
   <section className="uwid-panel">
    <SectionHead eyebrow="QUICK LAUNCH" title="Your Workspaces"/>
    <div className="uwid-actions">{actions.map(x=><Link key={x.to} to={x.to} className="uwid-action"><IconTile icon={x.icon}/><div><strong>{x.title}</strong><span>{x.sub}</span></div><ChevronRight size={15}/></Link>)}</div>
   </section>
   <section className="uwid-panel">
    <SectionHead eyebrow="PROVENANCE LEDGER" title="Recent Activity" link="/audit" linkText="Full audit"/>
    {data.events.length?<div className="uwid-event-list">{data.events.map(e=><div className="uwid-event" key={e.id}><div className="uwid-event-dot"/><div><strong>{e.entity_label||e.entity_type||'Activity'} · {String(e.action||'updated').replaceAll('_',' ')}</strong><span>{e.detail||e.field||'Recorded event'}</span><small>{e.created_date?new Date(e.created_date).toLocaleString():''} · {e.actor_name||'System'}</small></div></div>)}</div>:<div className="uwid-empty"><Database size={23}/><strong>No account events yet</strong><span>Activity and data changes will appear as users work in this organization.</span></div>}
   </section>
  </div>
 </div>;
}
