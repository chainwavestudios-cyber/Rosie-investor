import {useState} from 'react';
import {callFn} from '@/lib/api';
import {ShieldCheck,AlertTriangle} from 'lucide-react';
export default function SecurityAuditPanel(){
 const [result,setResult]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const run=async()=>{
  if(!window.confirm('Create temporary synthetic records under a fake agency, test cross-tenant reads/writes, then delete the probes? No external provider or customer records are used.'))return;
  setBusy(true);setError('');setResult(null);
  try{setResult(await callFn('insureSecurityAudit',{action:'syntheticIsolation',confirm:'RUN_INSUREIQ_SYNTHETIC_ISOLATION'}))}
  catch(e){setError(e?.response?.data?.error||e.message||'Test could not run')}finally{setBusy(false)}
 };
 return <section className="border border-border bg-card p-5 space-y-3">
   <div><p className="text-xs uppercase tracking-widest text-muted-foreground">Platform security validation</p><h3 className="font-semibold text-lg mt-1 flex items-center gap-2"><ShieldCheck size={19}/> Tenant-isolation smoke tests</h3></div>
   <p className="text-xs text-muted-foreground">Platform-admin-only synthetic test checks cross-organization CRM, private knowledge, email templates, transcripts, training history and unauthorized writes. Test records are deleted afterward. This is not an independent penetration test.</p>
   <button className="border border-border rounded px-4 py-2 text-xs font-semibold" onClick={run} disabled={busy}>{busy?'Running tests…':'Run synthetic isolation checks'}</button>
   {error&&<p role="alert" className="text-xs text-red-500">{error}</p>}
   {result&&<div className="space-y-2"><strong className="text-sm">{result.passed?'Synthetic checks passed':'One or more synthetic checks failed'}</strong>{result.checks?.map((c,i)=><p key={i} className="text-xs border-b border-border pb-2">{c.passed?'✓':'✗'} {c.resource} · {c.test}</p>)}</div>}
   <p className="flex items-start gap-2 text-xs text-amber-700"><AlertTriangle size={15} className="shrink-0"/> Independent penetration testing, security review, vulnerability management, disaster recovery and a verified physical restore remain mandatory before broad commercial rollout.</p>
  </section>;
}
