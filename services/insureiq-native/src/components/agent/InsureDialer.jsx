import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {Phone,PhoneIncoming,PhoneOff,MicOff,Mic,PhoneCall,KeyRound,ExternalLink} from 'lucide-react';
import {useInsureDialer} from '@/lib/InsureDialerContext';
import {callFn} from '@/lib/api';
import './InsureDialer.css';
const cleanNumber=x=>{const d=String(x||'').replace(/\D/g,'');return d.length===10?'+1'+d:d.length===11&&d[0]==='1'?'+'.concat(d):''};
const fmt=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
export function PhoneStatusButton(){
 const d=useInsureDialer();
 if(!d)return null;
 return <button className={'dcc-header-action iq-phone-status '+(d.ready?'ready':'')} type="button" title={d.error||d.status?.message||'Activate phone to receive incoming calls'} disabled={d.connecting} onClick={()=>d.ready?d.disable():d.enable()}>
  <Phone size={14}/>{d.connecting?'Connecting phone…':d.ready?'Phone ON':'Enable phone'}
 </button>;
}
export function IncomingCallOverlay(){
 const d=useInsureDialer();
 const incoming=d?.incoming;
 const [consentPrompt,setConsentPrompt]=useState(false);
 const [consentChecked,setConsentChecked]=useState(false);
 const [captureError,setCaptureError]=useState('');
 const confirmCapture=async()=>{setCaptureError('');try{await d.startCapture();setConsentPrompt(false);setConsentChecked(false)}catch(e){setCaptureError(e.message)}};
 if(!d)return null;
 return <>{incoming&&<div className="iq-call-overlay" role="dialog" aria-modal="true" aria-label="Incoming InsureIQ call">
   <div className="iq-incoming-card">
     <div className="iq-incoming-top"><PhoneIncoming size={24}/><span>INCOMING CALL · INSUREIQ</span></div>
     <h3>{incoming.contact?.name||'Unknown caller'}</h3>
     <p>{incoming.from||'Number withheld'}</p>
     <small>{incoming.contact?'Matched '+incoming.contact.type+' · private organization contact':'No existing contact matched. You can create a prospect after the call.'}</small>
     <div className="iq-incoming-actions"><button className="answer" onClick={d.answer}><Phone size={17}/> Answer</button><button className="reject" onClick={d.reject}><PhoneOff size={17}/> Decline</button></div>
     {incoming.contact&&<Link to={'/'+(incoming.contact.type==='Client'?'clients':'prospects')+'/'+incoming.contact.id} onClick={()=>{}} className="iq-incoming-link">Open contact card <ExternalLink size={13}/></Link>}
   </div>
  </div>}
  {d.active&&!incoming&&<div className="iq-active-call" aria-live="polite"><span><PhoneCall size={15}/> {fmt(d.elapsed)} · Active call</span><button onClick={d.toggleMute}>{d.muted?'Unmute':'Mute'}</button><button disabled={!d.status?.media_relay_configured||!d.callRecordId} onClick={()=>setConsentPrompt(true)} title={!d.status?.media_relay_configured?'Media relay is not yet deployed':'Start with all-party consent confirmation'}>AI Transcript</button><button onClick={d.hangup}><PhoneOff size={14}/> Hang up</button></div>}
  {consentPrompt&&d.active&&<div className="iq-call-overlay" role="dialog" aria-modal="true" aria-label="Confirm phone-call transcription consent"><div className="iq-incoming-card"><h3>Start live AI transcription?</h3><p className="text-sm">InsureIQ will send both sides of this call to the configured speech transcription service and store the resulting transcript and AI reports within this organization.</p><label className="flex items-center gap-3 text-xs my-4 text-left"><input type="checkbox" checked={consentChecked} onChange={e=>setConsentChecked(e.target.checked)}/> I have confirmed every party's consent where required by law and organizational policy.</label>{captureError&&<p role="alert" className="text-rose-400 text-xs">{captureError}</p>}<div className="iq-incoming-actions"><button className="answer" disabled={!consentChecked||d.capturing} onClick={confirmCapture}>{d.capturing?'Starting…':'Confirm and start'}</button><button className="reject" onClick={()=>{setConsentPrompt(false);setConsentChecked(false)}}>Cancel</button></div></div></div>}
 </>;
}
export function ContactDialer({contact,kind='Prospect'}){
 const d=useInsureDialer();
 const [number,setNumber]=useState(contact?.phone||''),[from,setFrom]=useState('');
 const [showKeys,setShowKeys]=useState(false),[reason,setReason]=useState(''),[notes,setNotes]=useState(''),[history,setHistory]=useState([]),[busy,setBusy]=useState(false),[message,setMessage]=useState('');
 useEffect(()=>setNumber(contact?.phone||''),[contact?.id,contact?.phone]);
 const numbers=d?.status?.numbers||[];
 useEffect(()=>{if(!numbers.some(x=>x.e164===from))setFrom(numbers[0]?.e164||'')},[numbers.map(n=>n.e164).join('|')]);
 const load=async()=>{try{const result=await callFn('insureDialer',{action:'recent'});setHistory((result.calls||[]).filter(x=>x.contact_id===contact?.id).slice(0,18))}catch{}};
 useEffect(()=>{load()},[contact?.id]);
 const dial=async()=>{
  setBusy(true);setMessage('');
  try{
   const to=cleanNumber(number);if(!to)throw new Error('Enter a valid US phone number.');
   if(to!==cleanNumber(contact?.phone))throw new Error('Save the phone number on the contact card before dialing.');
   if(!from)throw new Error('Select an agency-owned outgoing number.');
   await d.makeCall({contactType:kind,contactId:contact.id,to,from});
   setMessage('Dialing through Twilio browser phone…');
  }catch(e){setMessage(e.message)}finally{setBusy(false)}
 };
 const saveDisposition=async()=>{
  const last=history.find(x=>x.direction==='outbound'||x.direction==='inbound');if(!last)return setMessage('No recent call to annotate.');
  setBusy(true);try{await callFn('insureDialer',{action:'setDisposition',call_id:last.id,disposition:reason,notes});setMessage('Call disposition and notes saved');await load()}catch(e){setMessage(e?.response?.data?.error||e.message)}finally{setBusy(false)}
 };
 if(!d)return null;
 return <section className="iq-dialer">
  <div className="iq-dialer-heading"><div><span>INSUREIQ PHONE DESK</span><h3><PhoneCall size={17}/> Contact dialer</h3></div><strong className={d.ready?'connected':'disconnected'}>{d.ready?'DEVICE READY':'DEVICE OFF'}</strong></div>
  {d.error&&<div className="iq-dialer-notice">{d.error}</div>}
  {!d.status?.ready&&<div className="iq-dialer-notice">Browser voice requires this agency's Twilio Voice SDK configuration. {d.status?.message||'Check the organization phone settings.'} <Link to="/settings">Phone settings</Link></div>}
  <div className="iq-dialer-inputs">
    <label>Call this contact<input value={number} onChange={e=>setNumber(e.target.value)} inputMode="tel" placeholder="+1 216 555 0100"/></label>
    <label>Outbound caller ID<select value={from} onChange={e=>setFrom(e.target.value)}>{numbers.length?numbers.map(x=><option key={x.e164} value={x.e164}>{x.e164} · {x.number_type}</option>):<option value="">No agency number purchased</option>}</select></label>
  </div>
  <div className="iq-dialer-actions">
   <button disabled={busy||!!d.active||!d.ready||!from} onClick={dial}><Phone size={15}/> Call now</button>
   <button disabled={d.connecting} onClick={d.ready?d.disable:d.enable}>{d.ready?'Disable phone':'Enable softphone'}</button>
   <button disabled={!d.active} onClick={d.toggleMute}>{d.muted?<MicOff size={15}/>:<Mic size={15}/>} {d.muted?'Unmute':'Mute'}</button>
   <button disabled={!d.active} className="danger" onClick={d.hangup}><PhoneOff size={15}/> End</button>
   <button onClick={()=>setShowKeys(x=>!x)}><KeyRound size={15}/> Keypad</button>
  </div>
  {showKeys&&<div className="iq-dialpad">{'123456789*0#'.split('').map(k=><button key={k} onClick={()=>d.active?d.sendDigit(k):setNumber(x=>x+k)}>{k}</button>)}</div>}
  {d.active&&<div className="iq-dialer-duration">Call connected · {fmt(d.elapsed)} · {d.muted?'Microphone muted':'Microphone active'}</div>}
  {message&&<p className="iq-dialer-notice" role="status">{message}</p>}
  <div className="iq-dialer-subhead">Call activity <button onClick={load}>Refresh</button></div>
  {history.map(c=><div className="iq-dialer-history" key={c.id}><strong>{c.direction==='inbound'?'↙ Incoming':'↗ Outgoing'} · {c.status}</strong><span>{c.from_number} → {c.to_number}</span><small>{c.started_at?new Date(c.started_at).toLocaleString():''} {c.disposition?' · '+c.disposition:''}</small></div>)}
  {!history.length&&<p className="iq-dialer-muted">No logged calls for this contact yet.</p>}
  <div className="iq-dialer-inputs"><label>Disposition<select value={reason} onChange={e=>setReason(e.target.value)}><option value="">Choose outcome</option>{['connected','voicemail','no_answer','callback','appointment','interested','not_interested','follow_up'].map(x=><option key={x} value={x}>{x.replaceAll('_',' ')}</option>)}</select></label><label>Quick notes<input value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Call outcome / follow-up…"/></label></div>
  <button className="iq-dialer-save" disabled={!history.length||!reason||busy} onClick={saveDisposition}>Save call notes</button>
 </section>;
}
