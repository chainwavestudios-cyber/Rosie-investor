/** Authenticated Probo GraphQL read-only identity and organization preflight.
 * NOTE: Probo schema must be verified against DEPLOYED pinned v0.340.0.
 * No writes to Probo; no OAuth credentials are stored in source.
 */
const ID=/^[A-Za-z0-9][A-Za-z0-9._:-]{7,127}$/;
const MAX_RESPONSE_BYTES=131072;
async function readBoundedResponse(response) {
 const reader=response.body?.getReader();
 if(!reader) throw Error('invalid_probo_api_response');
 const chunks=[]; let size=0;
 try {
   for (;;) {
     const {done,value}=await reader.read();
     if(done) break;
     size+=value.byteLength;
     if(size>MAX_RESPONSE_BYTES) throw Error('probo_api_response_too_large');
     chunks.push(Buffer.from(value));
   }
   return Buffer.concat(chunks,size).toString('utf8');
 } catch(error) {
   void reader.cancel().catch(()=>{});
   throw error;
 } finally { reader.releaseLock(); }
}
export async function checkProboIdentity({origin,bearerToken,expectedOrgId,send=fetch,timeoutMs=8000}) {
 if(typeof origin!=='string'||typeof bearerToken!=='string'||bearerToken.length<24||
    typeof expectedOrgId!=='string'||!ID.test(expectedOrgId)) throw Error('missing_probo_auth_configuration');
 if(typeof send!=='function'||!Number.isInteger(timeoutMs)||timeoutMs<100||timeoutMs>30000)
   throw Error('invalid_probo_preflight_options');
 let u;try {u=new URL(origin);}catch {throw Error('invalid_probo_origin');}
 if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash||u.pathname!=='/')
   throw Error('invalid_probo_origin');
 const url=new URL('/api/console/v1/graphql',u);
 const request=async(query,variables={})=>{
   const response=await send(url.toString(),{
     method:'POST',redirect:'error',signal:AbortSignal.timeout(timeoutMs),headers:{Authorization:'Bearer '+bearerToken,
       'Content-Type':'application/json','Accept':'application/json'},
     body:JSON.stringify({query,variables})
   });
   if(response.status!==200)throw Error('probo_api_not_authorized_or_unavailable');
   const raw=await readBoundedResponse(response);
   let data;try {data=JSON.parse(raw);}catch {throw Error('invalid_probo_api_response');}
   if(!data||!data.data||typeof data.data!=='object'||Array.isArray(data.data)||
      ('errors' in data&&(!Array.isArray(data.errors)||data.errors.length>0)))
     throw Error('probo_graphql_rejected');
   return data.data;
 };
 const identity=await request('query RosieCoreViewer { viewer { id } }');
 if(!identity.viewer||typeof identity.viewer.id!=='string'||identity.viewer.id.trim().length===0)throw Error('probo_viewer_unverified');
 // Pinned upstream console schema exposes node(id: ID!), not a root
 // organizations connection. Its Node resolver authorizes OrganizationGet.
 // The expected ID must come from the approved native migration mapping.
 // Actual hosted bearer-token access remains an independent release gate.
 const organization=await request('query RosieCoreOrganization($id: ID!) { node(id: $id) { __typename id } }',{id:expectedOrgId});
 const node=organization.node;
 if(!node||typeof node!=='object'||Array.isArray(node)||
    node.__typename!=='Organization'||node.id!==expectedOrgId)
   throw Error('probo_expected_org_not_granted');
 return Object.freeze({authenticated:true,viewerId:identity.viewer.id,expectedOrgId:node.id});
}
