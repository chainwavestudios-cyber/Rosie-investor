import {createHmac,randomBytes,randomInt} from 'node:crypto';
import nodemailer from 'nodemailer';
import {acceptanceHost,assertAcceptanceRuntime,brandedCoreEnabled,brandedCoreOrigin,nativeHostProfile} from '../native-host-config.mjs';
import {renderClientAddress} from './peer.mjs';
import {gmailRegistrationMailer} from './gmail.mjs';

const prefix='/native/exact-api/auth/';
const cookieName='__Host-rosie-acceptance-enrollment';
const noStore={'cache-control':'private, no-store','referrer-policy':'no-referrer','x-content-type-options':'nosniff'};
const unavailable='Email verification is temporarily unavailable. Try again later.';
const invalid='The code is invalid or expired. Request a new code in the same browser.';
const reply=(body,status=200,headers={})=>Response.json(body,{status,headers:{...noStore,...headers}});
const problem=(message,status)=>reply({error:message},status);
const cookie=(value,age)=>cookieName+'='+value+'; Path=/; Max-Age='+age+'; HttpOnly; Secure; SameSite=Strict';
const codeFromRequest=request=>(request.headers.get('cookie')||'').split(';').map(part=>part.trim())
  .find(part=>part.startsWith(cookieName+'='))?.slice(cookieName.length+1);
const emailPattern=/^[A-Za-z0-9.!#$%&'*+\/=?^_{}`|~-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/;
const validPassword=password=>typeof password==='string' && password.length>=14 && password.length<=128;

export function registrationMailer(env, getGmailRefreshToken) {
  if (env.ROSIE_SIGNUP_GMAIL_FROM) {
    const gmail = gmailRegistrationMailer(env, globalThis.fetch, getGmailRefreshToken);
    return gmail && (({email,code})=>gmail({email, ...verificationMessage(code)}));
  }
  const host=env.ROSIE_SMTP_HOST,from=env.ROSIE_SMTP_FROM,user=env.ROSIE_SMTP_USER,pass=env.ROSIE_SMTP_PASSWORD;
  const port=Number(env.ROSIE_SMTP_PORT||587);
  if (!host || !from || !user || !pass || ![465,587].includes(port)) return null;
  const transporter=nodemailer.createTransport({host,port,secure:port===465,requireTLS:port!==465,
    connectionTimeout:5000,socketTimeout:10000,auth:{user,pass},tls:{minVersion:'TLSv1.2'}});
  return ({email,code})=>transporter.sendMail({from,to:{address:email,name:''},...verificationMessage(code)});
}

function verificationMessage(code) {
  return {
    subject:'Verify your Rosie Core email',
    text:'Your Rosie Core verification code is '+code+'. Enter it in the browser where you started registration within 10 minutes. If you did not request this code, you can ignore this email.',
  };
}

export function createCustomerEnrollment({env,identity,deliver,getGmailRefreshToken,origin=acceptanceHost.origin}) {
  if (!env || nativeHostProfile(env)!==acceptanceHost) return null;
  assertAcceptanceRuntime(env);
  const branded=origin===brandedCoreOrigin && brandedCoreEnabled(env);
  if(origin!==acceptanceHost.origin && !branded)throw Error('native_customer_origin_invalid');
  const secret=env.ROSIE_NATIVE_IDENTITY_SECRET;
  if(typeof secret!=='string' || secret.length<48)throw Error('native_identity_config_invalid');
  const send=deliver===undefined?registrationMailer(env,getGmailRefreshToken):deliver;
  // Keep old provider-host challenges and global rate limits. Each browser's
  // proof of mailbox ownership must be redeemed on the host where it began.
  const digest=(purpose,...values)=>createHmac('sha256',secret).update(JSON.stringify(['core-customer-enrollment-v1',purpose,
    ...(branded && ['code','browser'].includes(purpose)?[origin]:[]),...values])).digest('hex');

  async function customer(request) {
    if (!request.headers.get('cookie')) return null;
    const session=await identity.auth.api.getSession({headers:request.headers});
    const user=session?.user;
    if (!user?.id || !user.emailVerified || user.banned || user.role!=='user') return null;
    const {rows}=await identity.pool.query('SELECT rosie_customer_signup.is_customer($1) AS allowed',[user.id]);
    return rows[0]?.allowed ? {id:user.id,email:user.email,full_name:user.name,email_verified:true,role:'user'} : null;
  }

  async function handle(request) {
    const url=new URL(request.url);
    const action=url.pathname.slice(prefix.length);
    if (!url.pathname.startsWith(prefix) || !['register','resend-otp','verify-otp'].includes(action)) return null;
    if(request.method!=='POST') return problem('Method not allowed.',405);
    const site=request.headers.get('sec-fetch-site');
    if(url.origin!==origin || request.headers.get('origin')!==origin || url.search || (site && site!=='same-origin'))
      return problem('Same-origin registration required.',403);
    if(request.headers.get('content-type')?.split(';',1)[0].trim()!=='application/json') return problem('JSON required.',415);
    if(!send) return problem(unavailable,503);
    const peer=renderClientAddress(request.headers.get('x-rosie-enrollment-peer'));
    if(!peer)return problem('The registration request could not be verified. Try again later.',503);
    const raw=await request.text();
    if(Buffer.byteLength(raw)>2048) return problem('Registration request is too large.',413);
    let body;
    try{body=JSON.parse(raw);}catch{return problem('Invalid registration request.',400);}
    const email=typeof body?.email==='string'?body.email.trim().toLowerCase():'';
    if(email.length>254 || !emailPattern.test(email))return problem('Enter a valid email address.',400);
    if(action!=='resend-otp' && !validPassword(body.password))return problem('Use a password between 14 and 128 characters.',400);
    if(request.headers.get('cookie') && (await identity.auth.api.getSession({headers:request.headers}))?.user)
      return problem('Sign out before creating another Core ID.',409);
    const browser=action==='register'?randomBytes(32).toString('base64url'):codeFromRequest(request);
    if(typeof browser!=='string' || !/^[a-zA-Z0-9_-]{43}$/.test(browser))return problem(invalid,400);
    const key=digest('browser',browser);
    if(action!=='verify-otp') {
      const code=String(randomInt(1_000_000)).padStart(6,'0');
      const {rows}=await identity.pool.query('SELECT rosie_customer_signup.issue($1,$2,$3,$4,$5,$6) AS action',
        [key,email,digest('code',browser,email,code),digest('mail',email),
          digest('peer',peer),action==='resend-otp']);
      if(rows[0]?.action==='slow')return reply({error:'Too many attempts. Try again later.'},429,{'retry-after':'900'});
      if(!['send','silent'].includes(rows[0]?.action))return problem(unavailable,503);
      if(rows[0].action==='send') {
        try{await send({email,code});}catch{return problem(unavailable,503);}
      }
      return reply({ok:true},202,{'set-cookie':cookie(browser,600)});
    }

    if(typeof body.otpCode!=='string' || !/^\d{6}$/.test(body.otpCode))return problem(invalid,400);
    const args=[key,email,digest('code',browser,email,body.otpCode)];
    const client=await identity.pool.connect();
    let created=false;
    try {
      await client.query('BEGIN');
      const proof=await client.query('SELECT rosie_customer_signup.check_code($1,$2,$3) AS valid',args);
      if(proof.rows[0]?.valid) {
        const native=await identity.auth.$context;
        const result=await client.query('SELECT rosie_customer_signup.complete($1,$2,$3,$4,$5,$6) AS created',
          [...args,native.generateId({model:'user'}),native.generateId({model:'account'}),await native.password.hash(body.password)]);
        created=result.rows[0]?.created===true;
      }
      await client.query('COMMIT');
    } catch(error) {await client.query('ROLLBACK');throw error;} finally {client.release();}
    if(!created)return problem(invalid,400);
    const headers=new Headers({'content-type':'application/json',origin});
    headers.set('x-forwarded-for',peer);
    const signed=await identity.auth.handler(new Request(origin+'/native/auth/sign-in/email',{method:'POST',headers,
      body:JSON.stringify({email,password:body.password})}));
    if(!signed.ok)return problem('Your email was verified. Sign in with your Core ID.',409);
    const response=reply({ok:true},200,{'set-cookie':cookie('',0)});
    for(const header of signed.headers.getSetCookie())response.headers.append('set-cookie',header);
    return response;
  }
  return {handle,customer};
}
