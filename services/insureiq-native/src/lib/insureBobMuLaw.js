// G.711 μ-law transport matching the investor Render bridge's 8 kHz mono frames.
export const BOB_AUDIO_RATE=8000;
export const BOB_FRAME_SAMPLES=160;
export function encodeMuLaw(sample){
 const sign=sample<0?0x80:0;
 const abs=Math.min(32635,Math.abs(Math.round(sample*32767)))+132;
 let exponent=7;
 for(let mask=0x4000;exponent>0&&!(abs&mask);mask>>=1)exponent--;
 const mantissa=(abs>>(exponent+3))&0xf;
 return (~(sign|(exponent<<4)|mantissa))&0xff;
}
export function decodeMuLaw(byte){
 const x=(~byte)&0xff;
 const sample=(((x&0xf)<<3)+132)<<((x>>4)&7);
 const pcm=sample-132;
 return ((x&0x80)?-pcm:pcm)/32768;
}
export function encodeFrame(samples){
 const bytes=new Uint8Array(samples.length);
 for(let i=0;i<samples.length;i++)bytes[i]=encodeMuLaw(samples[i]);
 return btoa(String.fromCharCode(...bytes));
}
export function decodeFrame(payload){
 const binary=atob(payload);
 const out=new Float32Array(binary.length);
 for(let i=0;i<binary.length;i++)out[i]=decodeMuLaw(binary.charCodeAt(i));
 return out;
}
export function resampleChunk(input,inputRate,state){
 // Stateful, deterministic linear interpolation to 8 kHz: phase and sample
 // continuity persist across ScriptProcessor callbacks.
 const step=inputRate/BOB_AUDIO_RATE;
 const out=[];
 const samples=state.lastSample===null?input:new Float32Array([state.lastSample,...input]);
 let pos=state.position;
 const max=samples.length-1;
 while(pos<max){
  const i=Math.floor(pos),f=pos-i;
  out.push(samples[i]*(1-f)+samples[i+1]*f);
  pos+=step;
 }
 state.position=pos-max;
 state.lastSample=input.length?input[input.length-1]:state.lastSample;
 return out;
}
