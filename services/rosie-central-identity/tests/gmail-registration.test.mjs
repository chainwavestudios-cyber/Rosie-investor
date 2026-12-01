import assert from 'node:assert/strict';
import {test} from 'node:test';
import {gmailRegistrationMailer} from '../customer-enrollment/gmail.mjs';
import {registrationMailer} from '../customer-enrollment/enrollment.mjs';

const env = {
  ROSIE_SIGNUP_GMAIL_FROM: 'fixture.sender@gmail.com',
  ROSIE_SIGNUP_GOOGLE_CLIENT_ID: 'fixture-client',
  ROSIE_SIGNUP_GOOGLE_CLIENT_SECRET: 'fixture-secret',
  ROSIE_SIGNUP_GOOGLE_REFRESH_TOKEN: 'fixture-refresh',
};
const message = {email:'customer@example.test',subject:'Verify your Rosie Core email',text:'Fixture code 123456'};

function googleFixture({email=env.ROSIE_SIGNUP_GMAIL_FROM, verified=true, sendStatus=200}={}) {
  const sent = [];
  let refreshes = 0;
  const mailer = gmailRegistrationMailer(env, async (url, options) => {
    assert.equal(options.redirect, 'error');
    if (url === 'https://oauth2.googleapis.com/token') {
      assert.equal(options.body.get('grant_type'), 'refresh_token');
      assert.equal(options.body.get('refresh_token'), 'fixture-refresh');
      refreshes++;
      return Response.json({access_token:'fixture-bearer',token_type:'Bearer',expires_in:3600,
        scope:'openid https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/gmail.send'});
    }
    assert.equal(options.headers.authorization, 'Bearer fixture-bearer');
    if (url === 'https://openidconnect.googleapis.com/v1/userinfo') return Response.json({email,email_verified:verified});
    assert.equal(url, 'https://gmail.googleapis.com/gmail/v1/users/me/messages/send');
    assert.equal(options.method, 'POST');
    const raw = JSON.parse(options.body).raw;
    sent.push(Buffer.from(raw,'base64url').toString());
    return Response.json(sendStatus===200 ? {id:'fixture-message'} : {error:'provider details'}, {status:sendStatus});
  });
  return {mailer,sent,count:()=>refreshes};
}

test('Gmail signup uses the verified owner mailbox and reuses its verified access token',async()=>{
  const {mailer,sent,count}=googleFixture();
  await Promise.all([mailer(message),mailer({...message,email:'another@example.test'})]);
  assert.equal(count(),1);
  assert.equal(sent.length,2);
  assert.match(sent[0], /^From: Rosie Core <fixture\.sender@gmail\.com>\r\nTo: customer@example\.test\r\n/);
  assert.equal(Buffer.from(sent[0].split('\r\n\r\n')[1],'base64').toString(),message.text);
});

test('missing consent, mismatched sender, and ambiguous provider responses fail closed',async()=>{
  assert.equal(registrationMailer({ROSIE_SIGNUP_GMAIL_FROM:env.ROSIE_SIGNUP_GMAIL_FROM}),null);
  for (const overrides of [{email:'unexpected@gmail.com'},{verified:false}]) {
    const {mailer,sent}=googleFixture(overrides);
    await assert.rejects(mailer(message),/gmail_sender_mismatch/);
    assert.equal(sent.length,0);
  }
  const {mailer,sent}=googleFixture({sendStatus:503});
  await assert.rejects(mailer(message),/gmail_delivery_unavailable/);
  assert.equal(sent.length,1);
  await assert.rejects(mailer({...message,email:'a@example.test\r\nBcc: evil@example.test'}), /gmail_message_invalid/);
  assert.equal(sent.length,1);
});
