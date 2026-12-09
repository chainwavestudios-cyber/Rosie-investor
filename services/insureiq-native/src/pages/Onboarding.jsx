import {useEffect,useRef,useState} from 'react';
import {ArrowRight,ArrowLeft,Check,ShieldCheck,Users,Building2,UserRound,BriefcaseBusiness,Phone,LockKeyhole} from 'lucide-react';
import {callFn} from '@/lib/api';
import {useAuth} from '@/lib/AuthContext';
import {TOOL_BY_KEY} from '@/lib/integrations';
import {readOAuthDraft,clearOAuthDraft} from '@/lib/onboardingOAuthDraft';
import {postWorkspaceSetupDestination} from '@/lib/coreOnboardingSetup';
import {continueFromIntegrationStep} from '@/lib/onboardingContinuePolicy';
import IntegrationPicker from '@/components/workspace/IntegrationPicker';
import AbracadabraFirst from '@/components/onboarding/AbracadabraFirst';
import {normalizeAbracadabraChoice} from '@/lib/abracadabraOnboardingPolicy';
import AiProviderPicker from '@/components/workspace/AiProviderPicker';
import {ACCOUNT_KINDS,DOMAIN_ROOT,normalizeSubdomain,subdomainError} from '@/lib/subdomains';
import './Onboarding.css';

const LOGO='/assets/insureiq-onboarding.jpeg';
const stages=['Abracadabra','Workspace type','Company details','Team & tools','Finish'];
const defaults={name:'',city:'',state:'',join_code:'',account_kind:'agency',org_type:'team',retention_days:'2555',backup_provider:'none',backup_endpoint:'',backup_time:'02:00'};
export default function Onboarding(){
 const {user,coreSession,logout}=useAuth();
 const [mode,setMode]=useState('create'),[step,setStep]=useState(0),[form,setForm]=useState(defaults);
 const [subdomain,setSubdomain]=useState(''),[touched,setTouched]=useState(false);
 const [meetingTool,setMeetingTool]=useState('google_meet'),[integrations,setIntegrations]=useState([]),[aiProviders,setAiProviders]=useState(['claude','openai','gemini']);
 const [phoneSetup,setPhoneSetup]=useState(true),[phoneType,setPhoneType]=useState('local'),[areaCode,setAreaCode]=useState(''),[phoneProvider,setPhoneProvider]=useState('managed');
 const [busy,setBusy]=useState(false),[error,setError]=useState('');
 const [privacyChoice,setPrivacyChoice]=useState('unselected');
 const resumeOnce=useRef('');
 const kind=ACCOUNT_KINDS.find(x=>x.key===form.account_kind)||ACCOUNT_KINDS[1];
 const patch=(changes)=>{const next={...form,...changes};if(!touched&&('name' in changes ||'account_kind' in changes))setSubdomain(normalizeSubdomain(next.name));setForm(next);setError('');};
 const oauthTools=integrations.filter(k=>Boolean(TOOL_BY_KEY[k]?.connector));
 // Save setup intent first. Core organization consent begins only after enrollment.
 const handleIntegrationSelection=selected=>{setIntegrations(selected);setError('')};
 useEffect(()=>{
  if(!user?.id||resumeOnce.current===user.id)return;
  resumeOnce.current=user.id;
  const draft=readOAuthDraft(sessionStorage,user.id);
  if(!draft)return;
  setStep(3);setMode(draft.state.mode==='join'?'join':'create');
  setForm(previous=>({...previous,...draft.form}));setSubdomain(draft.state.subdomain||'');setTouched(true);
  setMeetingTool(draft.state.meetingTool||'google_meet');setIntegrations(draft.state.integrations||[]);
  setAiProviders(draft.state.aiProviders||[]);setPrivacyChoice(draft.state.privacyChoice||'unselected');
  setPhoneSetup(draft.state.phoneSetup);setPhoneType(draft.state.phoneType||'local');setAreaCode(draft.state.areaCode||'');
  setPhoneProvider(draft.state.phoneProvider||'managed');
  setError('Your saved setup choices are restored. Complete workspace setup before authorizing organization services in Rosie Core.');
 },[user?.id]);
 const next=()=>{
  if(step===0){
   if(privacyChoice==='unselected'){setError('Choose Prepare Abracadabra or Continue without encrypted sync before proceeding.');return;}
   setError('');setStep(1);return;
  }
  if(step===2&&(!form.name.trim()||(kind.address&&subdomainError(subdomain)))){
   setError(!form.name.trim()?'Enter an organization name.':subdomainError(subdomain));return;
  }
  if(step===3){
   const gate=continueFromIntegrationStep({selectedNativeKeys:oauthTools,privacyChoice});
   // Not-yet-verified OAuth and Abracadabra pairing are both safe to defer;
   // no connector, email send or protected data sync is activated by Next.
   setPrivacyChoice(gate.privacyChoice);
   setError('');
   setStep(gate.nextStep);
   return;
  }
  setError('');setStep(x=>Math.min(4,x+1));
 };
 const submit=async(e)=>{e.preventDefault();if(mode==='create'&&step<4){next();return;}setBusy(true);setError('');try{const result=await callFn('provisionAgency',{mode,abracadabra_onboarding_choice:normalizeAbracadabraChoice(privacyChoice),...form,subdomain:kind.address?subdomain:'',meeting_tool:meetingTool,integrations,ai_providers:aiProviders,phone_setup_requested:phoneSetup,requested_number_type:phoneType,requested_area_code:areaCode,twilio_provider_mode:phoneProvider});if(result?.core_membership_verified!==true)throw new Error('Core organization access was not verified. Please retry setup.');clearOAuthDraft(sessionStorage);window.location.assign(postWorkspaceSetupDestination({integrations,mode,phoneSetup}));}catch(ex){setError(ex?.response?.data?.error||ex?.message||'Unable to complete setup.');setBusy(false);}};
 const card=(label,desc,active,click,Icon)=><button type="button" aria-pressed={active} onClick={click} className={'iq-select '+(active?'selected':'')}><Icon size={22}/><strong>{label}</strong><small>{desc}</small><span className="iq-dot"/></button>;
 if(coreSession?.existing_workspace_pending)return <div className="iq-boarding"><div className="mx-auto max-w-lg px-6 py-20"><img src={LOGO} alt="InsureIQ" className="mb-8 max-h-24"/><h1 className="mb-4 text-2xl font-semibold">Confirm your organization access</h1><p className="mb-4">You are signed in with Rosie Core as <strong>{user?.email}</strong>. Your InsureIQ workspace needs its current organization and seat verified before it can open.</p><p className="mb-6 text-sm">Refresh access after your agency administrator changes your seat. A removed membership requires administrator help.</p>{error&&<p role="alert" className="mb-4 text-destructive">{error}</p>}<button className="iq-next" disabled={busy} onClick={async()=>{setBusy(true);setError('');try{await callFn('provisionAgency',{mode:'resume'});window.location.assign('/')}catch(e){setError(e?.response?.data?.error||'Organization access could not be refreshed. Ask your agency administrator for help.');setBusy(false)}}}>{busy?'Verifying…':'Refresh organization access'}</button><button className="ml-4 text-sm underline" disabled={busy} onClick={()=>logout()}>Sign out</button></div></div>;
 return <div className="iq-boarding">
  <div className="iq-top"><span>InsureIQ <em> / Onboarding</em></span><span>Need help? <b>InsureIQ Support</b></span></div>
  <div className="iq-wrap">
   <header className="iq-heading iq-brand-top"><img src={LOGO} alt="InsureIQ — Insurance Intelligence Platform"/></header>
   <div className="iq-frame">
    <aside className="iq-sidebar">
     <div className="iq-glint"/><div className="iq-eyebrow">WELCOME TO INSUREIQ</div><h2>{step===0?'Your privacy comes first':mode==='join'?'Join your workspace':step===4?'Your workspace starts here':step===3?'Your team. Your tools.':'Set up your InsureIQ workspace'}</h2>
     <p>One secure home for your agency, your customers, and your team.</p>
     <div className="iq-message" role="status">Signed in with Rosie Core: <strong>{user?.email||'Not verified'}</strong>. Your provider accounts are connected separately. Their consent does not change your InsureIQ organization or seat.</div>
     <div className="iq-benefits"><div><Building2/><span><b>Your business, your workspace</b><small>Private, organization-scoped data and tools.</small></span></div><div><Users/><span><b>Collaborate with confidence</b><small>Roles, invitations and team workflows.</small></span></div><div><ShieldCheck/><span><b>Security-minded design</b><small>Access control and audit visibility.</small></span></div></div>
     <div className="iq-sidebar-bottom"><LockKeyhole size={18}/> Built for insurance professionals</div>
    </aside>
    <article className="iq-workspace">
     <div className="iq-form-scroll">
     {step===0?<AbracadabraFirst choice={privacyChoice} onChoice={x=>{setPrivacyChoice(x);setError('')}} userEmail={user?.email}/>:mode==='join'?<><div className="iq-kicker">EXISTING WORKSPACE</div><h2>Join with an invitation</h2><p>Enter the email-specific invitation code issued by your agency administrator.</p><label className="iq-field">Invitation code<input value={form.join_code} onChange={e=>patch({join_code:e.target.value.toUpperCase()})} placeholder="Invitation code"/></label><div className="iq-message">Use the email address that received the invitation. Access is checked by the server.</div></>:
     step===1?<><div className="iq-kicker">STEP 01 — WORKSPACE TYPE</div><h2>Let's get started</h2><p>Choose how you'd like to use InsureIQ.</p><div className="iq-cards two">{card('Create a workspace','Start an insurance workspace',true,()=>{},Building2)}{card('Join with a code','Join an existing agency or brokerage',false,()=>{setMode('join');setError('');},Users)}</div><h3>What's your account type?</h3><p>We'll tailor the workspace around your organization.</p><div className="iq-cards three">{ACCOUNT_KINDS.map(x=><div key={x.key}>{card(x.label,x.blurb,form.account_kind===x.key,()=>patch({account_kind:x.key,org_type:x.key==='individual'?'individual':'team'}),x.key==='brokerage'?BriefcaseBusiness:x.key==='agency'?Users:UserRound)}</div>)}</div><div className="iq-message">You can manage teammates, phone service, and integrations after launch.</div></>:
     step===2?<><div className="iq-kicker">STEP 02 — COMPANY DETAILS</div><h2>Workspace setup</h2><p>Configure your organization's workspace, address, and preferences.</p><div className="iq-fields"><label className="iq-field span2">Workspace name <i>*</i><input value={form.name} onChange={e=>patch({name:e.target.value})} placeholder="Your organization name"/></label><label className="iq-field">City<input value={form.city} onChange={e=>patch({city:e.target.value})} placeholder="City"/></label><label className="iq-field">State<input maxLength={2} value={form.state} onChange={e=>patch({state:e.target.value.toUpperCase()})} placeholder="OH"/></label>{kind.address&&<label className="iq-field span2">Requested workspace address<div className="iq-domain"><input value={subdomain} onChange={e=>{setTouched(true);setSubdomain(normalizeSubdomain(e.target.value));}}/><span>.{DOMAIN_ROOT}</span></div><small>{subdomainError(subdomain)||'Availability is checked on creation; domain activation may require additional configuration.'}</small></label>}<label className="iq-field">Record retention<select value={form.retention_days} onChange={e=>patch({retention_days:e.target.value})}><option value="1095">3 years</option><option value="1825">5 years</option><option value="2555">7 years</option><option value="3650">10 years</option></select></label><label className="iq-field">Backup destination<select value={form.backup_provider} onChange={e=>patch({backup_provider:e.target.value})}><option value="none">Set up later</option><option value="sql">External SQL</option><option value="s3">S3-compatible</option><option value="backblaze">Backblaze B2</option><option value="dropbox">Dropbox</option></select></label>{form.backup_provider!=='none'&&<><label className="iq-field">Backup endpoint<input value={form.backup_endpoint} onChange={e=>patch({backup_endpoint:e.target.value})}/></label><label className="iq-field">Preferred backup time<input type="time" value={form.backup_time} onChange={e=>patch({backup_time:e.target.value})}/></label></>}</div><div className="iq-message">Backup settings are preferences only; scheduled backups require separate activation and verification.</div></>:
     step===3?<><div className="iq-kicker">STEP 03 — TEAM & TOOLS</div><h2>Connect your workflow</h2><p>Choose the services your organization wants to use. We save these choices, create or join your workspace, and verify your organization access with Rosie Core. Then you can authorize Gmail, Google Calendar, Google Drive and Dropbox in Core. Other services are set up in Integrations after launch.</p><section className="iq-picker"><IntegrationPicker integrations={integrations} meetingTool={meetingTool} onIntegrations={handleIntegrationSelection} onMeetingTool={setMeetingTool}/></section>
 <section className="iq-picker space-y-3" aria-label="Selected organization service setup"><h3>Organization services after workspace setup</h3><p className="text-xs">Your {integrations.length} selected service(s) are saved as setup choices. No provider account is connected by selecting it. Gmail, Calendar, Drive and Dropbox authorization continues in Rosie Core after your workspace and seat are verified.</p><div className="flex flex-wrap gap-2">{integrations.map(key=><span key={key} className="rounded border border-border px-3 py-2 text-xs">{TOOL_BY_KEY[key]?.label||key} · Setup pending</span>)}</div></section>
 <div className="iq-message">Abracadabra was chosen at the first security screen: {privacyChoice==='request_encrypted'?'Prepare encryption (not yet paired)':'Defer protected-data sync'}. <button type="button" className="underline" onClick={()=>setStep(0)}>Review privacy choice</button>. No encryption or cross-product grant is activated by setup.</div><h3>AI providers</h3><section className="iq-picker"><AiProviderPicker value={aiProviders} onChange={setAiProviders}/></section><h3><Phone size={20}/> Agency phone setup</h3><label className="iq-phone"><input type="checkbox" checked={phoneSetup} onChange={e=>setPhoneSetup(e.target.checked)}/><span><b>Set up a phone number after launch</b><small>Choose a dedicated InsureIQ-managed Twilio subaccount or connect your own existing Twilio account after creating your workspace.</small></span></label>{phoneSetup&&<div className="iq-fields"><label className="iq-field span2">Phone account ownership<select value={phoneProvider} onChange={e=>setPhoneProvider(e.target.value)}><option value="managed">Create a dedicated InsureIQ-managed Twilio subaccount</option><option value="existing">Connect an existing Twilio account I own</option></select><small>{phoneProvider==='existing'?'Verify your Twilio Account SID and Auth Token securely in Settings. Your existing numbers will stay in your account and remain billed by Twilio.':'An agency-isolated subaccount will be provisioned when you enable phone services.'}</small></label>{phoneProvider==='managed'&&<><label className="iq-field">Number type<select value={phoneType} onChange={e=>setPhoneType(e.target.value)}><option value="local">Local</option><option value="toll_free">Toll-free</option></select></label><label className="iq-field">Preferred area code<input value={areaCode} disabled={phoneType==='toll_free'} onChange={e=>setAreaCode(e.target.value.replace(/\D/g,'').slice(0,3))} placeholder="216"/></label></>}</div>}<div className="iq-message">No phone numbers, SMS registrations, or paid services are activated in this step.</div></>:
     <><div className="iq-kicker">STEP 04 — REVIEW & LAUNCH</div><h2>Workspace setup summary</h2><p>Review your selections before creating your InsureIQ workspace.</p><div className="iq-summary">{[['Workspace name',form.name],['Account type',kind.label],['Location',[form.city,form.state].filter(Boolean).join(', ')||'Not specified'],['Workspace address',kind.address?subdomain+'.'+DOMAIN_ROOT:'Shared InsureIQ platform'],['Meeting tool',meetingTool.replaceAll('_',' ')],['Integrations',integrations.length+' selected · authorization after workspace setup'],['Abracadabra',privacyChoice==='request_encrypted'?'Requested — pairing not yet verified':privacyChoice==='defer'?'Deferred — no encrypted sync':'Not chosen'],['AI providers',aiProviders.length+' selected'],['Phone setup',phoneSetup?(phoneProvider==='existing'?'Connect my existing Twilio account':(phoneType==='toll_free'?'Toll-free number preference saved':('Local '+(areaCode||'any area code')+' preference saved'))):'Set up later']].map(([k,v])=><div key={k}><span>{k}</span><strong>{v}</strong></div>)}</div><div className="iq-message"><ShieldCheck size={18}/> You will be able to invite your team and configure live phone services after creating the workspace.</div></>}
     {error&&<div className="iq-error" role="alert">{error}</div>}
     </div>
     {mode==='create'&&step===3&&<div role="status" className="iq-message" style={{margin:'8px 16px',padding:'10px 12px'}}>
       You can continue now. {integrations.length} service setup choice(s) saved for review. Organization provider authorization follows verified workspace enrollment. {privacyChoice==='unselected'?'Abracadabra will default to deferred, with protected-data sync disabled.':'Abracadabra setup is not active until pairing is verified.'}
       {error&&<p role="alert" style={{marginTop:6,fontWeight:700}}>{error}</p>}
     </div>}
     <form onSubmit={submit} className="iq-actions"><button type="button" className="iq-back" disabled={mode==='create'&&step===0} onClick={()=>{if(mode==='join'){setMode('create');setStep(0);}else setStep(x=>Math.max(0,x-1));setError('');}}><ArrowLeft size={17}/> Back</button>{mode==='create'&&step<4?<button type="button" className="iq-primary" onClick={next}>{step===0?'Continue to account setup':step===3?'Continue to review':'Continue'} <ArrowRight size={18}/></button>:<button className="iq-primary" type="submit" disabled={busy||mode==='join'&&!form.join_code.trim()}>{busy?'Setting up…':mode==='join'?'Join workspace':'Launch InsureIQ'} <ArrowRight size={18}/></button>}</form>
     <nav className="iq-steps iq-panel-steps" aria-label="Onboarding progress">{stages.map((s,i)=><div key={s} aria-current={step===i?'step':undefined} className={step===i?'active':step>i?'done':''}><span>{step>i?<Check size={15}/>:i+1}</span><small>{s}</small></div>)}</nav>
    </article>
   </div>
   <footer className="iq-footer"><span><b>InsureIQ</b> | Insurance Intelligence Platform</span><span><ShieldCheck size={16}/> Secure onboarding | InsureIQ Support</span></footer>
  </div>
 </div>;
}