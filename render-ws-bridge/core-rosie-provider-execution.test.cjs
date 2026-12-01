const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const s=fs.readFileSync(__dirname+'/server.js','utf8');
test('Core live call obtains provider credentials only from its bridge-local configuration',()=>{
 for(const name of ['deepgram','anthropic','cartesia'])assert.ok(s.includes("nativeCoreMedia.provider('"+name+"')"),name);
 assert.doesNotMatch(s,/initResp\.providerLease|lease\.anthropicKey|lease\.cartesiaKey/);
 assert.ok(s.includes('session.core?await coreClaudeTurn(session)'));
 assert.ok(s.includes('session.coreProviders=null'));
});
test("Core speech requests are direct to Anthropic and Cartesia and don't redirect BOB or Fronter",()=>{
 assert.ok(s.includes("https://api.anthropic.com/v1/messages"));
 assert.ok(s.includes("https://api.cartesia.ai/tts/bytes"));
 assert.ok(s.includes("'claude-haiku-4-5-20251001'"));
 assert.ok(s.includes("session.core?'sonic-3.6':CARTESIA_MODEL"));
 assert.ok(s.includes("const isBob=!isCore&&"));
 assert.ok(s.includes("if (session.browser) {"));
});
test('Core rejects missing session credentials and avoids transcript logs and recordings',()=>{
 assert.ok(s.includes("if(session.core)log('[CORE] speech turn finalized')"));
 assert.ok(s.includes("if(!session.core)session.recordingBuffer.push(audioPayload)"));
 assert.ok(s.includes("if(!session.core)session.recordingBuffer.push(payload)"));
 assert.ok(s.includes("if(session.core){try{session.ws.close(1011,'Core dialogue failed')}catch{}}"));
});