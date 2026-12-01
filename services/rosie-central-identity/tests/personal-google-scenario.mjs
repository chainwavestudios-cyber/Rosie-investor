import assert from 'node:assert/strict';
import {createHash,randomBytes} from 'node:crypto';
import {brandedCoreOrigin as origin} from '../native-host-config.mjs';
import {personalGoogleCallbackPath,originalGoogleStartPath} from '../exact-google-personal/google.mjs';

const callback=origin+personalGoogleCallbackPath, start='/native/exact-api/functions/coreGoogleOAuthStart';
const gmail='https://www.googleapis.com/auth/gmail.send',book='https://www.googleapis.com/auth/calendar.events';
const access='fixture-personal-access-token',refresh='fixture-personal-refresh-token';
export function personalGoogleFixture() {
  const env={ROSIE_CORE_GOOGLE_OAUTH_CLIENT_ID:'123456789012-fixtureonlyclientid.apps.googleusercontent.com',
    ROSIE_CORE_GOOGLE_OAUTH_CLIENT_SECRET:'GOCSPX-fixtureonlysecret',ROSIE_CORE_GOOGLE_OAUTH_REDIRECT_URI:callback,
    ROSIE_NATIVE_PERSONAL_GOOGLE_VAULT_KEY_B64:randomBytes(32).toString('base64')};
  const state={challenge:null,booking:false,exchanges:0,revokes:0,afterToken:null,afterRefresh:null,broaden:false,wrongSub:false};
  async function google(url,req) {
    if(url==='https://oauth2.googleapis.com/token' && req.body.get('client_id')===env.ROSIE_CORE_GOOGLE_OAUTH_CLIENT_ID){
      if(req.body.get('grant_type')==='refresh_token'){
        assert.equal(req.body.get('refresh_token'),refresh);
        if(state.afterRefresh)await state.afterRefresh();
        return Response.json({token_type:'Bearer',access_token:access+'-new',refresh_token:refresh+'-new',expires_in:3600,
          scope:['openid','email',gmail,book,...(state.broaden?['https://www.googleapis.com/auth/drive']:[])].join(' ')});
      }
      assert.equal(req.body.get('redirect_uri'),callback);assert.equal(req.body.get('grant_type'),'authorization_code');
      assert.equal(createHash('sha256').update(req.body.get('code_verifier')).digest('base64url'),state.challenge);
      state.exchanges++;
      if(state.afterToken)await state.afterToken();
      return Response.json({token_type:'Bearer',access_token:access,refresh_token:refresh,expires_in:3600,
        scope:['openid','https://www.googleapis.com/auth/userinfo.email',gmail,...(state.booking?[book]:[])].join(' ')});
    }
    if(url==='https://openidconnect.googleapis.com/v1/userinfo' && [access,access+'-new'].includes(req.headers.authorization?.slice(7)))
      return Response.json({email:'personal-admin@example.test',email_verified:true,sub:state.wrongSub?'different-test-subject':'local-google-test-subject'});
    if(url==='https://oauth2.googleapis.com/revoke'){
      assert.equal(req.body.get('token'),refresh+'-new');state.revokes++;return new Response('');
    }
    return null;
  }
  async function exercise({owner,subject,httpCall,provider,jar,customerCookie}) {
    const staff=()=>[...jar].map(p=>p.join('=')).join('; ');
    const issue=(path,action,cookie=staff())=>httpCall(origin,path,{payload:{action},headers:{cookie}});
    assert.equal((await issue(start,'status','')).status,401);
    assert.equal((await issue(start,'status',customerCookie)).status,403);
    assert.equal((await httpCall(provider,personalGoogleCallbackPath+'?state=fixture&code=fixture')).status,404);
    assert.equal((await httpCall(origin,start,{payload:{action:'start'},headers:{cookie:staff(),origin:provider}})).status,403);
    assert.equal((await issue(start,'send_self_test')).status,501);
    assert.equal((await issue(start,'create_test_event')).status,501);
    assert.equal((await issue(start,'verify')).status,404);
    assert.equal(JSON.parse((await issue(start,'status')).body).connected,false);
    async function begin(action='start') {
      const r=await issue(action==='start'?originalGoogleStartPath:start,action);
      assert.equal(r.status,200,r.body);
      const data=JSON.parse(r.body),url=new URL(data.authorizationUrl);
      assert.equal(url.origin,'https://accounts.google.com');assert.equal(url.searchParams.get('redirect_uri'),callback);
      assert.equal(url.searchParams.get('code_challenge_method'),'S256');
      assert.equal(data.expiresInSeconds,300);state.booking=action==='start_booking';
      assert.equal(url.searchParams.get('scope').includes(book),state.booking);state.challenge=url.searchParams.get('code_challenge');
      const proof=r.headers['set-cookie'][0];assert.match(proof,/^__Host-rosie-personal-google-flow=/);
      assert.match(proof,/HttpOnly; Secure; SameSite=Lax/);
      return {path:personalGoogleCallbackPath+'?code=fixture-code&state='+url.searchParams.get('state'),cookie:proof.split(';')[0]};
    }
    const finish=(flow,cookie=flow.cookie)=>httpCall(origin,flow.path,{headers:{cookie}});
    const flow=await begin('start_booking');
    assert.match((await finish(flow,'')).headers.location,/expired$/);assert.equal(state.exchanges,0);
    const success=await finish(flow);
    assert.equal(success.status,303);assert.equal(success.headers.location,origin+'/dashboard?core_google_oauth=connected');
    assert.equal(state.exchanges,1);assert.match((await finish(flow)).headers.location,/expired$/);
    const status=JSON.parse((await issue(start,'status')).body);
    assert.equal(status.connected,true);assert.equal(status.googleAccount,'pe***@example.test');assert.equal(status.productGrantsEnabled,false);
    assert.ok(Number.isFinite(Date.parse(status.lastVerifiedAt)));
    assert.ok(!JSON.stringify(status).includes(access));assert.ok(!JSON.stringify(status).includes(refresh));
    const vault=(await owner.query('SELECT sealed FROM rosie_personal_google.connection WHERE subject=$1',[subject])).rows[0].sealed;
    assert.ok(!vault.includes('personal-admin'));assert.ok(!vault.includes('fixture'));
    state.wrongSub=true;assert.equal((await issue(start,'verify')).status,403);state.wrongSub=false;
    const verified=JSON.parse((await issue(start,'verify')).body);
    assert.equal(verified.verified,true);assert.equal(verified.refreshed,false);
    state.broaden=true;assert.equal((await issue(start,'refresh')).status,409);state.broaden=false;
    state.afterRefresh=async()=>assert.equal((await issue(start,'refresh')).status,409);
    const rotated=JSON.parse((await issue(start,'refresh')).body);state.afterRefresh=null;
    assert.equal(rotated.refreshed,true);assert.equal(rotated.googleAccount,'pe***@example.test');
    const disc=JSON.parse((await issue(start,'disconnect')).body);assert.equal(disc.providerRevocationConfirmed,true);
    assert.equal(state.revokes,1);
    const revoked=await begin();
    state.afterToken=()=>owner.query('UPDATE public.native_core_operator_grants SET revoked_at=now() WHERE subject=$1',[subject]);
    assert.match((await finish(revoked)).headers.location,/expired$/);
    assert.equal((await owner.query('SELECT count(*)::int AS n FROM rosie_personal_google.connection')).rows[0].n,0);
    assert.equal((await issue(start,'status')).status,403);
    assert.equal((await owner.query("SELECT has_table_privilege('rosie_iam_runtime','rosie_personal_google.connection','SELECT') AS allowed")).rows[0].allowed,false);
  }
  return {env,google,exercise};
}
