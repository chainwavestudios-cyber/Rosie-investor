import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Phone, MessageSquareText, CalendarClock, FilePenLine, Archive, Save, Flame, ShieldCheck, Activity, Headphones, X, RefreshCw } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useWorkspace } from '@/lib/workspace';
import { logEvent } from '@/lib/audit';
import { callFn } from '@/lib/api';
import './AgentContactWorkspace.css';
import { ContactDialer } from './InsureDialer';

const TABS = [
  ['overview','Overview'],['activity','Activity'],['insurance','Insurance'],['script','Script'],['ai','AI Profile'],
  ['emails','Email Engagement'],['dialer','Dialer'],['notes','Notes']
];
const FIELDS = { Prospect:['full_name','email','phone','address','city','state','occupation','headline','next_action','next_action_date','heat','stage','products_interest','smart_listen_enabled','preferred_name','address_line_2','postal_code','date_of_birth','coverage_goal','coverage_amount','monthly_budget','premium_preference','carrier_interest','annuity_objective','retirement_horizon','product_category','beneficiary_notes','licensed_state','preferred_contact_channel'], Client:['full_name','email','phone','address','city','state','occupation','notes','next_review_date','heat','stage','portal_enabled','smart_listen_enabled','preferred_name','address_line_2','postal_code','date_of_birth','coverage_goal','coverage_amount','monthly_budget','premium_preference','carrier_interest','annuity_objective','retirement_horizon','product_category','beneficiary_notes','licensed_state','preferred_contact_channel'] };
const toText = v => Array.isArray(v) ? v.join(', ') : String(v ?? '');
const valueText = v => typeof v === 'object' ? JSON.stringify(v ?? '') : String(v ?? '');
function pickName(name) { return String(name||'').split(' ').filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase() || '??'; }
function fillTokens(template,record) {
  const parts = (record.full_name||'').split(' ');
  const values = { FirstName:parts[0]||'', LastName:parts.slice(1).join(' '), FullName:record.full_name||'', Email:record.email||'', Phone:record.phone||'', ProductInterest:toText(record.products_interest), Agency:'your insurance agency' };
  return String(template||'').replace(/\{\{(FirstName|LastName|FullName|Email|Phone|ProductInterest|Agency)\}\}/g,(_,key)=>values[key]||'');
}
function Field({label,value,onChange,onBlur,type='text',span=false}) {
 return <label className={'uwi-field'+(span?' uwi-wide':'')}><span>{label}</span><input type={type} value={value??''} onChange={e=>onChange(e.target.value)} onBlur={onBlur} /></label>;
}
const CardButton=({icon:Icon,children,onClick,disabled=false})=><button type="button" className="uwi-hot-button" onClick={onClick} disabled={disabled}><Icon size={13}/>{children}</button>;
export default function AgentContactWorkspace({record,kind='Prospect',onRecordChange,onLogCall}) {
 const {agencyId,user,agency} = useWorkspace();
 const navigate=useNavigate();
 const [draft,setDraft]=useState(record);
 const dirty=useRef(new Set());
 const [tab,setTab]=useState('overview');
 const [panel,setPanel]=useState('');
 const [working,setWorking]=useState(false);
 const [message,setMessage]=useState('');
 const [activities,setActivities]=useState([]);
 const [emails,setEmails]=useState([]);
 const [templates,setTemplates]=useState([]);
 const [scripts,setScripts]=useState([]);
 const [scriptId,setScriptId]=useState('');
 const [scriptName,setScriptName]=useState('');
 const [scriptText,setScriptText]=useState('');
 const [templateId,setTemplateId]=useState('');
 const [emailSubject,setEmailSubject]=useState('');
 const [emailBody,setEmailBody]=useState('');
 const [devices,setDevices]=useState([]);
 const [agentInput,setAgentInput]=useState('');
 const [customerInput,setCustomerInput]=useState('');
 const stream=useRef(null);
 const [audioStatus,setAudioStatus]=useState('');
 const [savingEmail,setSavingEmail]=useState(false);
 const [engagement,setEngagement]=useState(null);
 const [consentEvidence,setConsentEvidence]=useState('');
 const [reconsent,setReconsent]=useState(false);
 useEffect(()=>{setDraft(record);dirty.current.clear();setMessage('');setTab('overview');setPanel('');},[record?.id,kind]);
 const reload=async()=>{
  if(!agencyId||!record?.id)return;
  const requests=[
    base44.entities.AuditEvent.filter({agency_id:agencyId,entity_id:record.id},{sort:'-created_date',limit:60}),
    base44.entities.InsuranceEmailEvent.filter({agency_id:agencyId,contact_type:kind,contact_id:record.id},{sort:'-created_date',limit:100}),
    base44.entities.InsuranceEmailTemplate.filter({agency_id:agencyId},{sort:'-updated_date',limit:100}),
    base44.entities.InsuranceScript.filter({agency_id:agencyId},{sort:'-updated_date',limit:100}),
  ];
  const rs=await Promise.allSettled(requests);
  if(rs[0].status==='fulfilled')setActivities(rs[0].value.items||[]);
  if(rs[1].status==='fulfilled')setEmails(rs[1].value.items||[]);
  if(rs[2].status==='fulfilled')setTemplates(rs[2].value.items||[]);
  if(rs[3].status==='fulfilled')setScripts(rs[3].value.items||[]);
 };
 useEffect(()=>{reload();},[record?.id,agencyId,kind]);
 useEffect(()=>{if(record?.id&&agencyId)callFn('insuranceEmailOps',{action:'score',contact_type:kind,contact_id:record.id}).then(setEngagement).catch(()=>setEngagement(null));},[record?.id,agencyId,kind]);
 useEffect(()=>()=>{stream.current?.getTracks().forEach(track=>track.stop());},[]);
 const change=(key,val)=>{dirty.current.add(key);setDraft(old=>({...old,[key]:val}));setMessage('');};
 const saveFields=async(keys)=>{
  const allowed=FIELDS[kind]||[];
  const fields=(keys||[...dirty.current]).filter(key=>allowed.includes(key));
  if(!fields.length)return true;
  if(!agencyId||!record?.id)throw new Error('Account context is missing');
  setWorking(true);
  try {
   const patch={};
   fields.forEach(key=>{patch[key]=key==='products_interest'&&typeof draft[key]==='string'?draft[key].split(',').map(s=>s.trim()).filter(Boolean):draft[key]});
   const updated=await base44.entities[kind].update(record.id,patch);
   for(const key of fields)await logEvent({agencyId,user,entityType:kind,entityId:record.id,entityLabel:record.full_name,action:'updated',field:key,
    oldValue:key==='email'?'[previous email redacted]':valueText(record[key]).slice(0,150),
    newValue:key==='email'?'[email changed]':valueText(patch[key]).slice(0,150),
    sourceType:'agent_input',detail:'Updated from insurance contact workspace'});
   fields.forEach(key=>dirty.current.delete(key));
   onRecordChange?.(updated);
   setDraft(old=>({...old,...updated}));
   setMessage('Saved and audited');
   reload();
   return true;
  }catch(e){setMessage('Save failed: '+(e.message||String(e)));return false}
  finally{setWorking(false)}
 };
 const saveEmail=async()=>{
  if(!dirty.current.has('email'))return;
  setSavingEmail(true);await saveFields(['email']);setSavingEmail(false);
 };
 const immediate=async(key,val)=>{
  if(dirty.current.has(key)){const ok=await saveFields();if(!ok)return}
  setWorking(true);
  try {
   const updated=await base44.entities[kind].update(record.id,{[key]:val});
   await logEvent({agencyId,user,entityType:kind,entityId:record.id,entityLabel:record.full_name,action:'updated',field:key,oldValue:valueText(record[key]),newValue:valueText(val),sourceType:'agent_input',detail:'Updated by contact quick action'});
   setDraft(old=>({...old,...updated}));onRecordChange?.(updated);reload();setMessage('Updated');
  }catch(e){setMessage('Could not update: '+e.message)}finally{setWorking(false)}
 };
 const updateConsent=async status=>{
   if(status==='opted_in'&&consentEvidence.trim().length<12){setMessage('Record the exact opt-in source/date and agent notes before enabling marketing.');return}
   setWorking(true);
   try{
     await callFn('insuranceEmailOps',{action:'setConsent',contact_type:kind,contact_id:record.id,status,
       consent_evidence:consentEvidence,reconsent_confirmed:reconsent});
     const revised=await base44.entities[kind].get(record.id);
     onRecordChange?.(revised);setDraft(revised);
     setMessage('Email consent saved and audited: '+status);setConsentEvidence('');setReconsent(false);
     await reload();
   }catch(e){setMessage(e?.response?.data?.error||e?.message||'Consent save failed')}
   finally{setWorking(false)}
 };
 const chooseScript=s=>{
  setScriptId(s?.id||'');setScriptName(s?.name||'');setScriptText(s?.content||'');
 };
 const saveScript=async()=>{
  if(!scriptName.trim()||!agencyId)return setMessage('Enter a script name');
  setWorking(true);
  try {
   const payload={agency_id:agencyId,name:scriptName,content:scriptText,category:'insurance',status:'active',updated_by:user?.id||''};
   if(scriptId)await base44.entities.InsuranceScript.update(scriptId,payload);
   else {const row=await base44.entities.InsuranceScript.create({...payload,owner_id:user?.id||''});setScriptId(row.id)}
   setMessage('Script saved for this organization');await reload();
  }catch(e){setMessage('Script save failed: '+e.message)}finally{setWorking(false)}
 };
 const chooseTemplate=t=>{setTemplateId(t?.id||'');setEmailSubject(fillTokens(t?.subject||'',draft));setEmailBody(fillTokens(t?.body_text||t?.body_html||'',draft))};
 const saveDraft=async()=>{
  if(!draft.email)return setMessage('Enter and save the contact email first');
  if(!emailSubject.trim()||!emailBody.trim())return setMessage('Enter a subject and message');
  if(dirty.current.size&&!(await saveFields()))return;
  setWorking(true);
  try{
   const campaign=await base44.entities.InsuranceEmailCampaign.create({agency_id:agencyId,name:'One-to-one — '+draft.full_name,subject:emailSubject,body_text:emailBody,template_id:templateId,
    audience:kind.toLowerCase()+'_'+record.id,recipients:[draft.email],status:'draft',created_by:user?.id||''});
   await logEvent({agencyId,user,entityType:kind,entityId:record.id,entityLabel:draft.full_name,action:'updated',field:'email_draft',
    oldValue:'',newValue:campaign.id,sourceType:'agent_input',sourceRef:campaign.id,detail:'Email draft prepared. No message was sent.'});
   setMessage('Draft created. Gmail authorization and the send service are required before delivery.');
   setPanel('');reload();
  }catch(e){setMessage('Email draft failed: '+e.message)}finally{setWorking(false)}
 };
 const openHardware=async()=>{
  setPanel('hardware');setAudioStatus('');
  try{
   if(!navigator.mediaDevices?.getUserMedia)throw new Error('Secure-browser microphone access is unavailable');
   stream.current?.getTracks().forEach(track=>track.stop());
   stream.current=await navigator.mediaDevices.getUserMedia({audio:true,video:false});
   const ds=await navigator.mediaDevices.enumerateDevices();
   const inputs=ds.filter(x=>x.kind==='audioinput');setDevices(inputs);
   setAgentInput(inputs[0]?.deviceId||'');setCustomerInput(inputs[1]?.deviceId||inputs[0]?.deviceId||'');
   setAudioStatus('Microphone permissions granted. Choose the isolated agent and customer audio devices. Live transcription/telephony relay must be connected separately.');
  }catch(e){setAudioStatus('Audio access not ready: '+e.message)}
 };
 const closeHardware=()=>{stream.current?.getTracks().forEach(track=>track.stop());stream.current=null;setPanel('');};
 if(!draft)return null;
 const label=kind==='Client'?'Client':'Prospect';
 const isHot=draft.heat==='hot';
 const tabLabel=tab==='ai'?'AI Profile':tab==='emails'?'Email Engagement':TABS.find(x=>x[0]===tab)?.[1];
 return <section className="dcc-contact-card uwi-workspace">
  <header className="dcc-contact-header">
   <div className="dcc-contact-header-top">
    <div className="dcc-contact-identity">
     <div className="dcc-contact-avatar uwi-avatar">{pickName(draft.full_name)}</div>
     <div className="dcc-contact-identity-copy">
      <div className="dcc-contact-name">{draft.full_name||'New '+label}</div>
      <div className="dcc-contact-meta">{label.toUpperCase()} · {draft.email||'No email'} · {draft.phone||'No phone'} · {agency?.name||'Private workspace'}</div>
     </div>
    </div>
    <button type="button" className="dcc-contact-primary-action uwi-save" onClick={()=>saveFields()} disabled={working||!dirty.current.size}><Save size={13}/>{working?'Saving…':'Save Contact'}</button>
   </div>
   <div className="dcc-contact-status-strip">
    <span className="dcc-contact-status-label">STATUS</span>
    <select className="dcc-contact-status-select" value={draft.stage||''} disabled={working} onChange={e=>immediate('stage',e.target.value)}>
     {(kind==='Client'?['onboarding','active','review','lapsed']:['new','contacted','qualifying','intent','proposal','decision']).map(v=><option key={v} value={v}>{v}</option>)}
    </select>
    <span className="dcc-contact-mini-stat">Intent <strong>{draft.intent_score??'—'}/100</strong></span>
    <span className="dcc-contact-mini-stat">Owner <strong>{draft.owner_name||'Unassigned'}</strong></span>
    <button type="button" className={'uwi-heat '+(isHot?'uwi-heat-on':'')} disabled={working} onClick={()=>immediate('heat',isHot?(kind==='Client'?'steady':'warm'):'hot')}><Flame size={12}/>{isHot?'Hot '+label:'Mark Hot'}</button>
   </div>
  </header>
  <div className="uwi-hotbar" aria-label="Contact quick actions">
   <CardButton icon={Phone} onClick={()=>setTab("dialer")}>Open Dialer</CardButton>
   <CardButton icon={Headphones} onClick={()=>onLogCall?onLogCall():setPanel("activity")}>Log Call</CardButton>
   <CardButton icon={Headphones} onClick={()=>navigate("/live-assist?contact_type="+encodeURIComponent(kind)+"&contact_id="+encodeURIComponent(record.id)+"&smart_listen="+(draft.smart_listen_enabled?"1":"0"))}>Live Q&A + Coach</CardButton>
   <CardButton icon={Activity} disabled={working} onClick={()=>immediate("smart_listen_enabled",!draft.smart_listen_enabled)}>{draft.smart_listen_enabled?"Smart Listen · ON":"Smart Listen · OFF"}</CardButton>
   <CardButton icon={Mail} onClick={()=>setPanel(panel==='compose'?'':'compose')}>Email</CardButton>
   <CardButton icon={MessageSquareText} onClick={()=>setPanel(panel==='sms'?'':'sms')}>Text</CardButton>
   <CardButton icon={CalendarClock} onClick={()=>navigate('/email-center?tab=campaigns')}>Email Campaign</CardButton>
   <CardButton icon={Activity} onClick={()=>{setTab('emails');setPanel('')}}>Engagement</CardButton>
   <CardButton icon={FilePenLine} onClick={()=>{setTab('script');setPanel('')}}>Script Editor</CardButton>
   <CardButton icon={Archive} onClick={()=>navigate('/vault')}>Lead Vault</CardButton>
  </div>
  {message&&<div role="status" className="uwi-notice">{message}</div>}
  {panel&&<div className="uwi-action-panel">
   <div className="uwi-panel-heading"><strong>{panel==='compose'?'Compose personal email':panel==='hardware'?'Live Call · Hardware Setup':panel==='sms'?'Text Message':'Call Activity'}</strong><button aria-label="Close panel" onClick={panel==='hardware'?closeHardware:()=>setPanel('')}><X size={15}/></button></div>
   {panel==='compose'&&<>
    <p className="uwi-helper">Save an organization-scoped draft. Gmail can be connected after signup; nothing is sent until the authorized sender is ready.</p>
    <div className="uwi-email-line"><label>To<input value={draft.email||''} onChange={e=>change('email',e.target.value)} onBlur={saveEmail}/></label>
     <label>Template<select value={templateId} onChange={e=>chooseTemplate(templates.find(t=>t.id===e.target.value))}><option value="">Blank</option>{templates.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label></div>
    <label className="uwi-field">Subject<input value={emailSubject} onChange={e=>setEmailSubject(e.target.value)}/></label>
    <label className="uwi-field">Message<textarea rows={5} value={emailBody} onChange={e=>setEmailBody(e.target.value)}/></label>
    <div className="uwi-btnrow"><button className="dcc-contact-primary-action uwi-save" onClick={saveDraft} disabled={working}>Save email draft</button><button onClick={()=>navigate('/email-center')}>Manage templates</button></div>
   </>}
   {panel==='sms'&&<><p className="uwi-helper">Phone: {draft.phone||'not yet entered'}. SMS requires a configured provider, sender authorization and consent. Connect Twilio, RingCentral or Droid SMS in communications settings before messages can be sent.</p><button onClick={()=>navigate('/settings')}>Go to Settings</button></>}
   {panel==='hardware'&&<><p className="uwi-helper">{audioStatus||'Allow microphone access to discover connected audio inputs.'}</p>
    <div className="uwi-email-line"><label>Agent microphone<select value={agentInput} onChange={e=>setAgentInput(e.target.value)}>{devices.map((d,i)=><option key={d.deviceId||i} value={d.deviceId}>{d.label||'Audio input '+(i+1)}</option>)}</select></label>
     <label>Customer audio input<select value={customerInput} onChange={e=>setCustomerInput(e.target.value)}>{devices.map((d,i)=><option key={d.deviceId||i} value={d.deviceId}>{d.label||'Audio input '+(i+1)}</option>)}</select></label></div>
    <p className="uwi-helper">This checks hardware setup only. A real call cannot start until the tenant's voice provider and AI transcription relay are configured.</p><button onClick={closeHardware}>Close hardware setup</button>
   </>}
   {panel==='activity'&&<><p className="uwi-helper">Client call records and AI transcript processing require the configured call service. The prospect workspace can also log an analyzed call through the existing BOB dialog.</p><button onClick={()=>setTab('activity')}>View activity history</button></>}
  </div>}
  <nav className="dcc-contact-tabs uwi-tabbar" role="tablist" aria-label={label+' card sections'}>
   {TABS.map(([k,v])=><button key={k} role="tab" type="button" aria-selected={tab===k} onClick={()=>setTab(k)} className={tab===k?'uwi-selected':''}>{v}</button>)}
  </nav>
  <div className="dcc-contact-content uwi-tab-content">
   <div className="uwi-section-caption">{tabLabel}</div>
   {tab==='overview'&&<div className="dcc-contact-fields-grid uwi-fields">
    <Field label="Full Name" value={draft.full_name} onChange={v=>change('full_name',v)} span/>
    <Field label="Phone" value={draft.phone} onChange={v=>change('phone',v)}/>
    <Field label="Email" value={draft.email} onChange={v=>change('email',v)} onBlur={saveEmail}/>
    <Field label="Street Address" value={draft.address} onChange={v=>change('address',v)} span/>
    <Field label="Address Line 2" value={draft.address_line_2} onChange={v=>change("address_line_2",v)}/>
    <Field label="ZIP Code" value={draft.postal_code} onChange={v=>change("postal_code",v)}/>
    <Field label="Preferred Name" value={draft.preferred_name} onChange={v=>change("preferred_name",v)}/>
    <Field label="Date of Birth" type="date" value={draft.date_of_birth?.slice(0,10)} onChange={v=>change("date_of_birth",v)}/>
    <Field label="City" value={draft.city} onChange={v=>change('city',v)}/>
    <Field label="State" value={draft.state} onChange={v=>change('state',v)}/>
    {kind==='Prospect'&&<><Field label="Occupation" value={draft.occupation} onChange={v=>change('occupation',v)}/><Field label="Next Action" value={draft.next_action} onChange={v=>change('next_action',v)}/><Field label="Next Action Date" type="date" value={draft.next_action_date?.slice(0,10)} onChange={v=>change('next_action_date',v)}/></>}
    {kind==='Client'&&<><Field label="Occupation" value={draft.occupation} onChange={v=>change("occupation",v)}/><Field label="Next Review" type="date" value={draft.next_review_date?.slice(0,10)} onChange={v=>change('next_review_date',v)}/></>}
   </div>}
   {tab==='activity'&&<div className="uwi-feed">{activities.length?activities.map(e=><div key={e.id} className="uwi-feed-row"><strong>{e.action?.replaceAll('_',' ')}</strong><span>{e.detail||e.field||''}</span><small>{e.created_date?new Date(e.created_date).toLocaleString():''} · {e.actor_name||'System'}</small></div>):<p className="uwi-empty">No logged activity for this contact yet.</p>}</div>}
   {tab==='insurance'&&<div className="dcc-contact-fields-grid uwi-fields">
    <Field label="Insurance / annuity product" value={draft.product_category} onChange={v=>change('product_category',v)}/>
    <Field label="Coverage / retirement goal" value={draft.coverage_goal} onChange={v=>change('coverage_goal',v)} span/>
    <Field label="Coverage amount ($)" type="number" value={draft.coverage_amount} onChange={v=>change('coverage_amount',Number(v)||0)}/>
    <Field label="Monthly premium budget ($)" type="number" value={draft.monthly_budget} onChange={v=>change('monthly_budget',Number(v)||0)}/>
    <Field label="Payment / premium preference" value={draft.premium_preference} onChange={v=>change('premium_preference',v)}/>
    <Field label="Carrier interest" value={draft.carrier_interest} onChange={v=>change('carrier_interest',v)}/>
    <Field label="Annuity objective" value={draft.annuity_objective} onChange={v=>change('annuity_objective',v)}/>
    <Field label="Retirement time horizon" value={draft.retirement_horizon} onChange={v=>change('retirement_horizon',v)}/>
    <Field label="Beneficiary considerations" value={draft.beneficiary_notes} onChange={v=>change('beneficiary_notes',v)} span/>
    <Field label="State of coverage / license" value={draft.licensed_state} onChange={v=>change('licensed_state',v)}/>
    <Field label="Preferred contact channel" value={draft.preferred_contact_channel} onChange={v=>change('preferred_contact_channel',v)}/>
    {kind==='Client'&&<div className="uwi-wide"><strong>Existing policies</strong>{(draft.policies||[]).map((p,i)=><div key={i} className="uwi-feed-row"><strong>{p.carrier||'Carrier'} · {p.product||'Product'}</strong><span>{p.policy_number||'Policy number not recorded'} · {p.status||'Status not set'}</span></div>)}{!(draft.policies||[]).length&&<p className="uwi-helper">No policies on file yet.</p>}</div>}
   </div>}
   {false&&(kind==='Prospect'?<>
    <label className="uwi-field">Products of interest (comma separated)<textarea rows={3} value={toText(draft.products_interest)} onChange={e=>change('products_interest',e.target.value)}/></label>
    <label className="uwi-field">Contact summary<textarea rows={4} value={draft.headline||''} onChange={e=>change('headline',e.target.value)}/></label>
   </>:<div className="uwi-feed">{(draft.policies||[]).length?(draft.policies||[]).map((p,i)=><div className="uwi-feed-row" key={i}><strong>{p.carrier||'Carrier'} · {p.product||'Product'}</strong><span>{p.policy_number||'No policy number'} · {p.status||'Status not set'}</span></div>):<p className="uwi-empty">No policies recorded yet.</p>}</div>)}
   {tab==='ai'&&<div className="uwi-ai-layout"><div><span>Intent Score</span><strong>{draft.intent_score??'—'}</strong></div><div><span>Profile Depth</span><strong>{draft.profile_depth??'—'}</strong></div><div><span>Heat</span><strong>{draft.heat||'—'}</strong></div><p className="uwi-helper">Customer-specific AI insights remain within this organization's private brain. Unverified AI inferences must stay distinct from verified facts.</p><div className="uwi-feed"><strong>Conversation facts captured by Smart Listen</strong>{(draft.profile?.smart_listen_facts||[]).slice(-12).reverse().map((fact,i)=><div className="uwi-feed-row" key={fact.source_session_id+"-"+i}><strong>{fact.field}: {fact.value}</strong><span>Evidence: “{fact.evidence}”</span><small>{fact.status||"pending"} · {Math.round((fact.confidence||0)*100)}% confidence</small></div>)}<button type="button" onClick={()=>navigate("/live-assist?contact_type="+kind+"&contact_id="+record.id+"&smart_listen=1")}>View full live call reports</button></div><pre>{JSON.stringify(draft.profile||{},null,2)}</pre></div>}
   {tab==='script'&&<>
    <div className="uwi-email-line"><label>Choose a script<select value={scriptId} onChange={e=>chooseScript(scripts.find(s=>s.id===e.target.value))}><option value="">New script</option>{scripts.map(s=><option value={s.id} key={s.id}>{s.name}</option>)}</select></label>
    <label>Script name<input value={scriptName} onChange={e=>setScriptName(e.target.value)}/></label></div>
    <p className="uwi-helper">Inline contact edits are saved to this card. Scripts are organization-private and can use {'{{FirstName}}'}, {'{{Email}}'}, {'{{Phone}}'}, and {'{{ProductInterest}}'}.</p>
    <textarea className="uwi-script-editor" rows={7} value={scriptText} onChange={e=>setScriptText(e.target.value)} placeholder="Hello {{FirstName}}, let's review your insurance goals..."/>
    <div className="uwi-btnrow"><button className="dcc-contact-primary-action uwi-save" onClick={saveScript} disabled={working}>Save Script</button><button onClick={()=>chooseScript(null)}>New Script</button></div>
    <div className="uwi-script-preview"><strong>Live agent preview</strong><p>{fillTokens(scriptText,draft)||'Start entering a script to preview it.'}</p></div>
   </>}
   {tab==='emails'&&<>
     <div className="uwi-email-line">
       <div className="border border-border p-3 rounded"><small>Email Engagement (behavioral, not AI intent)</small>
         <strong className="block text-2xl">{engagement?.score??0}/100 · {engagement?.tier||'cold'}</strong>
         <p className="uwi-helper">Mail opens, scanner clicks and provider acceptance do not count as verified human interest.</p>
       </div>
       <div className="border border-border p-3 rounded"><small>Marketing email consent</small>
         <strong className="block text-sm">{draft.email_consent_status||'unknown'}</strong>
         <p className="uwi-helper">{draft.email_consent_updated_at||'No consent provenance recorded'}</p>
       </div>
     </div>
     <label className="uwi-field">Consent evidence / source<input value={consentEvidence} onChange={e=>setConsentEvidence(e.target.value)} placeholder="Example: verbally opted in during appointment, date and agent" /></label>
     {draft.email_unsubscribed_at&&<label className="flex gap-2 items-center text-xs"><input type="checkbox" checked={reconsent} onChange={e=>setReconsent(e.target.checked)}/> I have documented separate renewed permission after unsubscribe</label>}
     <div className="uwi-btnrow"><button disabled={working} onClick={()=>updateConsent('opted_in')}>Record explicit opt-in</button><button disabled={working} onClick={()=>updateConsent('opted_out')}>Opt out</button><button disabled={working} onClick={()=>updateConsent('unknown')}>Mark unknown</button></div>
     <div className="uwi-btnrow"><button onClick={()=>reload()}><RefreshCw size={13}/> Refresh</button><button onClick={()=>navigate('/email-center?tab=engagement')}>Open Engagement Center</button></div>
     <div className="uwi-feed">{emails.length?emails.map(e=><div className="uwi-feed-row" key={e.id}><strong>{e.event_type}</strong><span>{e.provider||'Provider'} · {e.provider_message_id||'No provider reference'}</span><small>{e.occurred_at||e.created_date||''}</small></div>):<p className="uwi-empty">No verified email events for this contact. Only actual provider-linked activity will appear here.</p>}</div></>}
   {tab==="dialer"&&<ContactDialer contact={draft} kind={kind}/>}
   {tab==='notes'&&<><label className="uwi-field">{kind==='Client'?'Client Notes':'Prospect Notes / Headline'}<textarea rows={6} value={kind==='Client'?draft.notes||'':draft.headline||''} onChange={e=>change(kind==='Client'?'notes':'headline',e.target.value)}/></label></>}
  </div>
  <footer className="dcc-contact-savebar uwi-savebar">
   <span><ShieldCheck size={13}/> {kind} data restricted to this organization</span>
   <div className="uwi-btnrow"><span className="uwi-save-hint">{savingEmail?'Saving email…':dirty.current.size?dirty.current.size+' unsaved field(s)':'Changes audited on save'}</span><button type="button" className="dcc-contact-primary-action uwi-save" disabled={working||!dirty.current.size} onClick={()=>saveFields()}><Save size={13}/>Save {label}</button></div>
  </footer>
 </section>;
}
