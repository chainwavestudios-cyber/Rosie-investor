import { useCallback, useEffect, useState } from 'react';
import { callFn } from '@/lib/api';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { AI_CAPABILITIES, AI_PROVIDERS } from '@/lib/aiProviders';
import CoreCredentialMigrationStatus from '@/components/settings/CoreCredentialMigrationStatus';
import { ShieldCheck, Cpu, LockKeyhole, RefreshCw, Activity, Database, BadgeCheck, AlertTriangle } from 'lucide-react';

const ALLOWED_MODELS={
 deepgram:['nova-3','nova-2'],
 claude:['claude-sonnet-4-5','claude-haiku-4-5'],
 openai:['gpt-4.1-mini','gpt-4.1','gpt-4o-mini'],
 gemini:['gemini-2.5-flash','gemini-2.5-pro']
};
const n=x=>x===null||x===undefined?'—':Number(x).toLocaleString('en-US',{maximumFractionDigits:3});
export default function AiKeyVault({agencyId,isAdmin}){
 const [data,setData]=useState(null),[busy,setBusy]=useState(''),[error,setError]=useState(''),[lastUpdated,setLastUpdated]=useState('');
 const [oneTimeToken,setOneTimeToken]=useState(null);
 const fetchStatus=useCallback(async()=>{
  if(!agencyId||!isAdmin)return;
  try{const result=await callFn('aiControl',{action:'status'});setData(result);setLastUpdated(new Date().toLocaleTimeString());setError('')}
  catch(e){setError(e?.response?.data?.error||e?.message||'Could not read AI controls')}
 },[agencyId,isAdmin]);
 useEffect(()=>{fetchStatus()},[fetchStatus]);
 const run=async(action,payload={})=>{
  setBusy(action+':'+(payload.service||payload.provider||''));setError('');
  try{const result=await callFn('aiControl',{action,...payload});setData(result);setLastUpdated(new Date().toLocaleTimeString());if(result.one_time_service_token)setOneTimeToken({service:result.one_time_service_name,token:result.one_time_service_token})}
  catch(e){setError(e?.response?.data?.error||e?.message||'Action failed');await fetchStatus()}
  finally{setBusy('')}
 };
 if(!isAdmin)return <p className="text-sm text-muted-foreground">Only workspace administrators can change provider and service settings.</p>;
 return <div className="space-y-6">
  <div className="flex flex-wrap items-center justify-between gap-2">
   <div><p className="eyebrow">UnderWriterIQ AI Gateway</p><h2 className="mt-1 text-lg font-bold">Service Provisioning & Metering</h2></div>
   <div className="flex gap-2"><Button size="sm" variant="outline" onClick={()=>fetchStatus()} disabled={!!busy}><RefreshCw size={13} className="mr-1"/>Refresh</Button>
    <Button size="sm" onClick={()=>run('ensure')} disabled={!!busy||data?.available!==true}>Issue missing identities</Button></div>
  </div>
  <p className="text-xs leading-relaxed text-muted-foreground">Every brokerage, team, and individual workspace receives its own internal service identities. Shared master AI provider credentials are migrating to Rosie Core; customer-supplied connectors and product encryption remain tenant-scoped. Brokerage usage never runs under an agent or team identity, even when a brokerage sponsors seats.</p>
  <CoreCredentialMigrationStatus isAdmin={isAdmin}/>
  {oneTimeToken&&<div className="rounded-lg border border-amber-400/50 bg-card p-4 space-y-2" role="alert"><strong className="text-sm">One-time external service token for {oneTimeToken.service}</strong><p className="text-xs text-muted-foreground">Copy this credential into your approved integration. It cannot be recovered after dismissal. Do not email it or store it in a browser.</p><code className="block select-all break-all text-xs">{oneTimeToken.token}</code><div className="flex gap-2"><Button size="sm" variant="outline" onClick={()=>navigator.clipboard.writeText(oneTimeToken.token)}>Copy token</Button><Button size="sm" variant="outline" onClick={()=>setOneTimeToken(null)}>Dismiss</Button></div></div>}
  {data?.available===false&&<p role="status" className="rounded-md border border-amber-400/30 p-3 text-xs">{data.message}</p>}
  {error&&<div role="alert" className="rounded-md border border-destructive/50 p-3 text-xs text-destructive">{error}</div>}
  {!data?<p className="text-sm text-muted-foreground">Loading AI gateway settings…</p>:<>
   <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
    {[{label:'Requests this month',value:n(data.usage?.requests),icon:Activity},{label:'Input tokens',value:n(data.usage?.input_tokens),icon:Cpu},{label:'Output tokens',value:n(data.usage?.output_tokens),icon:Cpu},{label:'Credits recorded',value:n(data.usage?.credits_charged),icon:Database}].map(x=><div key={x.label} className="rounded-lg border border-border bg-card p-3">
     <div className="flex items-center gap-2 text-[10px] uppercase tracking-wide text-muted-foreground"><x.icon size={13}/>{x.label}</div><div className="mt-2 text-xl font-bold">{x.value}</div></div>)}
   </div>
   <section className="rounded-lg border border-border bg-card p-4">
    <div className="mb-3 flex items-center gap-2"><Cpu size={17}/><h3 className="font-bold">AI Provider Integrations</h3></div>
    <p className="mb-3 text-xs text-muted-foreground">Provider selection does not create a vendor account. This deployment requires a verified native Core provider route before executing AI requests.</p>
    <div className="space-y-2">{AI_PROVIDERS.map(p=>{
     const entry=(data.providers||[]).find(x=>x.provider===p.key);
     return <div key={p.key} className="flex flex-wrap items-center gap-3 rounded-lg border border-border p-3">
      <div className="min-w-[145px] flex-1"><strong className="text-sm">{p.label}</strong><p className="text-[11px] text-muted-foreground">{p.blurb}</p>
       <span className={'mt-1 inline-flex items-center gap-1 text-[10px] '+(entry?.credential_ready?'text-success':'text-amber-400')}>
        {entry?.credential_ready?<BadgeCheck size={12}/>:<AlertTriangle size={12}/>}
        {entry?.credential_ready?'Native provider credential verified':'Native provider enrollment required'}</span>
      </div>
      <select aria-label={'Model for '+p.label} className="min-w-[145px] rounded-md border border-border bg-background px-2 py-1.5 text-xs" value={entry?.model||''}
       onChange={e=>run('provider',{provider:p.key,model:e.target.value})} disabled={!entry||!!busy||data.available!==true}>{(ALLOWED_MODELS[p.key]||[]).map(m=><option key={m} value={m}>{m}</option>)}</select>
      <div className="flex items-center gap-2"><span className="text-xs text-muted-foreground">{entry?.enabled?'Enabled':'Off'}</span><Switch checked={Boolean(entry?.enabled)} disabled={!entry||!!busy||data.available!==true} onCheckedChange={value=>run('provider',{provider:p.key,enabled:value})}/></div>
     </div>
    })}</div>
   </section>
   <section className="rounded-lg border border-border bg-card p-4">
    <div className="mb-3 flex items-center gap-2"><LockKeyhole size={17}/><h3 className="font-bold">Organization-Private AI Service Identities</h3></div>
    <p className="mb-3 text-xs text-muted-foreground">These are server-managed credential fingerprints, not exposed master API keys. Switch individual AI products on and off or pin an approved provider. Rotation invalidates the previous internal credential digest.</p>
    <div className="space-y-1">{AI_CAPABILITIES.map(cap=>{
     const row=(data.services||[]).find(x=>x.service===cap.key);
     return <div key={cap.key} className="flex flex-wrap items-center gap-3 border-b border-border py-3 last:border-none">
      <div className="min-w-[200px] flex-1"><div className="text-sm font-medium">{cap.label}</div><div className="text-[11px] text-muted-foreground">{cap.blurb}</div>
       <div className="mt-1 font-mono text-[10px] text-muted-foreground">{data.identities_available===false?'Native service identity unavailable':(row?.key_prefix||'Not provisioned')} {row?.credential_version?'· v'+row.credential_version:''}</div></div>
      <div className="text-xs text-muted-foreground">{n(data.usage?.by_service?.[cap.key]?.calls)} requests</div>
      <select aria-label={'Preferred provider for '+cap.label} className="rounded-md border border-border bg-background px-2 py-1.5 text-xs" value={row?.preferred_provider||''} onChange={e=>run('service',{service:cap.key,preferred_provider:e.target.value})} disabled={!row||!!busy||data.available!==true}>
       <option value="">Automatic (enabled providers)</option>
       {(data.providers||[]).filter(p=>p.provider!=='deepgram').map(p=><option key={p.provider} value={p.provider}>{p.provider}</option>)}
      </select>
      <label className="flex items-center gap-2 text-[10px] text-muted-foreground" title="Off by default. Requires a tested external gateway before activation">External API <Switch checked={Boolean(row?.external_access_enabled)} disabled={!row||!!busy||data.available!==true} onCheckedChange={external_access_enabled=>run('service',{service:cap.key,external_access_enabled})}/></label>
      <Button size="sm" variant="outline" disabled={!row||!!busy||data.available!==true} onClick={()=>{if(window.confirm('Generate a new external token for '+cap.label+'? The previous token will stop working.'))run('rotate',{service:cap.key})}}>Issue / Rotate</Button>
      <Switch checked={Boolean(row?.enabled)} disabled={!row||!!busy||data.available!==true} onCheckedChange={enabled=>run('service',{service:cap.key,enabled})}/>
     </div>
    })}</div>
   </section>
   <section className="rounded-lg border border-border bg-card p-4">
    <div className="flex items-center gap-2"><ShieldCheck size={16}/><h3 className="font-bold">Credit Accounting Status</h3></div>
    <p className="mt-2 text-xs text-muted-foreground">Billing mode: <strong>{data.available===false?'Not activated':'Meter-only'}</strong>. Provider-reported tokens are recorded only when a native execution route is active. Provider costs are shown as unavailable until rate cards and vendor billing are reconciled. Credits cannot be collected, capped, or charged to a customer until pricing and atomic balance reservations are operational.</p>
    <p className="mt-2 text-xs text-muted-foreground">Monthly requests: {n(data.usage?.requests)} · Successful: {n(data.usage?.successes)} · Failed: {n(data.usage?.failures)}. {data.reporting_partial?'Usage totals are unavailable in this native view. No billing totals are inferred.':'Monthly totals are calculated from the tenant-scoped usage ledger.'}</p>
   </section>
   <section className="rounded-lg border border-border bg-card p-4">
    <div className="mb-3 flex items-center gap-2"><Activity size={16}/><h3 className="font-bold">Recent AI Requests</h3><span className="ml-auto text-[10px] text-muted-foreground">Updated {lastUpdated}</span></div>
    <div className="overflow-x-auto"><table className="w-full min-w-[560px] text-left text-xs"><thead><tr className="border-b border-border text-muted-foreground"><th className="py-2">Service</th><th>Provider</th><th>Tokens</th><th>Status</th><th>Correlation ID</th></tr></thead><tbody>
     {(data.recent||[]).map(x=><tr className="border-b border-border/50" key={x.request_id}><td className="py-2">{x.service}</td><td>{x.provider}</td><td>{n((x.input_tokens||0)+(x.output_tokens||0))}</td><td>{x.status}</td><td className="font-mono text-[10px]">{x.request_id?.slice(0,16)}…</td></tr>)}
    </tbody></table>{!data.recent?.length&&<p className="py-4 text-xs text-muted-foreground">{data.usage_available===false?'Historical AI usage is not available in this native deployment.':'No AI requests recorded yet.'}</p>}</div>
   </section>
  </>}
 </div>;
}