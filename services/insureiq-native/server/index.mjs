import {createServer} from 'node:http';
import {fileURLToPath} from 'node:url';
import pg from 'pg';
import {createApp} from './app.mjs';
import {createInsureStore} from './data/store.mjs';

const required=['DATABASE_URL','CORE_APP_SECRET','PUBLIC_ORIGIN','INSUREIQ_DB_HOST','INSUREIQ_NEON_PROJECT','INSUREIQ_NEON_BRANCH','INSUREIQ_NEON_ENDPOINT'];
if(required.some(key=>!process.env[key]))throw Error('Required native service configuration is missing');
const database=new URL(process.env.DATABASE_URL);
if(!['postgres:','postgresql:'].includes(database.protocol)||database.username!=='insureiq_native_runtime' ||
  database.hostname!==process.env.INSUREIQ_DB_HOST||database.searchParams.get('sslmode')!=='verify-full'||
  !/^\/insureiq_native_(staging|production)$/.test(database.pathname))throw Error('Restricted native database connection required');
const environment=process.env.INSUREIQ_ENVIRONMENT||'staging';
if(database.pathname!=='/insureiq_native_'+environment)throw Error('Native database environment mismatch');
const pool=new pg.Pool({connectionString:process.env.DATABASE_URL,max:5,idleTimeoutMillis:30000,
  connectionTimeoutMillis:8000,statement_timeout:15000,application_name:'insureiq-native'});
pool.on('error',()=>console.error(JSON.stringify({event:'insure_database_connection_failed'})));
const store=createInsureStore(pool,{expectedProjectId:process.env.INSUREIQ_NEON_PROJECT,
  expectedBranchId:process.env.INSUREIQ_NEON_BRANCH,expectedEndpointId:process.env.INSUREIQ_NEON_ENDPOINT});
if(!(await store.health()).ok){await pool.end();throw Error('Native database target or restricted runtime verification failed');}
const app=createApp({store,coreOrigin:process.env.CORE_ORIGIN||'https://core.rosieai.tech',publicOrigin:process.env.PUBLIC_ORIGIN,
  secret:process.env.CORE_APP_SECRET,environment,dist:fileURLToPath(new URL('../dist/',import.meta.url)),
  release:process.env.RENDER_GIT_COMMIT||'local'});
const server=createServer(async(req,res)=>{
  try{
    const expected=new URL(process.env.PUBLIC_ORIGIN);
    if(req.headers.host!==expected.host){res.writeHead(421,{'content-type':'application/json'});res.end('{"error":"product_host_required"}');return;}
    if(!['GET','HEAD','POST'].includes(req.method)){res.writeHead(405);res.end();return;}
    const chunks=[];let length=0;
    for await(const chunk of req){length+=chunk.length;if(length>2097152){res.writeHead(413);res.end();return;}chunks.push(chunk);}
    const headers=new Headers();for(const [name,value] of Object.entries(req.headers))if(value!==undefined)headers.set(name,Array.isArray(value)?value.join(','):value);
    const request=new Request(new URL(req.url,expected.origin),{method:req.method,headers,
      ...(['GET','HEAD'].includes(req.method)?{}:{body:Buffer.concat(chunks)})});
    const response=await app(request),out={};
    for(const [key,value] of response.headers)if(key!=='set-cookie')out[key]=value;
    const cookies=response.headers.getSetCookie();if(cookies.length)out['set-cookie']=cookies;
    res.writeHead(response.status,out);
    if(response.body)for await(const chunk of response.body)res.write(chunk);
    res.end();
  }catch{if(!res.headersSent)res.writeHead(500,{'content-type':'application/json'});res.end('{"error":"request_failed"}');}
});
server.requestTimeout=30000;server.headersTimeout=15000;
const bindHost=process.env.INSUREIQ_BIND_HOST==='127.0.0.1'?'127.0.0.1':'0.0.0.0';
server.listen(Number(process.env.PORT||3000),bindHost,()=>console.log(JSON.stringify({event:'insure_native_listening',environment})));
let closing=false;
async function close(){if(closing)return;closing=true;server.close(async()=>{await pool.end();process.exit(0);});setTimeout(()=>process.exit(1),10000).unref();}
process.on('SIGTERM',close);process.on('SIGINT',close);
