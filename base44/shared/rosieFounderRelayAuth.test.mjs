import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../functions/mediaStreamRelay/entry.ts',import.meta.url),'utf8');
test('relay rejects missing bridge authentication configuration before parsing payload',()=>{
  const config=src.indexOf("if (!authToken) {");
  const parse=src.indexOf('const body = await req.json()');
  assert.ok(config>0 && config<parse);
  assert.match(src,/if \(!authToken\) \{\s*return Response\.json\(\{ error: 'bridge_auth_not_configured' \}, \{ status: 503 \}\)/);
});
test('relay rejects invalid bearer ****** parsing payload',()=>{
  const auth=src.indexOf('if (auth !== `Bearer ${authToken}`)');
  assert.ok(auth>0 && auth<src.indexOf('const body = await req.json()'));
  assert.match(src,/if \(auth !== `Bearer \$\{authToken\}`\) \{\s*return Response\.json\(\{ error: 'unauthorized' \}, \{ status: 401 \}\)/);
});
const corporateTransferBlock=()=>{
  const start=src.indexOf("if (body.leadId === ROSIE_PROFILE && event === 'transfer')");
  const end=src.indexOf("if (body.leadId === ROSIE_PROFILE && event === 'end_call')");
  assert.ok(start>0 && end>start);
  return src.slice(start,end);
};
test('corporate transfer reads the caller-context referral exactly once',()=>{
  const block=corporateTransferBlock();
  assert.match(block,/const referral = recentRosieDirectReferral\(body\.conversation\);/);
  assert.equal((block.match(/recentRosieDirectReferral\(/g)||[]).length,1);
});
test('corporate transfer fails closed with 403 when no referral resolved',()=>{
  const block=corporateTransferBlock();
  assert.match(block,/if \(!referral\) \{\s*return Response\.json\(\{ok:false,error:'founder_override_context_required'\}, \{status:403\}\)/);
});
test('corporate transfer never defaults to the founder destination',()=>{
  const block=corporateTransferBlock();
  assert.doesNotMatch(block,/ROSIE_FOUNDER_TRANSFER/);
  assert.doesNotMatch(block,/\|\|/);
  assert.match(block,/return await transferRosieDirectCall\(body, referral\);/);
});
test('success log omits the destination number',()=>{
  assert.match(src,/console\.log\('\[Rosie corporate\] Direct referral transfer accepted by Twilio'\);/);
  assert.doesNotMatch(src,/Direct referral transfer accepted by Twilio',\s*referral\.number/);
});