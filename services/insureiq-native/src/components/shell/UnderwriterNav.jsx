import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { usePlatformOperator } from '@/lib/usePlatformOperator';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { LayoutDashboard, Archive, UsersRound, UserCheck, Mail, Send, ChartNoAxesCombined,
  GraduationCap, BrainCircuit, ShieldCheck, Settings2, GripVertical, RotateCcw, Search, ChevronDown, Fingerprint, Rocket, BookOpen, Wallet, Plug, AudioLines } from 'lucide-react';

const SECTIONS=[
  {id:'cockpit',label:'Command Center',route:'/',row:1,icon:LayoutDashboard},
  {id:'vault',label:'Lead Vault',route:'/vault',row:1,icon:Archive},
  {id:'prospects',label:'Prospects',route:'/prospects',row:1,icon:UsersRound},
  {id:'clients',label:'Client Book',route:'/clients',row:1,icon:UserCheck},
  {id:'emails',label:'Email Studio',route:'/email-center?tab=templates',row:0,icon:Mail},
  {id:'campaigns',label:'Campaigns',route:'/email-center?tab=campaigns',row:0,icon:Send},
  {id:'engagement',label:'Engagement',route:'/email-center?tab=engagement',row:0,icon:ChartNoAxesCombined},
  {id:'bob',label:'BOB Training',route:'/bob',row:0,icon:GraduationCap},
  {id:'liveassist',label:'Live Q&A + AI Coach',route:'/live-assist',row:1,icon:AudioLines},
  {id:'knowledge',label:'The Brain',route:'/knowledge',row:0,icon:BrainCircuit},
  {id:'products',label:'Products',route:'/products',row:1,icon:BookOpen},
  {id:'audit',label:'Provenance',route:'/audit',row:0,icon:ShieldCheck},
  {id:'trust',label:'Trust',route:'/trust',row:0,icon:Fingerprint},
  {id:'team',label:'Team',route:'/team',row:0,icon:UsersRound},
  {id:'launch',label:'Launch',route:'/launch',row:0,icon:Rocket},
  {id:'readiness',label:'Acceptance Center',route:'/launch-readiness',row:0,icon:ShieldCheck},
  {id:'masterplan',label:'Master Plan',route:'/masterplan',row:0,icon:BookOpen},
  {id:'servicecredits',label:'Credits',route:'/service-credits',row:0,icon:Wallet},
  {id:'subscriptions',label:'Subscriptions Admin',route:'/admin/subscriptions',row:0,icon:Wallet},
  {id:'integrations',label:'Integrations',route:'/integrations',row:0,icon:Plug},
  {id:'settings',label:'Settings',route:'/settings',row:0,icon:Settings2},
];
// Visual grouping only. The product backend still owns subscription and route authorization.
const ADMIN_NAV_IDS=new Set(['subscriptions','launch','readiness','masterplan']);
const ADMIN_NAV_ITEMS=SECTIONS.filter(x=>ADMIN_NAV_IDS.has(x.id));
const known=new Map(SECTIONS.map(x=>[x.id,x]));
const DEFAULT=[SECTIONS.filter(x=>x.row===0&&!ADMIN_NAV_IDS.has(x.id)).map(x=>x.id),SECTIONS.filter(x=>x.row===1&&!ADMIN_NAV_IDS.has(x.id)).map(x=>x.id)];
function reconcile(saved){
 const rows=[[],[]];
 if(Array.isArray(saved))saved.slice(0,2).forEach((row,i)=>(Array.isArray(row)?row:[]).forEach(id=>{if(known.has(id)&&!ADMIN_NAV_IDS.has(id)&&!rows.some(r=>r.includes(id)))rows[i].push(id)}));
 for(let i=0;i<2;i++)for(const id of DEFAULT[i])if(!rows.some(r=>r.includes(id)))rows[i].push(id);
 return rows;
}
function currentId(location){
 if(location.pathname.startsWith('/email-center'))return ({campaigns:'campaigns',engagement:'engagement'})[new URLSearchParams(location.search).get('tab')]||'emails';
 if(location.pathname.startsWith('/prospects'))return 'prospects';
 if(location.pathname.startsWith('/clients'))return 'clients';
 return SECTIONS.find(s=>s.route===location.pathname)?.id||'cockpit';
}
export default function UnderwriterNav({agencyId,userId}){
 const navigate=useNavigate(),location=useLocation();
 const {isPlatformOperator}=usePlatformOperator();
 const administrativeTools=isPlatformOperator?ADMIN_NAV_ITEMS:[];
 const key='uwi-nav:'+agencyId+':'+userId;
 const [rows,setRows]=useState(DEFAULT);
 const active=currentId(location);
 useEffect(()=>{try{setRows(reconcile(JSON.parse(localStorage.getItem(key)||'null')))}catch{setRows(DEFAULT)}},[key]);
 const jump=useMemo(()=>SECTIONS.find(s=>s.id===active)?.label||'Command Center',[active]);
 const update=next=>{setRows(next);try{localStorage.setItem(key,JSON.stringify(next))}catch{/* Personal layout remains usable */}};
 const onDragEnd=({source,destination})=>{
  if(!destination)return;
  const from=Number(source.droppableId),to=Number(destination.droppableId);
  const next=rows.map(r=>[...r]);const [item]=next[from].splice(source.index,1);if(!item)return;
  next[to].splice(destination.index,0,item);update(next);
 };
 return <div className="dcc-tab-wrap uwi-nav" aria-label="UnderWriterIQ workspaces">
  <div className="dcc-tab-toolbar">
   <div className="dcc-tab-toolbar-title"><span className="dcc-tab-toolbar-dot"/> WORKSPACE SECTIONS <span className="dcc-tab-count">{SECTIONS.length}</span><span className="uwi-active-section"><ChevronDown size={12}/> {jump}</span></div>
   <div className="dcc-tab-toolbar-actions">
    <label className="dcc-tab-jump"><Search size={14}/><span className="sr-only">Jump to workspace</span><select aria-label="Jump to section" value={active} onChange={e=>navigate(known.get(e.target.value)?.route||'/')}>
      {SECTIONS.filter(s=>!ADMIN_NAV_IDS.has(s.id)||isPlatformOperator).map(s=><option key={s.id} value={s.id}>{s.label}</option>)}
    </select><ChevronDown size={13}/></label>
    <button type="button" className="dcc-tab-reset" onClick={()=>update(DEFAULT)} title="Restore navigation order"><RotateCcw size={13}/> Reset</button>
   </div>
  </div>
  <DragDropContext onDragEnd={onDragEnd}>
   {[0,1].map(row=><div className={'dcc-tab-row'+(row===1?' is-core':'')} key={row}>
     <span className="dcc-tab-row-label">{row===1?'WORK':'TOOLS'}</span>
     <Droppable droppableId={String(row)} direction="horizontal">
      {p=><div ref={p.innerRef} {...p.droppableProps} className="dcc-tab-scroll" role="tablist" aria-label={row===1?'Daily operation tabs':'Additional tool tabs'}>
       {rows[row].map((id,i)=>{const entry=known.get(id);if(!entry)return null;const Icon=entry.icon;return <Draggable draggableId={id} index={i} key={id}>{d=><button
        type="button" role="tab" aria-selected={active===id} ref={d.innerRef} {...d.draggableProps} {...d.dragHandleProps}
        className={'dcc-tab-item'+(active===id?' is-active':'')}
        title={entry.label+' — drag to arrange'} onClick={()=>navigate(entry.route)}><Icon size={14}/>{entry.label}{active===id&&<span className="dcc-tab-active-dot"/>}</button>}</Draggable>})}
       {p.placeholder}
      </div>}
     </Droppable><GripVertical className="dcc-tab-grip-hint" size={14}/>
   </div>)}
  </DragDropContext>
  {isPlatformOperator&&administrativeTools.length>0&&<nav aria-label="Rosie Platform Admin Tools" className="dcc-tab-row uwi-admin-tools">
    <span className="dcc-tab-row-label">ADMIN</span>
    <div className="dcc-tab-scroll">{administrativeTools.map(item=>{
      const Icon=item.icon;
      return <button key={item.id} type="button" aria-current={active===item.id?'page':undefined}
        className={'dcc-tab-item'+(active===item.id?' is-active':'')} onClick={()=>navigate(item.route)}>
        <Icon size={14} aria-hidden="true"/>{item.label}
      </button>;
    })}</div>
  </nav>}
 </div>;
}