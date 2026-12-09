// AudioWorklet: downsample media/microphone audio to Deepgram 16 kHz signed PCM.
// Processed chunks are emitted to the main thread; no provider credentials here.
class InsurePcm16 extends AudioWorkletProcessor {
 constructor(){super();this.ratio=sampleRate/16000;this.phase=0;this.samples=[];}
 process(inputs){
   const channels=inputs[0];
   if(channels?.length){
     const a=channels[0],b=channels[1];
     for(let i=0;i<a.length;i++){
       this.phase+=1;
       if(this.phase>=this.ratio){
         this.phase-=this.ratio;
         const v=Math.max(-1,Math.min(1,b?(a[i]+b[i])*0.5:a[i]));
         this.samples.push(v<0?v*32768:v*32767);
         if(this.samples.length>=640){
           const pcm=new Int16Array(this.samples);
           this.samples=[];
           this.port.postMessage(pcm.buffer,[pcm.buffer]);
         }
       }
     }
   }
   return true;
 }
}
registerProcessor('insure-pcm16',InsurePcm16);
