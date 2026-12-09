import {useCallback,useEffect,useMemo,useState} from 'react';
import {Link} from 'react-router-dom';
import {Button} from '@/components/ui/button';
import {INTEGRATION_GROUPS,MEETING_TOOLS} from '@/lib/integrations';
import {callFn} from '@/lib/api';
import {useAuth} from '@/lib/AuthContext';
import {useWorkspace} from '@/lib/workspace';
import {usePlatformOperator} from '@/lib/usePlatformOperator';
import {CheckCircle2, CircleAlert, Plug, RefreshCw, Search} from 'lucide-react';
const CORE_PROVIDERS=[{key:'gmail',label:'Gmail'},{key:'googlecalendar',label:'Google Calendar'},{key:'googledrive',label:'Google Drive'},{key:'dropbox',label:'Dropbox'}];
const stage=(item,chosen)=>{
 if(item?.status==='connected'&&item?.verified_at)return 'Verified connection';
 if(item?.status==='syncing'&&item?.verified_at)return 'Syncing';
 if(item?.status==='error')return 'Connection error';
 return chosen?'Selected · not connected':'Not selected';
};
function hasVerifiedConnection(connection) {
 return Boolean(connection?.verified_at && ['connected', 'syncing'].includes(connection.status));
}

export default function IntegrationCenter(){
 const {agency,user}=useWorkspace();
 const {isPlatformOperator}=usePlatformOperator();
 const {logout}=useAuth();
 const [data,setData]=useState(null),[selection,setSelection]=useState([]),[meeting,setMeeting]=useState('google_meet'),[search,setSearch]=useState('');
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),[message,setMessage]=useState(''),[twilioTest,setTwilioTest]=useState(null);
 const [hubspotToken,setHubspotToken]=useState(''),[hubspotResult,setHubspotResult]=useState(null),[hubspotPreview,setHubspotPreview]=useState([]);
 const [googleResult,setGoogleResult]=useState(null);
 const [coreConnections,setCoreConnections]=useState({});
 const connectionFor=key=>CORE_PROVIDERS.some(p=>p.key===key)?{status:coreConnections[key]?.connected?'connected':'not_connected',verified_at:coreConnections[key]?.verified_at||''}:data?.connections?.[key];
 const [readiness,setReadiness]=useState(null),[schema,setSchema]=useState(null);
 const [coreDirectory,setCoreDirectory]=useState(null);
 const [microsoftResult,setMicrosoftResult]=useState(null);
 const [selectedContacts,setSelectedContacts]=useState([]),[importResult,setImportResult]=useState(null),[calendarSync,setCalendarSync]=useState(null);
 const load=useCallback(async()=>{
  try{
   const r=await callFn('integrationCenter',{action:'status'});
   setData(r);setSelection(r.selected||[]);setMeeting(r.meeting_tool||'google_meet');setError('');
   const statuses=await Promise.all(CORE_PROVIDERS.map(async p=>[p.key,await callFn('coreInsureConnector',{action:'status',provider_key:p.key}).catch(()=>null)]));
   setCoreConnections(Object.fromEntries(statuses));
   const check=await callFn('integrationReadiness',{}).catch(()=>null);
   setReadiness(check);
   const directory=await callFn('insureCoreProviderDirectory',{action:'catalog'}).catch(()=>null);
   setCoreDirectory(directory?.ok===true&&directory?.contract==='rosie.core.provider_directory.v1'?directory:null);
  }catch(e){setError(e?.response?.data?.error||'Unable to load integrations')}
 },[]);
 const checkSchema=async()=>{
  try{setSchema(await callFn('integrationSchema',{action:'status'}))}catch(e){setError(e?.response?.data?.error||'Unable to check integration schema')}
 };
 const testSchema=async()=>{
  if(!window.confirm('Run synthetic integration uniqueness test? It uses temporary test-only records, then deletes them.'))return;
  setBusy(true);setError('');
  try{
   const r=await callFn('integrationSchema',{action:'self_test',confirm:'RUN_UNIQUENESS_SELF_TEST'});
   setMessage(r.passed?'Neon integration uniqueness synthetic tests passed.':'Neon uniqueness test failed; keep automatic sync disabled.');
  }catch(e){setError(e?.response?.data?.error||'Integration uniqueness test failed')}
  finally{setBusy(false)}
 };
 const applySchema=async()=>{
  if(!window.confirm('Install the isolated integration uniqueness schema in Neon? This does not change wallet balances or enable billing.'))return;
  setBusy(true);setError('');
  try{setSchema(await callFn('integrationSchema',{action:'apply',confirm:'INSTALL_INTEGRATION_UNIQUENESS_V1'}));setMessage('Integration uniqueness schema installation requested.');await checkSchema()}
  catch(e){setError(e?.response?.data?.error||'Schema installation failed')}
  finally{setBusy(false)}
 };
 useEffect(()=>{load()},[load]);
 const visible=useMemo(()=>INTEGRATION_GROUPS.map(g=>({...g,tools:g.tools.filter(t=>(t.label+' '+t.blurb).toLowerCase().includes(search.toLowerCase()))})).filter(g=>g.tools.length),[search]);
 const save=async()=>{
  setBusy(true);setError('');setMessage('');
  try{const r=await callFn('integrationCenter',{action:'save_preferences',integrations:selection,meeting_tool:meeting});setData(r);setSelection(r.selected);setMessage('Integration choices saved. A selection is not an active connection.')}
  catch(e){setError(e?.response?.data?.error||'Cannot save integrations')}
  finally{setBusy(false)}
 };
 const toggle=k=>setSelection(s=>s.includes(k)?s.filter(x=>x!==k):[...s,k]);
 const verifyTwilio=async()=>{
  setBusy(true);setError('');setTwilioTest(null);
  try{const result=await callFn('integrationCenter',{action:'test_twilio'});setTwilioTest(result);await load()}
  catch(e){setError(e?.response?.data?.error||'Twilio connection test failed')}
  finally{setBusy(false)}
 };
 const microsoftAction=async(tool,action)=>{
  setBusy(true);setError('');setMicrosoftResult(null);
  try{
   const result=await callFn('microsoftIntegration',{action,tool_key:tool});
   if(action==='start'){
    sessionStorage.setItem('insureiq_ms_oauth_tool',tool);
    window.location.assign(result.authorization_url);
    return;
   }
   setMicrosoftResult({tool,action,...result});
   if(action==='disconnect')setMessage('InsureIQ Microsoft credentials deleted. Revoke access in your Microsoft account as well.');
   await load();
  }catch(e){setError(e?.response?.data?.error||e?.message||'Microsoft integration request failed')}
  finally{setBusy(false)}
 };
 const coreAction=async(tool,action)=>{
  setBusy(true);setError('');setGoogleResult(null);
  try{
   const result=await callFn('coreInsureConnector',{action,provider_key:tool});
   setGoogleResult({tool,action,...result});
   const status=action==='status'?result:await callFn('coreInsureConnector',{action:'status',provider_key:tool});
   setCoreConnections(previous=>({...previous,[tool]:status}));
  }catch(e){setError(e?.response?.data?.error||'Core provider access could not be verified.')}
  finally{setBusy(false)}
 };
 const importHubspot=async()=>{
  if(!selectedContacts.length)return;
  if(!window.confirm('Import '+selectedContacts.length+' selected HubSpot contacts into InsureIQ Prospects? Existing matching prospects are linked, not overwritten.'))return;
  setBusy(true);setError('');setImportResult(null);
  try{
   const r=await callFn('hubspotImport',{action:'import_preview_selection',confirm:'IMPORT_SELECTED_HUBSPOT_CONTACTS',external_ids:selectedContacts});
   setImportResult(r);setSelectedContacts([]);setMessage('HubSpot import completed; inspect the per-contact results below.');
  }catch(e){setError(e?.response?.data?.error||'HubSpot import failed')}
  finally{setBusy(false)}
 };
 const calendarAction=async(tool,action)=>{
  if(action==='sync'&&!window.confirm('Copy up to 30 upcoming calendar events from '+tool+' into the agency event snapshot? No external calendar events are changed.'))return;
  setBusy(true);setError('');setCalendarSync(null);
  try{
   const r=await callFn('calendarSnapshot',{tool_key:tool,action,...(action==='sync'?{confirm:'SYNC_UPCOMING_CALENDAR_EVENTS'}:{})});
   setCalendarSync({tool,...r});if(action==='sync')await load();
  }catch(e){setError(e?.response?.data?.error||'Calendar sync failed')}
  finally{setBusy(false)}
 };
 const hubspotAction=async(action)=>{
  if(action==='disconnect'&&!window.confirm('Disconnect HubSpot and delete the agency credential in InsureIQ? You should also revoke the token in HubSpot.'))return;
  setBusy(true);setError('');setHubspotResult(null);
  try{
   const result=await callFn('hubspotIntegration',action==='connect'?{action,token:hubspotToken}:{action});
   setHubspotResult(result);
   if(action==='connect'){setHubspotToken('');setMessage('HubSpot access verified and encrypted. No contacts imported.')}
   if(action==='disconnect'){setHubspotPreview([]);setMessage('HubSpot credential removed from InsureIQ. Revoke it in HubSpot as well.')}
   if(action==='preview'){setHubspotPreview(result.contacts||[]);setSelectedContacts([]);}
   await load();
  }catch(e){setError(e?.response?.data?.error||e?.message||'HubSpot action failed')}
  finally{setBusy(false)}
 };
 const provisionTwilio=async()=>{
  if(!window.confirm('Create or verify a Twilio subaccount dedicated to this agency? No phone number will be purchased by this action.'))return;
  setBusy(true);setError('');
  try{
   const result=await callFn('twilioComms',{action:'provision_subaccount'});
   setMessage(result?.status==='active'?'Agency Twilio subaccount linked. Run the connection test to verify ownership.':'Twilio subaccount provisioning did not confirm active status.');
   await load();
  }catch(e){setError(e?.response?.data?.error||'Unable to provision Twilio subaccount')}
  finally{setBusy(false)}
 };

 return <div className="rise mx-auto max-w-6xl space-y-7 pb-14">
  <header><p className="eyebrow">Workspace connections</p><h1 className="display mt-1 text-4xl">Integration Center</h1>
   <p className="mt-2 max-w-3xl text-sm text-muted-foreground">Choose the systems your agency uses. This page tracks configuration separately from live authorization, connection testing and data synchronization. Connections aren't automatically authorized by choosing a checkbox.</p></header>
  <section className="border border-amber-400/30 bg-amber-400/5 p-4 space-y-2 text-xs">
   <p className="font-semibold">Signed-in InsureIQ account: {user?.email||'Unverified'} · Agency: {agency?.name||'not verified'} · Agency role: {user?.seat_role||user?.data?.seat_role||'not verified'}</p>
   <p className="text-muted-foreground">Your InsureIQ/Base44 session is separate from whichever Google Gmail account you select for OAuth. Signing in to another Gmail does not change your agency administrator role.</p>
   <button type="button" onClick={()=>logout(true)} className="underline text-amber-700">Sign out and switch InsureIQ account</button>
  </section>
  {error&&<p role="alert" className="border border-destructive/50 p-3 text-sm text-destructive">{error}</p>}
  {message&&<p className="border border-border bg-card p-3 text-sm">{message}</p>}
  <section className="border border-border bg-card p-5 space-y-3">
   <h2 className="text-lg font-semibold">Production connection readiness</h2>
   <p className="text-xs text-muted-foreground">These diagnostics check server configuration only. A valid secret does not guarantee working OAuth consent or provider API permissions.</p>
   <div className="grid gap-2 sm:grid-cols-2">
    {[['Microsoft 365',readiness?.microsoft]].map(([name,r])=><div className="border border-border p-3" key={name}>
     <p className="font-medium text-sm">{name}</p>
     <p className="text-xs mt-1">OAuth settings: {r?.secrets_configured?'Configured':'Incomplete'}</p>
     {r&&!r.secrets_configured&&<p className="text-xs text-amber-700">Missing: {Object.entries(r.secrets_present||{}).filter(([,present])=>!present).map(([name])=>name).join(', ')||'Configuration check unavailable'}</p>}
     <p className="text-xs">Redirect format: {r?.callback_format_valid?'Valid format':'Missing / invalid'}</p>
     <p className="text-xs">Live consent test: Not verified by this diagnostic</p>
    </div>)}
   </div>
   <p className="text-xs">Credential encryption secret: {readiness?.encryption_secret_present?'Present':'Missing or not checked'}</p>
   <p className="text-xs text-muted-foreground">Automatic background sync remains disabled until provider authorization, rate limiting, retry recovery and tenant-isolation tests pass.</p>
   {readiness?.operator_overview&&<div className="border-t border-border pt-4 space-y-3" data-testid="integration-operator-readiness">
     <h3 className="text-sm font-semibold">Platform master providers · evidence, not activation</h3>
     <p className="text-xs text-muted-foreground">Operator-only, read-only checks. A stored secret or earlier HTTP 200 does not verify a customer's connection, current provider availability, billing or live calls.</p>
     <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
       {Object.entries(readiness.operator_overview.provider_key_presence||{}).map(([key,item])=><div key={key} className="border border-border rounded-md p-3">
         <p className="text-xs font-medium">{key.replaceAll('_',' ').toUpperCase()}</p>
         <p className="mt-1 text-xs">{item.configured?'Required secret names present':'Configuration incomplete'}</p>
         {!item.configured&&<p className="mt-1 text-[11px] text-amber-700">Missing: {(item.missing||[]).join(', ')}</p>}
       </div>)}
     </div>
     <h4 className="text-xs font-semibold">Last recorded credential tests</h4>
     <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
       {(readiness.operator_overview.historical_provider_tests||[]).map(test=><div key={test.key} className="border border-border p-3">
         <p className="text-xs font-medium">{test.key.toUpperCase()}</p>
         <p className="text-xs mt-1">{test.evidence_present?(test.last_test_ok?'Historical test passed':'Last test failed'):'No test receipt'}</p>
         <p className="text-[11px] text-muted-foreground">{test.tested_at?new Date(test.tested_at).toLocaleString():'Not verified'}</p>
       </div>)}
     </div>
     <p className="text-xs text-muted-foreground">{readiness.operator_overview.note}</p>
     <Link to="/providers" className="text-xs underline">Open master provider tests</Link>
   </div>}
   {isPlatformOperator&&<div className="flex flex-wrap gap-2 border-t border-border pt-3">
     <Button size="sm" variant="outline" onClick={checkSchema} disabled={busy}>Check Neon integration schema</Button>
     <Button size="sm" variant="outline" onClick={applySchema} disabled={busy}>Install uniqueness schema</Button>
     <Button size="sm" variant="outline" onClick={testSchema} disabled={busy||!schema?.schema_ready}>Test uniqueness</Button>
     {schema&&<span className="text-xs self-center">{schema.schema_ready?'Schema present':schema.applied?'Migration applied — recheck status':'Schema not verified'}</span>}
   </div>}
  </section>
  <section className="grid gap-3 sm:grid-cols-3">
   {[['Selected',selection.length],['Verified',selection.filter(key=>hasVerifiedConnection(connectionFor(key))).length],['Not connected',selection.filter(k=>!hasVerifiedConnection(connectionFor(k))).length]].map(([label,value])=><div key={label} className="border border-border bg-card p-4"><p className="eyebrow">{label}</p><p className="display text-3xl mt-2">{value}</p></div>)}
  </section>
  <section className="space-y-3 border border-border bg-card p-5">
   <div><p className="eyebrow">First operational adapter</p><h2 className="text-lg font-semibold">Twilio agency phone connection</h2>
    <p className="text-xs text-muted-foreground mt-1">InsureIQ uses a platform-held Twilio credential and a separate subaccount for each agency. These actions run on the backend; your Twilio secret is never sent to the browser.</p></div>
   <div className="flex flex-wrap gap-2">
    <Button variant="outline" onClick={verifyTwilio} disabled={busy||!data?.can_manage}>Test Twilio connection</Button>
    <Button onClick={provisionTwilio} disabled={busy||!data?.can_manage}>Create / verify agency subaccount</Button>
    <Button variant="outline" asChild><Link to="/settings">Manage phone numbers in Settings</Link></Button>
   </div>
   {twilioTest&&<p role="status" className="text-sm">{twilioTest.verified?'Verified: ':'Not connected: '}{twilioTest.reason} · Tested {twilioTest.checked_at||'now'}</p>}
   <p className="text-xs text-muted-foreground">Subaccount creation does not purchase a number. Number purchases require their own explicit confirmation, availability check and billing approval.</p>
  </section>
  <section className="space-y-4 border border-border bg-card p-5">
   <div><p className="eyebrow">Rosie Core · Organization connections</p><h2 className="text-lg font-semibold">Gmail, Calendar, Drive and Dropbox</h2>
    <p className="text-xs text-muted-foreground mt-1">Authorize your organization's provider accounts in Rosie Core and grant InsureIQ access. Your Core sign-in and your provider permissions are checked separately.</p></div>
   <div className="grid gap-3 md:grid-cols-2">{CORE_PROVIDERS.map(t=><div className="border border-border p-4 space-y-3" key={t.key}>
    <p className="font-semibold text-sm">{t.label}</p>
    <p className="text-xs">{coreConnections[t.key]?.connected?'Connected in Core':'Not connected or not verified'}{coreConnections[t.key]?.write_authorized?' · InsureIQ write permission approved':''}</p>
    <div className="flex flex-wrap gap-2">
     <a className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" href={'https://core.rosieai.tech/insureiq/integrations?provider='+t.key}>Open {t.label} in Rosie Core</a>
     <Button size="sm" variant="outline" disabled={busy} onClick={()=>coreAction(t.key,'status')}>Check access</Button>
     {data?.can_manage&&<>
      <Button size="sm" variant="outline" disabled={busy||!coreConnections[t.key]?.connected} onClick={()=>coreAction(t.key,'verify')}>Verify provider</Button>
      <Button size="sm" variant="outline" disabled={busy||!coreConnections[t.key]?.connected} onClick={()=>coreAction(t.key,'read')}>{t.key==='gmail'?'Preview message metadata':t.key==='googlecalendar'?'Preview 20 events':'Preview access'}</Button>
      <Button size="sm" variant="outline" disabled={busy||!coreConnections[t.key]?.connected} onClick={()=>{if(window.confirm('Remove InsureIQ access to this organization’s '+t.label+' connection?'))coreAction(t.key,'revoke')}}>Remove InsureIQ access</Button>
     </>}
    </div></div>)}</div>
   {googleResult&&<div className="text-xs border border-border p-3 space-y-1" role="status">
    <p>{googleResult.tool}: {googleResult.provider_read_verified||googleResult.read_verified?'Provider access verified':googleResult.action==='revoke'?'InsureIQ access removed':googleResult.connected?'Core grant connected':'Core grant not connected'} · {googleResult.action}</p>
    {googleResult.read?.items?.map(item=><p className="border-b border-border py-1" key={item.id}>{item.summary||item.name||item.id}{item.start?' · '+(item.start.dateTime||item.start.date||''):''}</p>)}
   </div>}
   <p className="text-xs text-muted-foreground">Gmail sending and reply checks require the organization's InsureIQ grant in Core. Campaigns retain their recipient consent, approval and delivery checks in Communications. Calendar previews contain at most 20 events. Provider tokens stay on Core.</p>
   <div className="border border-border p-3 text-xs"><strong>Provider authorization</strong><p className="mt-2">This native workspace uses your verified Rosie Core organization and seat. Provider accounts require separate native enrollment. Existing connector registrations do not grant access to your mailbox or calendar.</p></div>
  </section>
  <section className="space-y-4 border border-border bg-card p-5">
   <div><p className="eyebrow">Microsoft 365 · OAuth</p><h2 className="text-lg font-semibold">Outlook, Teams meetings calendar and Outlook Mail</h2>
   <p className="mt-1 text-xs text-muted-foreground">Permission-scoped Microsoft Graph OAuth with one-time authorization states, PKCE and encrypted tokens. Events and inbox information are read-only; no messages sent and no appointments changed.</p></div>
   <div className="grid gap-3 md:grid-cols-3">{[{key:'outlook',label:'Outlook Calendar'},{key:'microsoft_teams',label:'Teams-linked Outlook Calendar'},{key:'outlook_email',label:'Outlook Mail'}].map(t=><div className="space-y-3 border border-border p-4" key={t.key}>
    <p className="font-semibold text-sm">{t.label}</p><p className="text-xs">{hasVerifiedConnection(data?.connections?.[t.key])?'Verified':'Not connected or unverified'}</p>
    {data?.can_manage&&<div className="flex flex-wrap gap-2">
     <Button size="sm" disabled={busy} onClick={()=>microsoftAction(t.key,'start')}>Connect</Button>
     <Button size="sm" variant="outline" disabled={busy} onClick={()=>microsoftAction(t.key,'test')}>Test</Button>
     <Button size="sm" variant="outline" disabled={busy} onClick={()=>microsoftAction(t.key,'preview')}>Preview</Button>
     <Button size="sm" variant="outline" disabled={busy} onClick={()=>{if(window.confirm('Disconnect '+t.label+'?'))microsoftAction(t.key,'disconnect')}}>Disconnect</Button>
    </div>}</div>)}</div>
   {microsoftResult&&<div className="border border-border p-3 space-y-1 text-xs" role="status">
    <p>{microsoftResult.tool}: {microsoftResult.verified?'Verified':microsoftResult.disconnected?'Disconnected':'Result received'} · {microsoftResult.action}</p>
    {microsoftResult.inbox&&<p>{microsoftResult.inbox.name}: {microsoftResult.inbox.message_count} messages</p>}
    {microsoftResult.events?.map(e=><p key={e.id} className="border-b border-border py-1">{e.start} · {e.title}</p>)}
   </div>}
   <p className="text-xs text-muted-foreground">Requires Microsoft Entra registration and backend secrets MICROSOFT_OAUTH_CLIENT_ID, MICROSOFT_OAUTH_CLIENT_SECRET, MICROSOFT_OAUTH_REDIRECT_URI and shared INTEGRATION_ENCRYPTION_KEY. Optional MICROSOFT_OAUTH_TENANT defaults to organizations. This setup must be completed before customer consent will work.</p>
  </section>
  <section className="space-y-4 border border-border bg-card p-5">
   <div><p className="eyebrow">CRM adapter · Read-only</p><h2 className="text-lg font-semibold">HubSpot contacts</h2>
    <p className="mt-1 text-xs text-muted-foreground">Connect using a HubSpot private-app token scoped to crm.objects.contacts.read. Native provider enrollment must be completed before this workspace can verify and store a HubSpot token. Preview up to 20 contacts without writing any CRM or InsureIQ records.</p></div>
   <p className="text-sm">Status: {hasVerifiedConnection(data?.connections?.hubspot)?'Verified':'Not verified'}</p>
   {data?.can_manage&&<>
    <label className="block space-y-1"><span className="text-xs">Private-app token (never displayed after saving)</span>
     <input type="password" autoComplete="off" placeholder="pat-..." value={hubspotToken} onChange={e=>setHubspotToken(e.target.value)} className="w-full border border-border bg-background px-3 py-2 text-sm"/></label>
    <div className="flex flex-wrap gap-2">
     <Button disabled={busy||!hubspotToken.trim()} onClick={()=>hubspotAction('connect')}>Connect HubSpot</Button>
     <Button variant="outline" disabled={busy} onClick={()=>hubspotAction('test')}>Test connection</Button>
     <Button variant="outline" disabled={busy} onClick={()=>hubspotAction('preview')}>Preview contacts</Button>
     <Button variant="outline" disabled={busy} onClick={()=>hubspotAction('disconnect')}>Disconnect</Button>
    </div>
   </>}
   {hubspotResult&&<p role="status" className="text-xs">{hubspotResult.note|| (hubspotResult.verified?'Provider API verification succeeded':'Provider action completed')}</p>}
   {hubspotPreview.length>0&&<div className="space-y-2"><p className="font-medium text-sm">Read-only contact preview ({hubspotPreview.length})</p>
    <p className="text-xs text-muted-foreground">Check only contacts you explicitly approve for import. Duplicate provider IDs are claimed transactionally in Neon before importing, and existing prospects are checked by email or phone. An interrupted import requires review; existing records aren't overwritten.</p>
    <Button variant="outline" disabled={busy||!selectedContacts.length} onClick={importHubspot}>Import selected contacts ({selectedContacts.length})</Button>
    {hubspotPreview.map(x=><label className="flex items-start gap-2 border-b border-border py-2 text-xs" key={x.external_id}>
     <input type="checkbox" checked={selectedContacts.includes(x.external_id)} onChange={e=>setSelectedContacts(old=>e.target.checked?[...old,x.external_id]:old.filter(i=>i!==x.external_id))}/>
     <span>{x.name||'Unnamed'} · {x.email||'No email'} · {x.phone||'No phone'}</span>
    </label>)}</div>}
   {importResult&&<div role="status" className="border border-border p-3 space-y-1 text-xs"><p>Created: {importResult.imported} · Matched: {importResult.matched}</p>
     {(importResult.results||[]).map(x=><p key={x.external_id}>{x.external_id}: {x.outcome}{x.reason?' — '+x.reason:''}</p>)}
     <p className="text-muted-foreground">{importResult.warning}</p></div>}
   <p className="text-xs text-muted-foreground">Requires backend secret INTEGRATION_ENCRYPTION_KEY (base64 of 32 random bytes). This is a customer-supplied credential workflow, not HubSpot OAuth. Selected contact imports require the Neon uniqueness schema. Interrupted claims require review. Background synchronization is disabled.</p>
  </section>
  <section className="space-y-3 border border-border bg-card p-5">
   <h2 className="text-lg font-semibold">Meeting preference</h2>
   <div className="grid gap-2 sm:grid-cols-3">{MEETING_TOOLS.map(t=><button type="button" key={t.key} disabled={!data?.can_manage} onClick={()=>setMeeting(t.key)} className={'border p-3 text-left '+(meeting===t.key?'border-foreground':'border-border')}><span className="text-sm font-medium">{t.label}</span><p className="text-xs text-muted-foreground mt-1">{t.blurb}</p><p className="text-xs mt-2">{meeting===t.key?'Preferred':'Available preference'} · Not automatically connected</p></button>)}</div>
  </section>
  <div className="flex flex-wrap items-center justify-between gap-3">
   <label className="flex items-center gap-2 border border-border bg-card px-3 py-2"><Search size={16}/><input className="bg-transparent text-sm outline-none" placeholder="Find an integration" value={search} onChange={e=>setSearch(e.target.value)}/></label>
   <div className="flex flex-wrap gap-2"><Button variant="outline" onClick={load} disabled={busy}><RefreshCw size={15} className="mr-2"/>Refresh status</Button>{data?.can_manage&&<Button onClick={save} disabled={busy}>{busy?'Saving…':'Save integration choices'}</Button>}</div>
  </div>
  <section className="space-y-3 border border-border bg-card p-5" aria-label="Rosie Core shared provider directory">
   <div className="flex flex-wrap justify-between gap-3 items-center">
    <div><p className="eyebrow">Rosie Core · Shared connector directory</p><h2 className="text-lg font-semibold">Core-managed provider catalog</h2>
     <p className="text-xs text-muted-foreground">Browse providers below or open your InsureIQ connections in Rosie Core. Using a Core connection in InsureIQ requires provider consent and an InsureIQ grant for your organization.</p></div>
    <span className="text-sm font-semibold">{coreDirectory?coreDirectory.provider_count+' Core providers':'Core directory not verified'}</span>
   </div>
   <a className="inline-flex text-sm font-medium underline" href="https://core.rosieai.tech/insureiq/integrations" target="_blank" rel="noopener noreferrer">Open InsureIQ connections in Rosie Core</a>
   {coreDirectory?<details className="border border-border p-3">
     <summary className="cursor-pointer text-sm font-medium">Browse the 94 Core provider definitions</summary>
     <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3 mt-3 max-h-80 overflow-y-auto">
      {coreDirectory.providers.filter(p=>(p.name+' '+p.category+' '+p.description).toLowerCase().includes(search.toLowerCase())).map(p=>
       <div key={p.provider_key} className="border border-border p-3 text-xs space-y-1">
        <div className="font-semibold">{p.name}</div><div className="text-muted-foreground">{p.category}</div>
        <p>{p.description}</p><p className="text-amber-700 dark:text-amber-300">{p.native_mode==='custom_required'?'Reviewed adapter required':'Provider authorization required'} · Core grant not verified</p>
       </div>)}
     </div>
   </details>:<p role="status" className="text-xs text-amber-700 dark:text-amber-300">Core directory is unavailable or its contract is unverified. Local connection and authorization states are unchanged.</p>}
  </section>
  {visible.map(g=><section key={g.key} className="space-y-3">
   <div><h2 className="text-lg font-semibold">{g.label}</h2><p className="text-xs text-muted-foreground">{g.note}</p></div>
   <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">{g.tools.map(tool=>{
    const selected=selection.includes(tool.key),status=connectionFor(tool.key),connected=hasVerifiedConnection(status);
    return <div key={tool.key} className="flex flex-col gap-3 border border-border bg-card p-4">
     <div className="flex items-start justify-between gap-2"><div><p className="font-medium text-sm">{tool.label}</p><p className="mt-1 text-xs text-muted-foreground">{tool.blurb}</p></div>{connected?<CheckCircle2 className="text-green-600 shrink-0" size={19}/>:<Plug className="text-muted-foreground shrink-0" size={19}/>}</div>
     <p className="text-xs">{stage(status,selected)}</p>
     {status?.last_error&&<p className="text-xs text-destructive">{status.last_error}</p>}
     <div className="mt-auto flex gap-2 items-center"><Button size="sm" variant={selected?'default':'outline'} onClick={()=>toggle(tool.key)} disabled={!data?.can_manage}>{selected?'Selected':'Select'}</Button>
     <span className="text-[11px] text-muted-foreground">{tool.connector?'OAuth/connector setup needed':'Provider API setup needed'}</span></div>
    </div>
   })}</div>
  </section>)}
  <section className="space-y-3 border border-border bg-card p-5">
   <h2 className="text-lg font-semibold">Manual calendar snapshot</h2>
   <p className="text-xs text-muted-foreground">After a calendar is authorized, copy a bounded event snapshot (Core Google Calendar: at most 20 events; Microsoft: 14 days) into this agency's read-only calendar mirror. Repeated syncs match provider event IDs. This does not automatically schedule prospects or edit any external calendar.</p>
   {data?.can_manage&&<div className="flex flex-wrap gap-2">{[{key:'googlecalendar',label:'Google Calendar'},{key:'outlook',label:'Outlook'},{key:'microsoft_teams',label:'Teams / Outlook'}].map(x=><Button key={x.key} variant="outline" size="sm" disabled={busy||!hasVerifiedConnection(connectionFor(x.key))} onClick={()=>calendarAction(x.key,'sync')}>Sync {x.label} snapshot</Button>)}</div>}
   {calendarSync&&<div role="status" className="text-xs"><p>{calendarSync.tool}: {calendarSync.created||0} added · {calendarSync.updated||0} refreshed · {calendarSync.skipped||0} skipped</p><p className="text-muted-foreground">{calendarSync.warning}</p></div>}
  </section>
  <section className="flex gap-3 border border-border p-4"><CircleAlert size={20} className="shrink-0 text-muted-foreground"/><div className="space-y-2 text-sm"><p className="font-semibold">Most provider adapters are still being implemented.</p>
  <p className="text-muted-foreground">Each provider needs a supported, agency-scoped OAuth consent flow or server-held credential, verified permissions, a connection test, and an implemented sync adapter. Twilio, HubSpot, Gmail, Google Calendar, Google Drive and Dropbox are not activated by Core sign-in. Their native provider adapters and workspace grants must be enrolled and verified before the actions on this page can run. The remaining catalog lists setup choices, not active connections.</p>
  <p className="text-xs text-muted-foreground">Selected tools and meeting preferences can be edited now. No third-party access is granted by doing so.</p>
  <Link className="text-sm underline" to="/settings">Return to Settings</Link></div></section>
 </div>
}
