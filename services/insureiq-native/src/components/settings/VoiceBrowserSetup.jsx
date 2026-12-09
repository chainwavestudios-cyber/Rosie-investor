import {useEffect,useState} from 'react';
import {callFn} from '@/lib/api';
import {PhoneIncoming,Settings2,KeyRound,RefreshCw} from 'lucide-react';
export default function VoiceBrowserSetup({isAdmin}){
 const [state,setState]=useState(null),[account,setAccount]=useState(''),[key,setKey]=useState(''),[secret,setSecret]=useState(''),[application,setApplication]=useState('');
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState(''),[numbers,setNumbers]=useState([]);
 const load=async()=>{try{const r=await callFn('insureDialer',{action:'status'});setState(r);const list=await callFn('twilioComms',{action:'list'});setNumbers((list.numbers||[]).filter(x=>x.status==='active'))}catch(e){setError(e?.response?.data?.error||e?.message||'Voice status unavailable')}};
 useEffect(()=>{load()},[]);
 const configure=async()=>{setBusy(true);setError('');setNotice('');try{
  const r=await callFn('insureDialer',{action:'configure',account_sid:account,api_sid:key,api_secret:secret,app_sid:application});
  if(r.configured){setSecret('');setKey('');setApplication('');setAccount('');setNotice('Encrypted browser voice credentials saved. Set your TwiML App Voice Request URL to: '+r.outgoing_voice_url+'?mode=outbound and method POST.');}
  await load();
 }catch(e){setError(e?.response?.data?.error||e?.message||'Voice setup failed')}finally{setBusy(false)}};
 const autoSetup=async()=>{setBusy(true);setError('');setNotice('');try{const r=await callFn('insureDialer',{action:'autoSetup'});setNotice(r.note||'Organization phone configured');await load()}catch(e){setError(e?.response?.data?.error||e?.message||'Auto-setup failed')}finally{setBusy(false)}};
 const route=async numberId=>{setBusy(true);setError('');setNotice('');try{
  const r=await callFn('twilioComms',{action:'configure_voice',number_id:numberId,confirm:true});
  setNotice('Incoming voice routing configured for '+r.number+'. Calls will ring a logged-in agent who has enabled their browser phone.');
 }catch(e){setError(e?.response?.data?.error||e?.message||'Routing setup failed')}finally{setBusy(false)}};
 return <section className="border border-border bg-card p-5 space-y-4">
  <div className="flex justify-between flex-wrap gap-3"><div><h3 className="text-base font-semibold flex gap-2 items-center"><PhoneIncoming size={18}/> Browser phone & inbound screen pop</h3><p className="text-xs text-muted-foreground mt-2">Uses your organization’s verified Twilio account (your own account or an isolated InsureIQ-managed subaccount), never another agency’s caller identity. Incoming calls open a caller-matched contact card.</p></div><button className="text-xs flex items-center gap-1 border border-border px-3 py-2 rounded" onClick={load}><RefreshCw size={14}/> Refresh</button></div>
  {state&&<div className="grid grid-cols-2 md:grid-cols-4 gap-2">{[['Verified Twilio account',state.subaccount],['Encrypted vault',state.vault_configured],['Voice credentials',state.credential_saved],['Browser voice ready',state.ready]].map(([k,v])=><div key={k} className="border border-border p-3"><span className="block text-xs text-muted-foreground">{k}</span><strong className={'text-sm '+(v?'text-emerald-600':'text-amber-600')}>{v?'Configured':'Needs setup'}</strong></div>)}</div>}
  {state?.message&&<p className="text-xs text-muted-foreground">{state.message}</p>}
  {error&&<p role="alert" className="text-xs text-red-600 border border-red-400/20 p-3">{error}</p>}
  {notice&&<p role="status" className="text-xs border border-emerald-400/20 p-3">{notice}</p>}
  {isAdmin&&state?.available===true&&<div className="border border-border p-4 space-y-3">
    <h4 className="font-semibold text-sm flex gap-2 items-center"><KeyRound size={15}/> Connect your agency's Twilio Voice SDK</h4>
    <button type="button" disabled={busy||!state?.subaccount||!state?.vault_configured||state?.credential_saved} onClick={autoSetup} className="bg-emerald-700 text-white rounded px-4 py-2 text-xs font-semibold disabled:opacity-50">Automatically configure browser calling on this Twilio account</button>
    <p className="text-xs text-muted-foreground">Alternatively, create a Twilio API key and TwiML App under the organization’s connected Twilio account. Enter the credentials once; the secret is stored encrypted server-side. Do not use your master account key.</p>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
      <label>Agency Twilio Account SID<input className="block w-full mt-1 rounded border border-border bg-background p-2" value={account} onChange={e=>setAccount(e.target.value)} placeholder="AC…"/></label>
      <label>Twilio API Key SID<input className="block w-full mt-1 rounded border border-border bg-background p-2" value={key} onChange={e=>setKey(e.target.value)} placeholder="SK…"/></label>
      <label>Twilio API Key secret<input type="password" autoComplete="new-password" className="block w-full mt-1 rounded border border-border bg-background p-2" value={secret} onChange={e=>setSecret(e.target.value)} placeholder="Secret — never shown again"/></label>
      <label>TwiML Application SID<input className="block w-full mt-1 rounded border border-border bg-background p-2" value={application} onChange={e=>setApplication(e.target.value)} placeholder="AP…"/></label>
    </div>
    <button disabled={busy||!account||!key||!secret||!application} onClick={configure} className="bg-emerald-700 text-white px-4 py-2 text-xs font-semibold rounded">Verify & store encrypted voice credentials</button>
    <p className="text-xs text-muted-foreground">TwiML App Voice Request URL: <code className="break-all">{state?.outgoing_voice_url ? state.outgoing_voice_url+'?mode=outbound' : 'Available after native voice configuration is verified'}</code> (POST)</p>
  </div>}
  {isAdmin&&!!numbers.length&&<div className="border border-border p-4"><h4 className="text-sm font-semibold mb-3 flex gap-2 items-center"><Settings2 size={15}/> Incoming call routing by organization number</h4>
   <div className="space-y-2">{numbers.map(n=><div key={n.id} className="flex gap-3 justify-between items-center text-xs border-b border-border pb-2"><span>{n.e164} · {n.number_type}</span><button disabled={busy} onClick={()=>route(n.id)} className="px-3 py-1.5 border border-border rounded">Connect inbound dialer</button></div>)}</div>
   <p className="text-xs text-muted-foreground mt-3">Updating routing applies immediately to that Twilio number. Incoming phone availability also requires an agent to enable their browser phone in the app header.</p>
  </div>}
 </section>;
}
