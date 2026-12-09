import {useState} from 'react';
import {Download,Loader2} from 'lucide-react';
import {callFn} from '@/lib/api';

const errorOf=e=>e?.response?.data?.error||e?.message||'Download unavailable';

export default function RecoveryDownload(){
 const [open,setOpen]=useState(false),[code,setCode]=useState(''),[busy,setBusy]=useState(false),[problem,setProblem]=useState('');
 const run=async()=>{
  setBusy(true);setProblem('');
  try{
   const r=await callFn('insureEvacuation',{action:'codeDownload',code:code.trim()});
   const name=r.name||'recovery-package.zip';
   let saved=false;
   try{
    const res=await fetch(r.signed_url);
    if(res.ok){
     const url=URL.createObjectURL(await res.blob());
     const a=document.createElement('a');
     a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
     setTimeout(()=>URL.revokeObjectURL(url),6000);
     saved=true;
    }
   }catch{/* fall back to opening the signed link directly */}
   if(!saved){
    const a=document.createElement('a');
    a.href=r.signed_url;a.download=name;a.rel='noopener';
    document.body.appendChild(a);a.click();a.remove();
   }
  }catch(e){setProblem(errorOf(e))}finally{setBusy(false)}
 };
 if(!open)return <button type="button" onClick={()=>setOpen(true)}
  className="mt-6 inline-flex items-center gap-2 text-xs text-muted-foreground underline-offset-4 hover:underline">
  <Download size={13}/> Download recovery package
 </button>;
 return <div className="mt-6 space-y-2 text-left">
  <label className="block text-xs text-muted-foreground">Recovery download code
   <input type="password" autoComplete="off" value={code} onChange={e=>setCode(e.target.value)}
    className="mt-1 block w-full rounded-md border border-border bg-background p-2.5 text-sm"
    placeholder="Provided by your administrator"/>
  </label>
  <button type="button" disabled={busy||code.trim().length<1} onClick={run}
   className="inline-flex h-10 w-full items-center justify-center rounded-md border border-border px-4 text-sm font-medium disabled:opacity-50">
   {busy?<Loader2 className="mr-2 h-4 w-4 animate-spin"/>:<Download className="mr-2 h-4 w-4"/>}
   {busy?'Preparing download…':'Download recovery package'}
  </button>
  {problem&&<p role="alert" className="text-xs text-destructive">{problem}</p>}
 </div>;
}