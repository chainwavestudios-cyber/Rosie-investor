import {createCoreMcpOAuth,escapeHtml,json,page} from './oauth.mjs';
import {createCoreMcpTools,createCoreSources} from './tools.mjs';

export const isCoreMcpPath=path=>path==='/mcp'||path.startsWith('/mcp/')||
  ['/.well-known/oauth-authorization-server','/.well-known/oauth-protected-resource','/.well-known/oauth-protected-resource/mcp'].includes(path);

export function createCoreMcp({origin,identity,exactPool,secret,verifyAssertion}) {
  const oauth=createCoreMcpOAuth({origin,identity,secret,verifyAssertion});
  const sources=createCoreSources(exactPool,origin);
  const protocol=createCoreMcpTools(sources,[oauth.challenge]);
  const unauthorized=()=>json({error:'invalid_token'},401,{'www-authenticate':oauth.challenge.replace('Bearer ','Bearer error="invalid_token", ')});

  async function serve(request) {
    const url=new URL(request.url);
    if(url.origin!==origin)return json({error:'origin_not_allowed'},403);
    if(url.pathname.startsWith('/mcp/source/')) {
      if(request.method!=='GET'||url.search)return json({error:'not_found'},404);
      const id=decodeURIComponent(url.pathname.slice('/mcp/source/'.length));
      if(!/^(doc|plan):[a-zA-Z0-9][a-zA-Z0-9_.:-]{0,159}$/.test(id))return json({error:'not_found'},404);
      if(!await oauth.browserIdentity(request))return oauth.signIn(url.pathname);
      const record=await sources.fetch(id);
      return record?page(record.title,`<pre>${escapeHtml(record.text)}</pre>`):json({error:'not_found'},404);
    }
    if(url.pathname!=='/mcp')return oauth.handle(request,url);
    if(url.search)return json({error:'invalid_request'},400);
    const browserOrigin=request.headers.get('origin');
    if(browserOrigin&&browserOrigin!==origin&&browserOrigin!=='https://chatgpt.com')return json({error:'origin_not_allowed'},403);
    if(request.method!=='POST')return json({error:'method_not_allowed'},405,{allow:'POST'});
    if(request.headers.get('content-type')?.split(';',1)[0].toLowerCase()!=='application/json')return json({error:'json_required'},415);
    let body;
    try {body=await request.json();}catch {return json({jsonrpc:'2.0',id:null,error:{code:-32700,message:'Parse error'}},400);}
    if(Array.isArray(body)||body?.method==='subscriptions/listen')return json({jsonrpc:'2.0',id:body?.id??null,
      error:{code:-32600,message:'Unsupported request'}},400);
    const authInfo=await oauth.getToken(request);
    if(authInfo===null)return unauthorized();
    return protocol.fetch(request,{parsedBody:body,authInfo});
  }
  return async request=>{
    try {return await serve(request);}catch {return json({error:'core_mcp_unavailable'},503);}
  };
}
