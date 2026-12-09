export const CORE_ORGANIZATION_SETUP_PROVIDERS=Object.freeze(['gmail','googlecalendar','googledrive','dropbox']);
export function postWorkspaceSetupDestination({integrations=[],mode='create',phoneSetup=false}={}){
 const selected=Array.isArray(integrations)?integrations:[];
 const provider=selected.find(key=>CORE_ORGANIZATION_SETUP_PROVIDERS.includes(key));
 if(provider)return 'https://core.rosieai.tech/insureiq/integrations?provider='+provider;
 return mode==='create'&&phoneSetup?'/settings':'/';
}
