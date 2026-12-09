import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Mail, RefreshCw, Plus, Save, FilePenLine, BarChart3, ShieldCheck, Send, ExternalLink } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useWorkspace } from '@/lib/workspace';
import { logEvent } from '@/lib/audit';
import '@/components/agent/AgentContactWorkspace.css';
import InsuranceAIEmailStudio from '@/components/email/InsuranceAIEmailStudio';
import {callFn} from '@/lib/api';
import {insuranceEngagement} from '@/lib/insuranceEngagement';

const TABS=['studio','templates','campaigns','engagement'];
const DEFAULT_TEMPLATE={name:'',subject:'',body_text:'',body_html:'',preview_text:'',category:'personal',status:'draft'};
const DEFAULT_CAMPAIGN={name:'',subject:'',body_text:'',body_html:'',template_id:'',audience:'prospect',status:'draft',recipients:'',sender_provider:'',sender_account:'',cta_url:''};
export default function EmailCenter(){
 const {agencyId,user}=useWorkspace();
 const [params,setParams]=useSearchParams();
 const tab=TABS.includes(params.get('tab'))?params.get('tab'):'templates';
 const [templates,setTemplates]=useState([]);
 const [campaigns,setCampaigns]=useState([]);
 const [events,setEvents]=useState([]);
 const [selectedTemplate,setSelectedTemplate]=useState('');
 const [selectedCampaign,setSelectedCampaign]=useState('');
 const [template,setTemplate]=useState(DEFAULT_TEMPLATE);
 const [campaign,setCampaign]=useState(DEFAULT_CAMPAIGN);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState('');
 const [loading,setLoading]=useState(true);
 const [senders,setSenders]=useState([]),[senderAddress,setSenderAddress]=useState(''),[mailingAddress,setMailingAddress]=useState('');
 const [sending,setSending]=useState(false),[preview,setPreview]=useState(null),[consented,setConsented]=useState(false);
 const [contacts,setContacts]=useState([]),[scores,setScores]=useState({});
 const [sendReport,setSendReport]=useState(null);
 const load=async()=>{
  if(!agencyId)return;
  setLoading(true);
  const r=await Promise.allSettled([
   base44.entities.InsuranceEmailTemplate.filter({agency_id:agencyId},{sort:'-updated_date',limit:200}),
   base44.entities.InsuranceEmailCampaign.filter({agency_id:agencyId},{sort:'-updated_date',limit:200}),
   base44.entities.InsuranceEmailEvent.filter({agency_id:agencyId},{sort:'-created_date',limit:400}),
   callFn('insuranceEmailOps',{action:'senders'}),
   base44.entities.Prospect.filter({agency_id:agencyId},{sort:'-updated_date',limit:250}),
   base44.entities.Client.filter({agency_id:agencyId},{sort:'-updated_date',limit:250}),
  ]);
  if(r[0].status==='fulfilled')setTemplates(r[0].value.items||[]);
  if(r[1].status==='fulfilled')setCampaigns(r[1].value.items||[]);
  if(r[2].status==='fulfilled')setEvents(r[2].value.items||[]);
  if(r[3].status==='fulfilled'){setSenders(r[3].value.senders||[]);setMailingAddress(r[3].value.mailing_address||'')}
  if(r[4].status==='fulfilled'||r[5].status==='fulfilled')setContacts([...(r[4].status==='fulfilled'?(r[4].value.items||[]).map(x=>({...x,contact_type:'Prospect'})):[]),...(r[5].status==='fulfilled'?(r[5].value.items||[]).map(x=>({...x,contact_type:'Client'})):[])]);
  setLoading(false);
 };
 useEffect(()=>{load()},[agencyId]);
 const editTemplate=(v)=>{setSelectedTemplate(v?.id||'');setTemplate(v?{name:v.name||'',subject:v.subject||'',body_text:v.body_text||'',body_html:v.body_html||'',preview_text:v.preview_text||'',category:v.category||'personal',status:v.status||'draft'}:DEFAULT_TEMPLATE);setMessage('')};
 const editCampaign=(v)=>{setSelectedCampaign(v?.id||'');setCampaign(v?{name:v.name||'',subject:v.subject||'',body_text:v.body_text||'',template_id:v.template_id||'',body_html:v.body_html||'',audience:v.audience||'prospect',status:v.status||'draft',recipients:(v.recipients||[]).join('\n'),sender_provider:v.sender_provider||'',sender_account:v.sender_account||'',cta_url:v.cta_url||''}:DEFAULT_CAMPAIGN);setMessage('')};
 const saveTemplate=async()=>{
  if(!template.name.trim()||!template.subject.trim())return setMessage('Template name and subject are required.');
  setBusy(true);setMessage('');
  try{
   const payload={agency_id:agencyId,name:template.name,subject:template.subject,body_text:template.body_text,body_html:template.body_html,preview_text:template.preview_text,category:template.category,status:template.status,updated_by:user?.id||''};
   const item=selectedTemplate?await base44.entities.InsuranceEmailTemplate.update(selectedTemplate,payload):await base44.entities.InsuranceEmailTemplate.create({...payload,created_by:user?.id||''});
   setSelectedTemplate(item.id);
   await logEvent({agencyId,user,entityType:'InsuranceEmailTemplate',entityId:item.id,entityLabel:item.name,action:selectedTemplate?'updated':'created',sourceType:'agent_input',detail:'Organization-scoped email template saved'});
   await load();setMessage('Template saved to this organization only.');
  }catch(e){setMessage('Unable to save template: '+e.message)}finally{setBusy(false)}
 };
 const saveCampaign=async()=>{
  if(!campaign.name.trim())return setMessage('Campaign name required.');
  setBusy(true);setMessage('');
  try{
   const recipients=campaign.recipients.split(/[\n,;]/).map(x=>x.trim()).filter(Boolean);
   const payload={agency_id:agencyId,name:campaign.name,subject:campaign.subject,body_text:campaign.body_text,template_id:campaign.template_id,body_html:campaign.body_html||'',sender_provider:campaign.sender_provider,sender_account:campaign.sender_account,cta_url:campaign.cta_url,
      audience:campaign.audience,recipients,status:'draft',created_by:user?.id||''};
   const item=selectedCampaign?await base44.entities.InsuranceEmailCampaign.update(selectedCampaign,payload):await base44.entities.InsuranceEmailCampaign.create(payload);
   setSelectedCampaign(item.id);
   await logEvent({agencyId,user,entityType:'InsuranceEmailCampaign',entityId:item.id,entityLabel:item.name,action:selectedCampaign?'updated':'created',sourceType:'agent_input',detail:'Tenant-scoped campaign draft saved, not sent'});
   await load();setMessage('Campaign saved as a draft. No emails have been sent.');
  }catch(e){setMessage('Campaign draft failed: '+e.message)}finally{setBusy(false)}
 };
 const suggestEligible=()=>{
  const scope=campaign.audience==='client'?'Client':campaign.audience==='prospect'?'Prospect':null;
  const eligible=contacts.filter(c=>(!scope||c.contact_type===scope)&&c.email_consent_status==='opted_in'&&!c.email_unsubscribed_at&&c.email);
  setCampaign(v=>({...v,recipients:[...new Set(eligible.map(c=>c.email.toLowerCase()))].slice(0,20).join('\n')}));
  setMessage(eligible.length?'Loaded up to 20 opted-in contacts. Review the audience and save before sending.':'No explicitly opted-in contacts found. Capture consent on individual contact cards first.');
 };
 const previewDraft=async()=>{
  setBusy(true);setMessage('');
  try{const r=await callFn('insuranceEmailOps',{action:'preview',campaign_id:selectedCampaign});setPreview(r)}
  catch(e){setMessage(e?.response?.data?.error||e?.message||'Could not preview saved campaign')}finally{setBusy(false)}
 };
 const sendCampaign=async()=>{
  if(!consented||!selectedCampaign)return setMessage('Confirm the campaign and save it before sending.');
  setSending(true);setMessage('');
  try{
   const r=await callFn('insuranceEmailOps',{action:'send',campaign_id:selectedCampaign,provider:campaign.sender_provider,confirm:true});
   setSendReport(r);setMessage(r.sent+' message(s) accepted by the email provider. Verify inbox delivery separately.');
   setConsented(false);await load();
  }catch(e){setMessage('Send blocked: '+(e?.response?.data?.error||e?.message||'Unknown provider error'))}
  finally{setSending(false)}
 };
 const testSender=async provider=>{
  setBusy(true);setMessage('');
  try{const r=await callFn('insuranceEmailOps',{action:'testSender',provider});
   setMessage('Verified '+r.provider+' sender '+r.sender+'. No email was sent.')}
  catch(e){setMessage('Sender verification: '+(e?.response?.data?.error||e?.message||'Unavailable'))}
  finally{setBusy(false)}
 };
 const syncGmailReplies=async()=>{
  if(!window.confirm('Check up to eight of this organization’s recent Gmail threads for matching replies? This reads metadata only and sends no emails.'))return;
  setBusy(true);setMessage('');
  try{const r=await callFn('insuranceEmailOps',{action:'syncReplies',confirm:true});
   setMessage('Read '+r.threads_checked+' sent Gmail threads; recorded '+r.new_replies+' newly verified reply event(s).');await load();}
  catch(e){setMessage('Reply sync: '+(e?.response?.data?.error||e?.message||'Unavailable'))}
  finally{setBusy(false)}
 };
 const saveMailing=async()=>{
  setBusy(true);setMessage('');
  try{await callFn('insuranceEmailOps',{action:'setMailingAddress',mailing_address:mailingAddress});
   setMessage('Agency mailing address saved.');await load();
  }catch(e){setMessage(e?.response?.data?.error||e?.message||'Could not save address')}finally{setBusy(false)}
 };
 const kinds=['sent','delivered','opened','clicked','bounced','unsubscribed'];
 return <div className="rise space-y-6">
  <div className="flex flex-wrap items-end justify-between gap-4">
   <div><p className="eyebrow">UnderWriterIQ communications</p><h1 className="display mt-1.5 text-[40px] leading-none">Email Campaigns & Engagement</h1>
    <p className="mt-2 text-sm text-muted-foreground">Debt Call Coach-style templates, campaign drafts and verified engagement — isolated to your organization.</p></div>
   <button className="rounded-sm border border-border px-3 py-2 text-xs" onClick={load}><RefreshCw className="mr-1.5 inline h-3.5 w-3.5"/>Refresh</button>
  </div>
  <section className="border border-border bg-card p-4 text-sm">
   <p className="flex items-center gap-2 font-medium"><ShieldCheck className="h-4 w-4"/> Google account setup is optional during registration.</p>
   <p className="mt-2 text-xs leading-relaxed text-muted-foreground">Templates and campaigns are private to this account. Connecting Gmail/Google Workspace later requires OAuth authorization. Selecting Gmail in signup alone does not authorize sending. Until a verified mail connection and event receiver are active, campaigns remain drafts and engagement reports show only confirmed events.</p>
   <Link to="/settings" className="mt-2 inline-block text-xs underline underline-offset-4">Configure Google email in Settings</Link>
  </section>
  <section className="border border-border bg-card p-4 space-y-3">
    <p className="text-sm font-semibold">Verified email sender & legal mailing address</p>
    <p className="text-xs text-muted-foreground">Gmail and Microsoft Outlook can send only after their integration is reauthorized for mail sending; Zoho is not yet an active send provider. The agency address appears in every marketing email and unsubscribe footer.</p>
    <div className="flex flex-wrap gap-3 items-end">
      <label className="flex-1 text-xs min-w-[230px]">Agency postal address <input value={mailingAddress} onChange={e=>setMailingAddress(e.target.value)} placeholder="Street, city, state, ZIP" className="w-full mt-1 border border-border bg-background p-2 rounded" /></label>
      <button type="button" disabled={busy||mailingAddress.length<15} onClick={saveMailing} className="border border-border rounded px-3 py-2 text-xs font-semibold">Save mailing address</button>
      <Link to="/integrations" className="border border-border rounded px-3 py-2 text-xs">Manage Gmail / Outlook authorization</Link>
    </div>
    <p className="text-xs text-muted-foreground">Authorized providers: {senders.filter(x=>x.connected&&x.send_supported).map(x=>x.label||x.provider).join(', ')||'None currently verified for sending'}</p>
    <div className="flex flex-wrap gap-2"><button type="button" disabled={busy} onClick={()=>testSender('gmail')} className="border border-border px-3 py-2 rounded text-xs">Verify Gmail sender (no send)</button><button type="button" disabled={busy} onClick={()=>testSender('outlook_email')} className="border border-border px-3 py-2 rounded text-xs">Verify Outlook sender (no send)</button><button type="button" disabled={busy} onClick={syncGmailReplies} className="border border-border px-3 py-2 rounded text-xs">Check real Gmail replies</button></div>
   </section>
  <nav className="flex flex-wrap gap-2 border-b border-border pb-3">
   {TABS.map(t=><button key={t} onClick={()=>{setParams({tab:t});setMessage('')}} className={'rounded-sm border px-4 py-2 text-xs '+(tab===t?'border-foreground bg-foreground text-background':'border-border text-muted-foreground')}>{t==='studio'?'AI Email Studio':t==='templates'?'Email Templates':t==='campaigns'?'Campaign Manager':'Engagement Report'}</button>)}
  </nav>
  {message&&<div role="status" className="border border-border bg-card p-3 text-xs">{message}</div>}
  {loading?<p className="text-sm text-muted-foreground">Loading organization email data…</p>:tab==='studio'?<InsuranceAIEmailStudio onApproved={load}/>:tab==='templates'?<div className="grid gap-5 lg:grid-cols-[260px_1fr]">
   <aside className="space-y-2"><button className="flex w-full items-center gap-2 border border-border p-3 text-xs" onClick={()=>editTemplate(null)}><Plus size={14}/>New template</button>
    {templates.map(t=><button key={t.id} onClick={()=>editTemplate(t)} className={'block w-full border p-3 text-left '+(selectedTemplate===t.id?'border-foreground':'border-border')}><strong className="block text-xs">{t.name}</strong><span className="text-[11px] text-muted-foreground">{t.subject||'No subject'} · {t.status}</span></button>)}
    {!templates.length&&<p className="text-xs text-muted-foreground">No templates for this organization yet.</p>}
   </aside>
   <section className="dcc-contact-card uwi-workspace p-5">
    <h2 className="mb-4 flex items-center gap-2 text-[15px] font-semibold text-[#ecf0eb]"><FilePenLine size={16}/> Template Editor</h2>
    <div className="space-y-3">
     <label className="uwi-field">Template name<input value={template.name} onChange={e=>setTemplate(v=>({...v,name:e.target.value}))}/></label>
     <div className="uwi-email-line"><label>Category<select value={template.category} onChange={e=>setTemplate(v=>({...v,category:e.target.value}))}><option value="personal">Personal</option><option value="appointment">Appointment</option><option value="follow_up">Follow-up</option><option value="onboarding">Onboarding</option><option value="product_education">Product education</option></select></label>
      <label>Status<select value={template.status} onChange={e=>setTemplate(v=>({...v,status:e.target.value}))}><option value="draft">Draft</option><option value="active">Active</option><option value="archived">Archived</option></select></label></div>
     <label className="uwi-field">Subject<input value={template.subject} onChange={e=>setTemplate(v=>({...v,subject:e.target.value}))}/></label>
     <label className="uwi-field">Preview text<input value={template.preview_text||''} onChange={e=>setTemplate(v=>({...v,preview_text:e.target.value}))}/></label>
     <label className="uwi-field">Plain-text email<textarea rows={8} value={template.body_text} onChange={e=>setTemplate(v=>({...v,body_text:e.target.value}))} placeholder="Hi {{FirstName}}, thank you for speaking with me…"/></label>
     <label className="uwi-field">HTML email source<textarea rows={10} spellCheck={false} value={template.body_html||''} onChange={e=>setTemplate(v=>({...v,body_html:e.target.value}))} placeholder="Complete table-based HTML from the AI Email Studio…"/></label>
     {!!template.body_html&&<iframe title="Sandboxed email preview" sandbox="" referrerPolicy="no-referrer" srcDoc={template.body_html} style={{width:'100%',height:390,background:'white',border:'1px solid #bbb'}}/>}
     <p className="uwi-helper">Personalization: {'{{FirstName}}'}, {'{{LastName}}'}, {'{{FullName}}'}, {'{{Email}}'}, {'{{Phone}}'}, {'{{ProductInterest}}'}. Store organization-approved content only.</p>
     <button className="dcc-contact-primary-action uwi-save" disabled={busy} onClick={saveTemplate}><Save size={13}/>{busy?'Saving…':'Save Template'}</button>
    </div>
   </section>
  </div>:tab==='campaigns'?<div className="grid gap-5 lg:grid-cols-[260px_1fr]">
   <aside className="space-y-2"><button className="flex w-full items-center gap-2 border border-border p-3 text-xs" onClick={()=>editCampaign(null)}><Plus size={14}/>New campaign</button>
    {campaigns.map(c=><button key={c.id} onClick={()=>editCampaign(c)} className={'block w-full border p-3 text-left '+(selectedCampaign===c.id?'border-foreground':'border-border')}><strong className="block text-xs">{c.name}</strong><span className="text-[11px] text-muted-foreground">{c.status} · {(c.recipients||[]).length} recipients</span></button>)}
    {!campaigns.length&&<p className="text-xs text-muted-foreground">No campaign drafts yet.</p>}
   </aside>
   <section className="dcc-contact-card uwi-workspace p-5">
    <h2 className="mb-4 flex items-center gap-2 text-[15px] font-semibold text-[#ecf0eb]"><Mail size={16}/> Campaign Builder</h2>
    <div className="space-y-3">
     <label className="uwi-field">Campaign name<input value={campaign.name} onChange={e=>setCampaign(v=>({...v,name:e.target.value}))}/></label>
     <div className="uwi-email-line"><label>Audience<select value={campaign.audience} onChange={e=>setCampaign(v=>({...v,audience:e.target.value}))}><option value="prospect">Prospects</option><option value="client">Clients</option><option value="manual">Selected recipients</option></select></label>
      <label>Template<select value={campaign.template_id} onChange={e=>setCampaign(v=>({...v,template_id:e.target.value,subject:templates.find(x=>x.id===e.target.value)?.subject||v.subject,body_text:templates.find(x=>x.id===e.target.value)?.body_text||v.body_text,body_html:templates.find(x=>x.id===e.target.value)?.body_html||v.body_html}))}><option value="">Choose template</option>{templates.filter(x=>x.status==='active').map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label></div>
     <label className="uwi-field">Subject<input value={campaign.subject} onChange={e=>setCampaign(v=>({...v,subject:e.target.value}))}/></label>
     <label className="uwi-field">Campaign message<textarea rows={9} value={campaign.body_text} onChange={e=>setCampaign(v=>({...v,body_text:e.target.value}))}/></label>
     <div className="uwi-email-line"><label>Send using<select value={campaign.sender_provider} onChange={e=>{const p=e.target.value;setCampaign(v=>({...v,sender_provider:p,sender_account:senders.find(x=>x.provider===p)?.label||''}))}}><option value="">Select verified provider</option>{senders.filter(x=>x.connected&&x.send_supported).map(x=><option key={x.provider} value={x.provider}>{x.provider==='gmail'?'Google Gmail':'Microsoft Outlook'} · {x.label}</option>)}</select></label><label>HTTPS call-to-action URL<input placeholder="https://your-company.com/schedule" value={campaign.cta_url} onChange={e=>setCampaign(v=>({...v,cta_url:e.target.value}))}/></label></div>
     <p className="uwi-helper">Supported: Gmail / Microsoft Outlook with newly authorized send scope. Zoho Mail requires a verified send adapter and is not presented as connected for delivery. Configure permissions in Integrations.</p>
     <label className="uwi-field">Recipients (one email per line)<textarea rows={6} value={campaign.recipients} onChange={e=>setCampaign(v=>({...v,recipients:e.target.value}))}/></label>
     <div className="flex flex-wrap gap-2 items-center"><button className="rounded border border-border px-3 py-2 text-xs" onClick={suggestEligible}>Load opted-in contacts (max 20)</button><span className="text-[11px] text-muted-foreground">{contacts.filter(x=>x.email_consent_status==='opted_in'&&!x.email_unsubscribed_at).length} opted-in contacts among loaded records</span></div>
     <p className="uwi-helper">Sending requires explicit confirmation, a real verified Gmail/Outlook authorization, a physical mailing address, and organization-scoped opt-in records. Opens and scanner clicks are not scored as human engagement. A campaign is never sent automatically by saving.</p>
     <label className="flex gap-2 items-start text-xs"><input type="checkbox" checked={consented} onChange={e=>setConsented(e.target.checked)} className="mt-1"/><span>I confirm these recipients have consented to promotional communications, the email content is approved, and I authorize sending this saved campaign now.</span></label>
     <div className="flex flex-wrap gap-2"><button className="dcc-contact-primary-action uwi-save" onClick={saveCampaign} disabled={busy}><Save size={13}/>Save Campaign Draft</button><button className="rounded border border-border px-3 py-2 text-xs flex gap-2 items-center" onClick={previewDraft} disabled={!selectedCampaign}><ExternalLink size={13}/> Preview saved version</button><button className="rounded bg-emerald-800 text-white px-3 py-2 text-xs flex gap-2 items-center disabled:opacity-50" onClick={sendCampaign} disabled={busy||sending||!selectedCampaign||!consented||!campaign.sender_provider}><Send size={13}/>{sending?'Sending…':'Send this batch'}</button></div>
     {!!preview&&<div className="border border-border p-3"><p className="text-xs mb-2">Preview to: {preview.to} · {preview.subject}</p>{preview.html?<iframe title="Preview campaign" sandbox="" referrerPolicy="no-referrer" srcDoc={preview.html} style={{background:'white',height:370,width:'100%'}}/>:<pre className="whitespace-pre-wrap text-xs">{preview.body_text}</pre>}</div>}
     {!!sendReport&&<div className="border border-border p-3 text-xs"><strong>Delivery report · {sendReport.sent}/{sendReport.attempted} accepted by provider</strong>{sendReport.results?.map((r,i)=><p key={i}>{r.recipient} · {r.status}{r.error?' · '+r.error:''}</p>)}</div>}
    </div>
   </section>
  </div>:<section className="space-y-5">
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3">{kinds.map(k=><div key={k} className="border border-border bg-card p-4"><p className="eyebrow">{k}</p><p className="display mt-2 text-3xl">{events.filter(e=>e.event_type===k).length}</p></div>)}</div>
    <div className="border border-border bg-card p-4 space-y-4">
     <h2 className="flex items-center gap-2 text-base font-semibold"><BarChart3 size={16}/> Insurance engagement scorecard</h2>
     <p className="text-xs text-muted-foreground">Engagement reflects confirmed conversational or appointment actions. Mail opens and unknown or automated clicks do not increase scores. This score is separate from Live AI intent, prospect suitability, and policy recommendations.</p>
     <div className="grid grid-cols-2 md:grid-cols-4 gap-2">{['Hot','Engaged','Warming','Cold'].map(t=><div key={t} className="border border-border p-3"><strong className="block text-2xl">{contacts.filter(c=>insuranceEngagement(events,c.contact_type,c.id).tier===t).length}</strong><span className="text-xs text-muted-foreground">{t}</span></div>)}</div>
     <div className="overflow-x-auto max-h-[480px]"><table className="w-full text-xs"><thead><tr className="text-left border-b border-border"><th className="p-2">Contact</th><th className="p-2">Category</th><th className="p-2">Score</th><th className="p-2">Tier</th><th className="p-2">Notes</th></tr></thead><tbody>{contacts.map(c=>{const s=insuranceEngagement(events,c.contact_type,c.id);return <tr key={c.contact_type+c.id} className="border-b border-border"><td className="p-2"><Link className="underline" to={c.contact_type==='Client'?'/clients/'+c.id:'/prospects/'+c.id}>{c.full_name||c.email}</Link></td><td className="p-2">{c.contact_type}</td><td className="p-2 font-semibold">{s.score}/100</td><td className="p-2">{s.tier}</td><td className="p-2 text-muted-foreground">{s.blocked?'Opted out / bounced':s.reasons.slice(-2).join(', ')||'No verified human engagement yet'}</td></tr>})}</tbody></table></div>
    </div>
    <h2 className="flex items-center gap-2 text-base font-medium"><BarChart3 size={16}/> Provider-linked events</h2>
    <div className="border border-border bg-card">{events.length?events.map(e=><div key={e.id} className="flex flex-wrap justify-between gap-2 border-b border-border p-3 text-xs"><span>{e.event_type} · {e.provider||'unknown provider'}</span><span className="text-muted-foreground">{e.provider_message_id||'no external receipt'} · {e.occurred_at||e.created_date}</span></div>):<p className="p-6 text-sm text-muted-foreground">No verified sent, open or click events in this organization yet. No metrics are fabricated.</p>}</div>
  </section>}
 </div>
}
