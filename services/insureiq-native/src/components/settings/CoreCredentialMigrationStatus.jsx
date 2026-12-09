import {useCallback,useEffect,useState} from 'react';
import {callFn} from '@/lib/api';
import {KeyRound,RefreshCw,ShieldAlert,ShieldCheck,Server,Users} from 'lucide-react';
export default function CoreCredentialMigrationStatus({isAdmin}){
 const [data,setData]=useState(null),[loading,setLoading]=useState(false),[error,setError]=useState('');
 const [coreProbe,setCoreProbe]=useState(null),[probing,setProbing]=useState(false);
 const refresh=useCallback(async()=>{
  if(!isAdmin)return;
  setLoading(true);setError('');
  try{
   const result=await callFn('insureCoreCredentialMigrationStatus',{action:'status'});
   if(result?.contract!=='rosie.insureiq.credential_migration.v1'||!result.ok)
    throw Error(result?.error||'Migration status unavailable');
   setData(result);
  }catch(e){setError(e?.response?.data?.error||e.message||'Migration status unavailable')}
  finally{setLoading(false)}
 },[isAdmin]);
 useEffect(()=>{refresh()},[refresh]);
 const testCore=async()=>{
  setProbing(true);setCoreProbe(null);
  try{
   const result=await callFn('insureCoreProviderPreflight',{action:'check'});
   setCoreProbe(result);
  }catch(e){
   setCoreProbe({connected:false,reason:e?.response?.data?.reason||
    e?.response?.data?.error||e.message||'Core signature verification unavailable'});
  }finally{setProbing(false)}
 };
 if(!isAdmin)return null;
 return <section className="rounded-xl border border-amber-400/30 bg-card p-4 space-y-3" aria-label="Rosie Core credential migration">
  <div className="flex flex-wrap justify-between items-center gap-2">
   <div className="flex items-center gap-2"><KeyRound size={18} className="text-amber-400"/>
    <div><h3 className="font-bold text-sm">Rosie Core master credential migration</h3>
     <p className="text-xs text-muted-foreground mt-1">Native provider execution, metering and settlement require separate Core enrollment.</p></div>
   </div><button type="button" onClick={refresh} disabled={loading}
     className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-2 text-xs">
    <RefreshCw size={14} className={loading?'animate-spin':''}/> Refresh</button>
  </div>
  {error&&<p role="alert" className="text-xs text-destructive">{error}</p>}
  <div className="flex gap-3 flex-wrap items-center">
   <button type="button" onClick={testCore} disabled={probing}
    className="rounded-md border border-border px-3 py-2 text-xs font-semibold">
    {probing?'Checking Core signature…':'Verify Core service signing'}
   </button>
   {coreProbe&&<span className={'text-xs '+(coreProbe.connected?'text-success':'text-amber-400')}>
    {coreProbe.connected?'Signed Core service identity accepted; financial entitlement remains separate':
      'Core signature not confirmed: '+(coreProbe.reason||'not accepted')}
   </span>}
  </div>
  {data&&<>
   <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
    {data.providers.map(p=><div key={p.provider} className="rounded-md border border-border bg-background/50 p-3">
     <strong className="capitalize text-sm">{p.provider}</strong>
     <div className={'text-xs mt-2 '+(p.legacy_local_key_installed?'text-amber-400':'text-muted-foreground')}>
      {p.legacy_local_key_installed===null?'Legacy key custody not inspected':p.legacy_local_key_installed?'Legacy local key present':'No local key'}
     </div>
     <p className="text-xs text-muted-foreground mt-1">Core paid route: not yet verified</p>
    </div>)}
   </div>
   <div className="grid gap-3 md:grid-cols-3">
    <div className="rounded-md border border-border p-3">
     <div className="text-sm font-semibold flex items-center gap-2"><Server size={15}/> Platform services</div>
     <p className="text-xs mt-2 text-muted-foreground">Stripe, managed Twilio, lead screening and AI master keys are centralization targets. No legacy execution path is activated by this native migration.</p>
    </div>
    <div className="rounded-md border border-border p-3">
     <div className="text-sm font-semibold flex items-center gap-2"><Users size={15}/> Customer-owned services</div>
     <p className="text-xs mt-2 text-muted-foreground">
      {data.agency_mode==='customer_bring_your_own'?'This agency uses its own Twilio account.':'This agency uses managed Twilio or has not connected an existing account.'}
      {' '}Customer-owned credentials remain isolated to their organization.</p>
    </div>
    <div className="rounded-md border border-border p-3">
     <div className="text-sm font-semibold flex items-center gap-2"><ShieldCheck size={15}/> Local encryption</div>
     <p className="text-xs mt-2 text-muted-foreground">Existing ciphertext and customer credentials require a verified native migration. This screen does not expose or replace credential values.</p>
    </div>
   </div>
   <div className="flex items-start gap-2 rounded-md border border-amber-400/30 bg-amber-400/5 p-3 text-xs">
    <ShieldAlert size={16} className="text-amber-400 flex-none"/>
    <div><strong>{data.gate?.ready?'Core cutover preconditions verified':'Core paid cutover remains locked'}</strong>
     <p className="mt-1 text-muted-foreground">
      {(data.gate?.reasons||[]).map(r=>r.replaceAll('_',' ')).join(' · ')||'No outstanding gate errors'}
     </p></div>
   </div>
  </>}
 </section>;
}
