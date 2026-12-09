import {useCallback,useEffect,useState} from 'react';
import {callFn} from '@/lib/api';
import {Link2,ShieldCheck,RefreshCw,PhoneCall,Download,AlertTriangle,KeyRound,CheckCircle2} from 'lucide-react';

const invoke=(action,p={})=>callFn('existingTwilio',{action,...p});
const errorText=e=>e?.response?.data?.error||e?.message||'Twilio operation failed';

export default function ExistingTwilioSetup({isAdmin,onUpdated}){
 const [status,setStatus]=useState(null),[sid,setSid]=useState(''),[token,setToken]=useState('');
 const [numbers,setNumbers]=useState([]),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[err,setErr]=useState('');
 const [confirm,setConfirm]=useState(false);
 const load=useCallback(async()=>{
  try{setStatus(await invoke('status'))}catch(e){setErr(errorText(e))}
 },[]);
 useEffect(()=>{load()},[load]);
 const connect=async()=>{
  setBusy(true);setErr('');setMessage('');
  try{
   const r=await invoke('connect',{account_sid:sid.trim(),auth_token:token.trim()});
   setMessage('Verified and linked '+(r.account_name||'Twilio account')+' ('+r.account_sid+'). Existing numbers remain yours, billed by Twilio. No routing was changed.');
   setToken('');setSid('');setNumbers([]);await load();await onUpdated?.();
  }catch(e){setErr(errorText(e))}finally{setBusy(false)}
 };
 const discover=async()=>{
  setBusy(true);setErr('');setMessage('');
  try{const r=await invoke('numbers');setNumbers(r.numbers||[]);setMessage('Found '+r.count+' number(s) in the connected account. Import only those you want in InsureIQ.')}
  catch(e){setErr(errorText(e))}finally{setBusy(false)}
 };
 const importNumber=async n=>{
  setBusy(true);setErr('');setMessage('');
  try{const r=await invoke('import',{phone_sid:n.sid,confirm:true});
   setMessage(r.number.e164+' linked to InsureIQ without transferring ownership, changing voice routing, or purchasing another number.');
   setNumbers(v=>v.map(x=>x.sid===n.sid?{...x,imported:true}:x));await onUpdated?.();
  }catch(e){setErr(errorText(e))}finally{setBusy(false)}
 };
 const disconnect=async()=>{
  setBusy(true);setErr('');setMessage('');
  try{const r=await invoke('disconnect',{confirm:true});setMessage(r.note);setNumbers([]);setConfirm(false);await load();await onUpdated?.();}
  catch(e){setErr(errorText(e))}finally{setBusy(false)}
 };
 if(!isAdmin)return <section className="border border-border bg-card p-5"><h3 className="flex items-center gap-2 text-base font-semibold"><Link2 size={17}/> Existing Twilio account</h3><p className="mt-2 text-xs text-muted-foreground">Your organization administrator can securely connect an existing Twilio account or choose an InsureIQ-managed subaccount.</p><p className="mt-2 text-xs">{status?.connected?'An organization-owned Twilio account is connected.':'No existing account connected.'}</p></section>;
 return <section className="border border-border bg-card p-5 space-y-4">
  <div className="flex flex-wrap gap-3 justify-between items-start"><div>
    <p className="text-[10px] uppercase tracking-[.14em] text-muted-foreground font-bold">COMMUNICATIONS · BRING YOUR OWN PROVIDER</p>
    <h3 className="text-xl font-semibold mt-1 flex items-center gap-2"><Link2 size={18}/> Connect an existing Twilio account</h3>
    <p className="mt-2 text-xs text-muted-foreground max-w-2xl leading-relaxed">Use phone numbers and billing you already have. Connect using the existing account’s SID and Auth Token. InsureIQ verifies ownership and encrypts credentials in this organization’s vault. Your numbers are never purchased again or transferred.</p>
   </div><button className="flex items-center gap-2 text-xs border border-border px-3 py-2 rounded" onClick={load}><RefreshCw size={13}/> Refresh</button></div>
  {status&&<div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs">
    <div className="border border-border p-3"><small className="text-muted-foreground">Selected phone provider</small><strong className="block mt-1">{status.mode==='existing'?'Your existing Twilio account':status.mode==='managed'?'InsureIQ-managed subaccount':'Native provider enrollment required'}</strong></div>
    <div className="border border-border p-3"><small className="text-muted-foreground">Credential vault</small><strong className="block mt-1">{status.vault_configured?'Configured':'Requires platform setup'}</strong></div>
    <div className="border border-border p-3"><small className="text-muted-foreground">Account connection</small><strong className={'block mt-1 '+(status.connected?'text-emerald-600':'text-amber-600')}>{status.connected?'Verified':'Not connected'}</strong></div>
  </div>}
  {status?.available===false&&<p role="status" className="border border-amber-400/30 rounded p-3 text-xs">{status.message}</p>}
  {err&&<p role="alert" className="border border-rose-400/30 rounded p-3 text-xs text-rose-500">{err}</p>}
  {message&&<p role="status" className="border border-emerald-400/30 rounded p-3 text-xs">{message}</p>}
  {!status?.connected?<div className="rounded-lg border border-border p-4 space-y-3">
    <p className="text-sm font-semibold flex gap-2 items-center"><KeyRound size={15}/> Verify your existing account</p>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      <label className="text-xs">Twilio Account SID<input disabled={status?.can_link!==true} value={sid} autoComplete="off" onChange={e=>setSid(e.target.value)} className="mt-1 block w-full p-2.5 rounded border border-border bg-background" placeholder="AC…"/></label>
      <label className="text-xs">Twilio Auth Token<input disabled={status?.can_link!==true} value={token} type="password" autoComplete="new-password" onChange={e=>setToken(e.target.value)} className="mt-1 block w-full p-2.5 rounded border border-border bg-background" placeholder="Never displayed after saving"/></label>
    </div>
    <p className="text-xs text-muted-foreground">You must use an account your organization controls. A Twilio account cannot be attached to multiple InsureIQ organizations. The platform master account cannot be selected as a customer account.</p>
    <button type="button" onClick={connect} disabled={busy||!status?.vault_configured||!/^AC[a-f\d]{32}$/i.test(sid.trim())||token.trim().length<20} className="px-4 py-2.5 rounded bg-emerald-700 text-white font-semibold text-xs disabled:opacity-50 flex gap-2 items-center"><ShieldCheck size={15}/> {busy?'Verifying with Twilio…':'Verify & connect account'}</button>
  </div>:<div className="space-y-3">
    <div className="border border-emerald-400/25 rounded-lg p-3 flex gap-3 items-start"><CheckCircle2 size={18} className="text-emerald-600 shrink-0"/><div className="text-xs"><strong>Twilio account {status.account_sid} is linked.</strong><p className="text-muted-foreground mt-1">Your account remains owned and billed by your organization. Import existing numbers below, then configure browser calling and explicitly connect the inbound route for each number you choose.</p></div></div>
    <div className="flex gap-2 flex-wrap"><button disabled={busy} onClick={discover} className="border border-border px-3 py-2 rounded flex gap-2 items-center text-xs"><PhoneCall size={14}/> Find existing numbers</button>
      <button disabled={busy} onClick={()=>setConfirm(v=>!v)} className="border border-border px-3 py-2 rounded text-xs">Disconnect account</button></div>
    {confirm&&<div className="border border-amber-400/40 p-3 rounded space-y-2"><strong className="text-xs flex gap-2 items-center"><AlertTriangle size={14}/> Before disconnecting</strong><p className="text-xs text-muted-foreground">Detach imported numbers and restore any Twilio inbound webhooks you pointed to InsureIQ. Disconnecting never releases numbers in Twilio, but un-restored webhook routes can cause missed calls.</p><div className="flex gap-2"><button onClick={disconnect} disabled={busy} className="bg-rose-800 text-white rounded px-3 py-2 text-xs">Disconnect after checking</button><button className="border border-border rounded px-3 py-2 text-xs" onClick={()=>setConfirm(false)}>Cancel</button></div></div>}
    {numbers.length>0&&<div className="border border-border rounded-lg divide-y divide-border">
      {numbers.map(n=><div key={n.sid} className="p-3 flex gap-3 justify-between items-center flex-wrap">
        <div><strong className="font-mono text-sm">{n.e164}</strong><p className="text-[11px] text-muted-foreground mt-1">{n.name||n.type} · {n.current_voice_url?'Existing routing configured':'No voice route reported'}</p></div>
        <button type="button" disabled={busy||n.imported} onClick={()=>importNumber(n)} className="border border-border rounded px-3 py-2 text-xs flex items-center gap-1"><Download size={13}/>{n.imported?'Already in InsureIQ':'Import without transferring'}</button>
      </div>)}
    </div>}
  </div>}
 </section>;
}
