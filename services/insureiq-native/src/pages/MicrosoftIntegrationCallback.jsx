import {useEffect,useRef,useState} from 'react';
import {Link,useSearchParams} from 'react-router-dom';
import {callFn} from '@/lib/api';
import {Button} from '@/components/ui/button';
export default function MicrosoftIntegrationCallback(){
 const [params]=useSearchParams(),ran=useRef(false),[message,setMessage]=useState('Completing Microsoft 365 authorization…');
 useEffect(()=>{
  if(ran.current)return;ran.current=true;
  const code=params.get('code'),state=params.get('state'),error=params.get('error');
  const tool=sessionStorage.getItem('insureiq_ms_oauth_tool')||'';
  sessionStorage.removeItem('insureiq_ms_oauth_tool');
  window.history.replaceState(null,'','/integrations/microsoft/callback');
  if(error||!code||!state||!['outlook','outlook_email','microsoft_teams'].includes(tool)){
   setMessage(error?'Microsoft authorization was declined: '+error:'Authorization could not be matched to the requested InsureIQ integration. Restart in Integration Center.');return;
  }
  callFn('microsoftIntegration',{action:'complete',tool_key:tool,code,state})
   .then(r=>setMessage(r.connected?'Microsoft 365 account authorized and its API permission verified.':'Microsoft connection not completed.'))
   .catch(e=>setMessage(e?.response?.data?.error||'Microsoft authorization failed. Please return to Integrations and try again.'));
 },[]);
 return <div className="mx-auto max-w-2xl border border-border bg-card p-8 space-y-4">
  <p className="eyebrow">InsureIQ integrations</p><h1 className="display text-3xl">Microsoft 365 connection</h1>
  <p role="status" className="text-sm">{message}</p><Button asChild><Link to="/integrations">Return to Integration Center</Link></Button>
 </div>;
}
