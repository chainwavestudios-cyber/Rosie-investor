import {useEffect,useState} from 'react';
import {callFn} from '@/lib/api';
import {Archive,Download,RefreshCw,ShieldAlert,ShieldCheck} from 'lucide-react';
const error=e=>e?.response?.data?.error||e?.message||'Evacuation status unavailable';

export default function EvacuationPanel({isAdmin}){
 const [runs,setRuns]=useState([]),[problem,setProblem]=useState(''),[busy,setBusy]=useState(false);
 const load=async()=>{try{const r=await callFn('insureEvacuation',{action:'status'});setRuns(r.runs||[]);setProblem('')}
  catch(e){setProblem(error(e))}};
 useEffect(()=>{if(isAdmin)load()},[isAdmin]);
 if(!isAdmin)return null;
 const latest=runs[0];
 const download=async()=>{
  setBusy(true);setProblem('');
  try{
   const r=await callFn('insureEvacuation',{action:'download'});
   const a=document.createElement('a');a.href=r.signed_url;a.download=r.name;a.rel='noopener';a.click();
  }catch(e){setProblem(error(e))}finally{setBusy(false)}
 };
 const rebuild=async()=>{
  setBusy(true);setProblem('');
  try{await callFn('insureEvacuation',{action:'rebuild'});await load()}
  catch(e){setProblem(error(e))}finally{setBusy(false)}
 };
 const kb=n=>n?(n/1024).toFixed(1)+' KB':'—';
 return <section className="border border-border bg-card p-5 space-y-4">
  <div className="flex justify-between gap-3">
   <div>
    <p className="text-xs uppercase tracking-wider text-muted-foreground">Application evacuation</p>
    <h3 className="text-lg font-semibold flex items-center gap-2 mt-1"><Archive size={18}/> One-time recovery package</h3>
    <p className="text-xs text-muted-foreground mt-2">A single locked execution captures application data, configuration, credential names and migration documentation into one private archive. Credential values are never included.</p>
   </div>
   <button onClick={load} className="text-xs border border-border rounded p-2 h-fit" aria-label="Refresh evacuation status"><RefreshCw size={14}/></button>
  </div>
  {problem&&<p role="alert" className="border border-red-400/30 p-3 text-xs text-red-500">{problem}</p>}
  {!latest&&<p className="text-xs text-muted-foreground">No evacuation has been recorded for this application.</p>}
  {latest&&<div className="space-y-3">
   <div className="grid gap-2 sm:grid-cols-4">
    <div className="border border-border p-3 text-xs"><span className="block text-muted-foreground">Execution</span><strong className="block mt-1 break-all">{latest.status}</strong></div>
    <div className="border border-border p-3 text-xs"><span className="block text-muted-foreground">Records</span><strong className="block mt-1">{latest.record_count??0} · {latest.table_count??0} tables</strong></div>
    <div className="border border-border p-3 text-xs"><span className="block text-muted-foreground">Archive size</span><strong className="block mt-1">{kb(latest.archive_bytes)}</strong></div>
    <div className="border border-border p-3 text-xs"><span className="block text-muted-foreground">Cleanup</span><strong className="block mt-1">{latest.cleanup_status||'—'}</strong></div>
   </div>
   <p className="text-[11px] break-all text-muted-foreground">Execution ID: {latest.execution_id}</p>
   {latest.archive_sha256&&<p className="text-[11px] break-all text-muted-foreground">SHA-256: {latest.archive_sha256}</p>}
   <div className="flex flex-wrap gap-2">
    <button disabled={busy||!latest.has_archive} onClick={download}
     className="border border-border rounded px-3 py-2 text-xs flex gap-2 items-center disabled:opacity-50"><Download size={14}/> Download recovery package</button>
    <button disabled={busy} onClick={rebuild}
     className="border border-border rounded px-3 py-2 text-xs flex gap-2 items-center disabled:opacity-50"><RefreshCw size={14}/> {busy?'Rebuilding…':'Rebuild with full source'}</button>
   </div>
   <p className="text-[11px] text-muted-foreground">{latest.file_count??0} files in the stored package. Rebuilding replaces it with the full source tree, every branch and all records.</p>
   {latest.github&&<p className={'text-xs flex gap-2 items-start '+(latest.github.ok?'text-emerald-700':'text-amber-700')}>
    {latest.github.ok?<ShieldCheck size={15} className="shrink-0"/>:<ShieldAlert size={15} className="shrink-0"/>}
    <span>Private GitHub delivery: {latest.github.status}{latest.github.reason?' — '+latest.github.reason:''}</span></p>}
   {latest.guardian&&<p className={'text-xs flex gap-2 items-start '+(latest.guardian.ok?'text-emerald-700':'text-amber-700')}>
    {latest.guardian.ok?<ShieldCheck size={15} className="shrink-0"/>:<ShieldAlert size={15} className="shrink-0"/>}
    <span>Guardian registration: {latest.guardian.status}{latest.guardian.reason?' — '+latest.guardian.reason:''}</span></p>}
   {latest.failures?.length>0&&<div className="border border-border p-3">
    <p className="text-xs font-semibold mb-2">Recorded gaps ({latest.failures.length})</p>
    <ul className="space-y-1">{latest.failures.slice(0,8).map((f,i)=><li key={i} className="text-[11px] text-muted-foreground"><b>{f.component}:</b> {f.reason}</li>)}</ul>
   </div>}
   <p className="text-[11px] text-muted-foreground">The download is a signed link that expires in 15 minutes. The package is stored privately and is never served from a public path.</p>
  </div>}
 </section>;
}