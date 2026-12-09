import {useCallback,useEffect,useRef,useState} from 'react';
import {BOB_AUDIO_RATE,BOB_FRAME_SAMPLES,encodeFrame,decodeFrame,resampleChunk} from '@/lib/insureBobMuLaw';

/**
 * Browser transport to the isolated fork of the investor Fronter bridge.
 * Exact STT/TTS/VAD/barge-in lives in the copied Render server, not in this hook.
 * Browser PCM is resampled to 8 kHz μ-law; bridge sends μ-law playback chunks.
 */
/** @param {any} options */
export function useInsureBobBrowserBridge(options={}){
 const {onTranscript,onRecordingBlob,recordingPolicy='disabled'}=options;
 const [sessionId,setSessionId]=useState(''),[phase,setPhase]=useState('idle'),[error,setError]=useState(''),[agentSpeaking,setAgentSpeaking]=useState(false),[paused,setPaused]=useState(false);
 const [micDevices,setMicDevices]=useState([]),[outputDevices,setOutputDevices]=useState([]),[micDeviceId,setMicDeviceId]=useState(''),[outputDeviceId,setOutputDeviceId]=useState('');
 const [recordingUrl,setRecordingUrl]=useState('');
 const wsRef=useRef(null),micRef=useRef(null),contextRef=useRef(null),recorderRef=useRef(null),chunksRef=useRef([]);
 const processorRef=useRef(null),sourceRef=useRef(null),silentGainRef=useRef(null),recordingRef=useRef(false);
 const pendingPcm=useRef([]),resampleRef=useRef({position:0,lastSample:null}),scheduledRef=useRef(0),playingRef=useRef(new Set()),markRef=useRef([]);
 const sessionRef=useRef(''),timerRef=useRef(null),pauseRef=useRef(false),stopRef=useRef(false);
 const transcriptRef=useRef(onTranscript),recordingCallbackRef=useRef(onRecordingBlob);
 useEffect(()=>{transcriptRef.current=onTranscript;recordingCallbackRef.current=onRecordingBlob},[onTranscript,onRecordingBlob]);
 const listDevices=useCallback(async()=>{try{if(!navigator.mediaDevices?.enumerateDevices)return;
  const devices=await navigator.mediaDevices.enumerateDevices();
  setMicDevices(devices.filter(d=>d.kind==='audioinput'));setOutputDevices(devices.filter(d=>d.kind==='audiooutput'));
 }catch{/* Browser permission controls device labels */}},[]);
 useEffect(()=>{listDevices()},[listDevices]);
 const flushMarks=useCallback(()=>{
  if(playingRef.current.size||!markRef.current.length)return;
  const ws=wsRef.current;
  while(markRef.current.length){
   const name=markRef.current.shift();
   if(ws?.readyState===WebSocket.OPEN)ws.send(JSON.stringify({event:'mark',sessionId:sessionRef.current,name}));
  }
  setAgentSpeaking(false);
 },[]);
 const clearPlayback=useCallback(()=>{
  for(const src of playingRef.current){try{src.onended=null;src.stop(0);src.disconnect()}catch{}}
  playingRef.current.clear();markRef.current=[];scheduledRef.current=contextRef.current?.currentTime||0;
  setAgentSpeaking(false);
 },[]);
 const playPayload=useCallback(payload=>{
  const ctx=contextRef.current;
  if(!ctx)return;
  const pcm=decodeFrame(payload);
  if(!pcm.length)return;
  const buffer=ctx.createBuffer(1,pcm.length,BOB_AUDIO_RATE);
  buffer.getChannelData(0).set(pcm);
  const source=ctx.createBufferSource();source.buffer=buffer;source.connect(ctx.destination);
  scheduledRef.current=Math.max(ctx.currentTime+0.025,scheduledRef.current||0);
  const at=scheduledRef.current;scheduledRef.current+=buffer.duration;
  source.onended=()=>{playingRef.current.delete(source);try{source.disconnect()}catch{};flushMarks()};
  playingRef.current.add(source);
  source.start(at);setAgentSpeaking(true);
 },[flushMarks]);
 const cleanup=useCallback(async({closeSocket=true,reportRecording=true}={})=>{
  if(timerRef.current){clearTimeout(timerRef.current);timerRef.current=null}
  const ws=wsRef.current;wsRef.current=null;
  if(ws&&closeSocket&&ws.readyState===WebSocket.OPEN){
   try{ws.send(JSON.stringify({event:'stop',sessionId:sessionRef.current}))}catch{}
   try{ws.close(1000,'BOB session ended')}catch{}
  }
  clearPlayback();
  try{processorRef.current?.disconnect()}catch{}
  try{sourceRef.current?.disconnect()}catch{}
  try{silentGainRef.current?.disconnect()}catch{}
  processorRef.current=null;sourceRef.current=null;silentGainRef.current=null;
  const recorder=recorderRef.current;recorderRef.current=null;
  if(recorder&&recorder.state!=='inactive'){
   await new Promise(resolve=>{
     const complete=()=>{if(reportRecording&&chunksRef.current.length)recordingCallbackRef.current?.(new Blob(chunksRef.current,{type:recorder.mimeType||'audio/webm'}));resolve()};
     recorder.addEventListener('stop',complete,{once:true});
     try{recorder.stop()}catch{resolve()}
   });
  }
  micRef.current?.getTracks().forEach(t=>t.stop());micRef.current=null;
  try{await contextRef.current?.close()}catch{}
  contextRef.current=null;
  pendingPcm.current=[];resampleRef.current={position:0,lastSample:null};sessionRef.current='';setSessionId('');
  scheduledRef.current=0;pauseRef.current=false;setPaused(false);
  recordingRef.current=false;setPhase('idle');
 },[clearPlayback]);
 const startCapture=useCallback(async()=>{
  const media=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true,...(micDeviceId?{deviceId:{ideal:micDeviceId}}:{})},video:false});
  micRef.current=media;
  const ContextCtor=window.AudioContext||(/** @type {any} */(window)).webkitAudioContext;
  const ctx=new ContextCtor({latencyHint:'interactive'});
  contextRef.current=ctx;
  if(outputDeviceId&&typeof ctx.setSinkId==='function'){try{await ctx.setSinkId(outputDeviceId)}catch{}}
  await ctx.resume();
  const source=ctx.createMediaStreamSource(media);
  const processor=ctx.createScriptProcessor(2048,1,1);
  const silent=ctx.createGain();silent.gain.value=0;
  source.connect(processor);processor.connect(silent);silent.connect(ctx.destination);
  sourceRef.current=source;processorRef.current=processor;silentGainRef.current=silent;
  processor.onaudioprocess=e=>{
   const ws=wsRef.current;
   if(pauseRef.current||ws?.readyState!==WebSocket.OPEN)return;
   const input=e.inputBuffer.getChannelData(0);
   const down=resampleChunk(input,ctx.sampleRate,resampleRef.current);
   pendingPcm.current.push(...down);
   while(pendingPcm.current.length>=BOB_FRAME_SAMPLES){
    const frame=pendingPcm.current.splice(0,BOB_FRAME_SAMPLES);
    // Avoid unbounded socket queues on weak networks.
    if(ws.bufferedAmount>250000)continue;
    ws.send(JSON.stringify({event:'audio',sessionId:sessionRef.current,payload:encodeFrame(frame)}));
   }
  };
  if(recordingPolicy==='encrypted'&&window.MediaRecorder){
   const type=MediaRecorder.isTypeSupported('audio/webm;codecs=opus')?'audio/webm;codecs=opus':'audio/webm';
   const recorder=new MediaRecorder(media,{mimeType:type});
   chunksRef.current=[];
   recorder.ondataavailable=e=>{if(e.data?.size)chunksRef.current.push(e.data)};
   recorderRef.current=recorder;recorder.start(1000);recordingRef.current=true;
  }
  await listDevices();
 },[micDeviceId,outputDeviceId,recordingPolicy,listDevices]);
 const startCall=useCallback(async args=>{
  if(phase!=='idle'&&phase!=='error')throw Error('Finish the active BOB call before starting another');
  if(!/^wss:\/\//.test(String(args.wsUrl||''))||!args.sessionTicket||!args.sessionId||!args.organizationId)
   throw Error('Signed BOB staging-bridge session required');
  setError('');setPhase('connecting');setPaused(false);stopRef.current=false;
  const sessionId=args.sessionId;sessionRef.current=sessionId;
  return new Promise((resolve,reject)=>{
   const ws=new WebSocket(args.wsUrl);wsRef.current=ws;
   const timeout=setTimeout(()=>{if(ws.readyState!==WebSocket.OPEN||!ready){try{ws.close()}catch{};setError('Bridge session handshake timed out');setPhase('error');reject(Error('BOB bridge handshake timed out'));}},12000);
   let finished=false,ready=false;
   ws.onopen=()=>{
    ws.send(JSON.stringify({event:'start',sessionId,organizationId:args.organizationId,
      ticket:args.sessionTicket,trainingPrompt:String(args.systemPrompt||'').slice(0,16000)}));
   };
   ws.onmessage=async event=>{
    let msg;try{msg=JSON.parse(event.data)}catch{return}
    if(msg.event==='accepted'&&!ready){
      ready=true;clearTimeout(timeout);
      if(msg.sessionId!==sessionId||msg.codec!=='mulaw'||msg.sampleRate!==8000){
        const ex=Error('BOB bridge codec/session mismatch');setError(ex.message);try{ws.close()}catch{};reject(ex);return;
      }
      try{await startCapture();setSessionId(sessionId);setPhase('active');timerRef.current=setTimeout(()=>{setError('Training session time limit reached');cleanup()},Math.min(1800,Number(args.maxSessionSeconds)||1800)*1000);resolve();}
      catch(e){setError('Microphone initialization failed: '+e.message);setPhase('error');ws.close();reject(e)}
      return;
    }
    if(msg.event==='media'&&msg.streamSid===sessionId&&!pauseRef.current){try{playPayload(msg.media?.payload||'')}catch(e){setError('Audio playback failed: '+e.message)}}
    if(msg.event==='clear')clearPlayback();
    if(msg.event==='mark'){markRef.current.push(String(msg.mark?.name||'mark'));flushMarks()}
    if(msg.event==='bob_transcript'&&typeof msg.text==='string')transcriptRef.current?.({role:msg.role==='bob'?'customer':'agent',text:msg.text.slice(0,2500),time:new Date().toISOString()});
    if(msg.event==='bob_error'){setError(msg.message||'Bridge processing failed');setPhase('error')}
   };
   ws.onerror=()=>{setError('InsureIQ BOB bridge connection failed');if(!ready&&!finished){finished=true;clearTimeout(timeout);reject(Error('BOB bridge WebSocket connection failed'))}};
   ws.onclose=ev=>{clearTimeout(timeout);
    if(!finished&&!ready){
     finished=true;
     const detail=String(ev.reason||'').trim();
     reject(Error(detail?'InsureIQ BOB bridge refused the session: '+detail:'BOB bridge closed before authentication (close '+ev.code+')'));
    }
    if(!stopRef.current&&ev.code!==1000)setError('BOB bridge disconnected ('+ev.code+'). Start a new authorized session to reconnect.');
    cleanup({closeSocket:false}).catch(()=>{});
   };
  });
 },[phase,startCapture,playPayload,clearPlayback,flushMarks,cleanup]);
 const hangup=useCallback(()=>{stopRef.current=true;cleanup()},[cleanup]);
 const pauseCall=useCallback(()=>{pauseRef.current=true;setPaused(true);clearPlayback()},[clearPlayback]);
 const resumeCall=useCallback(()=>{pauseRef.current=false;setPaused(false)},[]);
 const injectObjection=useCallback(()=>false,[]);
 const getRecordingSnapshot=useCallback(()=>(chunksRef.current.length?new Blob(chunksRef.current,{type:'audio/webm'}):null),[]);
 useEffect(()=>()=>{stopRef.current=true;cleanup().catch(()=>{})},[cleanup]);
 return {phase,sessionId,error,agentSpeaking,micDevices,micDeviceId,setMicDeviceId,outputDevices,outputDeviceId,setOutputDeviceId,
   ringPhase:'none',transferPhase:'none',startCall,hangup,isRecording:recordingRef.current,
   recordingUrl,getRecordingSnapshot,paused,pauseCall,resumeCall,injectObjection};
}