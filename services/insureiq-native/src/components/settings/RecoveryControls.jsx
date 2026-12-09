import {useEffect,useState} from 'react';
import {callFn} from '@/lib/api';
import {LockKeyhole,ShieldCheck,Download,FileCheck2,AlertTriangle,RefreshCw} from 'lucide-react';
const invoke=(action,p={})=>callFn('insureRecovery',{action,...p});
const error=e=>e?.response?.data?.error||e?.message||'Recovery operation unavailable';
export default function RecoveryControls({isAdmin}){
 const [status,setStatus]=useState(null),[phrase,setPhrase]=useState(''),[file,setFile]=useState(null);
 const [busy,setBusy]=useState(false),[message,setMessage]=useState(''),[problem,setProblem]=useState('');
 const load=async()=>{try{setStatus(await invoke('status'))}catch(e){setProblem(error(e))}};
 useEffect(()=>{if(isAdmin)load()},[isAdmin]);
 const perform=async(action)=>{
  setBusy(true);setMessage('');setProblem('');
  try{
   if(action==='selfTest'){const r=await invoke('selfTest',{confirm:true});setMessage(r.passed?'Synthetic encryption/decryption and wrong-passphrase tests passed. No customer data read.':'Synthetic recovery self-test did not pass.');return}
   if(phrase.length<20)throw Error('Enter a private recovery passphrase of at least 20 characters.');
   if(action==='export'){
    if(!window.confirm('Create a manual encrypted backup of this organization’s records? The file must be stored securely off-site and your recovery passphrase retained separately.'))return;
    const r=await invoke('export',{passphrase:phrase,confirm:true});
    const url=URL.createObjectURL(new Blob([JSON.stringify(r.backup)],{type:'application/json'}));
    const link=document.createElement('a');link.href=url;link.download=r.name;link.click();
    setTimeout(()=>URL.revokeObjectURL(url),10000);
    setMessage('Encrypted export generated: '+r.records+' records across '+r.tables+' tables. Confirm it downloaded and store securely. Actual off-site delivery is not verified.');
   }else{
    if(!file)throw Error('Choose an encrypted backup JSON file first.');
    if(file.size>2500000)throw Error('This backup is too large for browser-based verification. Use external recovery tools.');
    const data=JSON.parse(await file.text());
    const r=await invoke('verify',{backup:data,passphrase:phrase,confirm:true});
    setMessage('Decryption and manifest check passed: '+r.records+' records. No live records were restored or changed.');
   }
   await load();
  }catch(e){setProblem(error(e))}finally{setBusy(false)}
 };
 if(!isAdmin)return null;
 return <section className="border border-border bg-card p-5 space-y-4">
  <div className="flex justify-between gap-3"><div><p className="text-xs text-muted-foreground uppercase tracking-wider">Agency privacy & resilience</p><h3 className="text-lg font-semibold flex items-center gap-2 mt-1"><LockKeyhole size={18}/> Encrypted backup & recovery verification</h3>
   <p className="text-xs text-muted-foreground mt-2">Manually export organization-private records to a passphrase-encrypted archive, then verify decryption without writing to the live database. Provider keys are never included.</p></div><button onClick={load} className="text-xs border border-border rounded p-2 h-fit"><RefreshCw size={14}/></button></div>
  <div className="grid gap-2 sm:grid-cols-3">
    <div className="border border-border p-3 text-xs"><span className="block text-muted-foreground">Scheduled off-site backup</span><strong className="block mt-1 text-amber-600">Not verified</strong></div>
    <div className="border border-border p-3 text-xs"><span className="block text-muted-foreground">Actual database restore</span><strong className="block mt-1 text-amber-600">Not tested</strong></div>
    <div className="border border-border p-3 text-xs"><span className="block text-muted-foreground">Encrypted manual archive</span><strong className="block mt-1">{status?.available===true?'Available for admin validation':'Not commissioned'}</strong></div>
  </div>
  {status?.available===false&&<p role="status" className="border border-amber-400/30 p-3 text-xs">{status.message}</p>}
  {problem&&<p role="alert" className="border border-red-400/30 p-3 text-xs text-red-500">{problem}</p>}
  {message&&<p role="status" className="border border-emerald-400/30 p-3 text-xs">{message}</p>}
  <label className="block text-xs">Private recovery passphrase (20+ characters; never stored)
   <input type="password" autoComplete="new-password" disabled={status?.available!==true} value={phrase} onChange={e=>setPhrase(e.target.value)} className="block mt-1 border border-border rounded bg-background w-full p-2.5" placeholder="Keep separately from the encrypted backup" />
  </label>
  <div className="flex gap-2 flex-wrap">
    <button disabled={busy||phrase.length<20||status?.available!==true} onClick={()=>perform('export')} className="border border-border rounded px-3 py-2 text-xs flex gap-2 items-center"><Download size={14}/> Export encrypted organization data</button>
    <button disabled={busy||status?.available!==true} onClick={()=>perform('selfTest')} className="border border-border rounded px-3 py-2 text-xs flex gap-2 items-center"><ShieldCheck size={14}/> Synthetic encryption test</button>
  </div>
  <div className="border-t border-border pt-4 space-y-2">
    <h4 className="text-sm font-semibold flex items-center gap-2"><FileCheck2 size={16}/> Verify encrypted backup file</h4>
    <input type="file" accept=".json,application/json" className="text-xs" onChange={e=>setFile(e.target.files?.[0]||null)}/>
    <button disabled={busy||!file||phrase.length<20} onClick={()=>perform('verify')} className="border border-border rounded px-3 py-2 text-xs">Decrypt and validate manifest · no database writes</button>
  </div>
  <p className="flex gap-2 text-[11px] text-amber-700"><AlertTriangle size={16} className="shrink-0"/> This does not replace an automated nightly backup and a tested database restore. Large agencies require an approved encrypted external backup destination and operational recovery runbook.</p>
  {status?.latest?.length>0&&<div><h4 className="text-xs font-semibold mb-2">Recent verification runs</h4>{status.latest.slice(0,6).map((r,i)=><p key={i} className="text-xs text-muted-foreground border-b border-border p-2">{r.status} · {r.record_count||0} records · {r.started_at?new Date(r.started_at).toLocaleString():''}</p>)}</div>}
 </section>;
}
