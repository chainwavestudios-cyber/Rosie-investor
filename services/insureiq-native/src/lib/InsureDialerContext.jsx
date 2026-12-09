import {createContext,useCallback,useContext,useEffect,useRef,useState} from 'react';
import {Device} from '@twilio/voice-sdk';
import {callFn} from '@/lib/api';
import {useWorkspace} from '@/lib/workspace';
const DialerContext=createContext(null);
const exec=(action,payload={})=>callFn('insureDialer',{action,...payload});
const getError=e=>e?.response?.data?.error||e?.message||'Phone service error';
export function InsureDialerProvider({children}){
 const {agencyId,user}=useWorkspace();
 const device=useRef(null),currentCall=useRef(null);
 const [status,setStatus]=useState(null),[ready,setReady]=useState(false),[connecting,setConnecting]=useState(false);
 const [error,setError]=useState(''),[incoming,setIncoming]=useState(null),[active,setActive]=useState(null);
 const [muted,setMuted]=useState(false),[elapsed,setElapsed]=useState(0);
 const [callRecordId,setCallRecordId]=useState(''),[capturing,setCapturing]=useState(false),[captureMessage,setCaptureMessage]=useState('');
 const callStarted=useRef(0),attached=useRef(false);
 const loadStatus=useCallback(async()=>{
  if(!agencyId)return;
  try{const data=await exec('status');setStatus(data);setError('')}catch(e){setError(getError(e))}
 },[agencyId]);
 useEffect(()=>{loadStatus()},[loadStatus]);
 const clear=useCallback(()=>{
  currentCall.current=null;setActive(null);setIncoming(null);setMuted(false);setElapsed(0);setCallRecordId('');setCapturing(false);
 },[]);
 const attach=useCallback(call=>{
  currentCall.current=call;
  call.on('accept',()=>{callStarted.current=Date.now();setActive(call);setIncoming(null)});
  call.on('disconnect',clear);call.on('cancel',clear);call.on('reject',clear);
  call.on('error',e=>{setError(getError(e));clear()});
 },[clear]);
 const enable=useCallback(async()=>{
  if(device.current&&ready)return;
  setConnecting(true);setError('');
  try{
   const res=await exec('token');
   // Audio access is explicitly requested when the agent enables the phone.
   const mic=await navigator.mediaDevices.getUserMedia({audio:true});
   mic.getTracks().forEach(t=>t.stop());
   const instance=new Device(res.token,{codecPreferences:['opus','pcmu'],enableRingingState:true,logLevel:'error'});
   instance.on('incoming',async call=>{
    attach(call);
    const linkedId=call.customParameters?.get?.('InsureDialCallId')||'';
    if(linkedId)setCallRecordId(linkedId);
    const from=call.parameters?.From||'';
    let match=null;
    try{if(from&&/^\+1\d{10}$/.test(from))match=(await exec('match',{phone:from})).contact}catch{}
    setIncoming({call,from,contact:match,at:Date.now()});
   });
   instance.on('error',e=>setError('Twilio: '+getError(e)));
   instance.on('tokenWillExpire',async()=>{try{const t=await exec('token');await instance.updateToken(t.token)}catch(e){setError('Phone token renewal: '+getError(e))}});
   instance.on('unregistered',()=>setReady(false));
   device.current=instance;
   await new Promise((resolve,reject)=>{
    const guard=setTimeout(()=>reject(new Error('Twilio registration timed out')),18000);
    instance.once('registered',()=>{clearTimeout(guard);resolve()});
    instance.once('error',e=>{clearTimeout(guard);reject(e)});
    instance.register().catch(e=>{clearTimeout(guard);reject(e)});
   });
   setReady(true);
  }catch(e){setReady(false);setError(getError(e));if(device.current){device.current.destroy();device.current=null}}
  finally{setConnecting(false)}
 },[ready,attach]);
 const makeCall=useCallback(async({contactType,contactId,to,from})=>{
  if(!ready||!device.current)throw new Error('Enable the browser phone first.');
  if(currentCall.current)throw new Error('Finish the current call before dialing again.');
  const dest=String(to||'').trim();
  const registered=await exec('registerOutbound',{contact_type:contactType,contact_id:contactId,to:dest,from});
  setCallRecordId(registered.call_id);
  try{
   const call=await device.current.connect({params:{CallId:registered.call_id}});
   attach(call);setActive(call);setError('');
  }catch(e){setError(getError(e));throw e}
 },[ready,attach]);
 const startCapture=async()=>{
  if(!active||!callRecordId)throw new Error('No connected call record was found.');
  setCapturing(true);setCaptureMessage('');
  try{const result=await exec('startCapture',{call_id:callRecordId,confirm_consent:true});setCaptureMessage(result.notice||'Call transcription started.');return result}
  catch(e){setCaptureMessage(getError(e));throw e}finally{setCapturing(false)}
 };
 const answer=()=>{if(incoming?.call){incoming.call.accept();setIncoming(null)}};
 const reject=()=>{incoming?.call?.reject();setIncoming(null)};
 const hangup=()=>{const call=currentCall.current;if(call)call.disconnect();clear()};
 const toggleMute=()=>{const next=!muted;currentCall.current?.mute(next);setMuted(next)};
 const sendDigit=(digit)=>{if(currentCall.current)currentCall.current.sendDigits(String(digit))};
 const disable=()=>{hangup();device.current?.destroy();device.current=null;setReady(false)};
 useEffect(()=>{
  if(!active)return;
  const timer=setInterval(()=>setElapsed(Math.round((Date.now()-callStarted.current)/1000)),1000);
  return()=>clearInterval(timer);
 },[active]);
 useEffect(()=>()=>{try{device.current?.destroy()}catch{}},[agencyId]);
 const value={status,ready,connecting,error,incoming,active,elapsed,muted,callRecordId,capturing,captureMessage,startCapture,enable,disable,makeCall,answer,reject,hangup,toggleMute,sendDigit,loadStatus};
 return <DialerContext.Provider value={value}>{children}</DialerContext.Provider>;
}
export function useInsureDialer(){return useContext(DialerContext)}
