import {createContext,useState,useContext,useEffect,useCallback,useRef} from 'react';
import {nativeClient,readNativeSession,forgetNativeSession,SESSION_EVENT} from '@/api/nativeClient';
import {queryClientInstance} from '@/lib/query-client';
import {lockSession} from '@/lib/crypto';

const AuthContext=createContext(null);
const SUPPORT_SESSION=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
function supportMarker(value){
 if(typeof document==='undefined')return;
 if(SUPPORT_SESSION.test(value||''))document.documentElement.dataset.rosieSupportSession=value;
 else delete document.documentElement.dataset.rosieSupportSession;
}
function clearPrivateState(){
 queryClientInstance.clear();
 lockSession();
 supportMarker(null);
}
function safeAuthFailure(error){
 const status=Number(error?.status||error?.response?.status)||null;
 return {type:'auth_required',message:status===401
   ?'Continue with Rosie Core to open your workspace.'
   :status===403?'Your account does not have access to this InsureIQ workspace. Ask your organization owner to check your seat.'
   :'Your workspace could not be verified right now. Please retry.',
  diagnostic:{phase:'native_session',code:status===401?'core_sign_in_required':status===403?'core_access_denied':'core_identity_service_unavailable',failure_stage:'native_session',status}};
}

export function AuthProvider({children}){
 const [user,setUser]=useState(null),[coreSession,setCoreSession]=useState(null);
 const [isAuthenticated,setIsAuthenticated]=useState(false),[isLoadingAuth,setIsLoadingAuth]=useState(true);
 const [authError,setAuthError]=useState(null),[authChecked,setAuthChecked]=useState(false);
 const generation=useRef(0),identity=useRef('');
 const checkUserAuth=useCallback(async({quiet=false}={})=>{
  const current=++generation.current;
  if(!quiet)setIsLoadingAuth(true);
  try{
   const session=await readNativeSession();
   if(current!==generation.current)return null;
   const nextIdentity=session.user.id+':'+session.workspace.id;
   if(identity.current!==nextIdentity)clearPrivateState();
   identity.current=nextIdentity;
   supportMarker(session.supportSession);
   setUser(session.user);setCoreSession(session);setAuthError(null);setIsAuthenticated(true);
   return session;
  }catch(error){
   if(current!==generation.current)return null;
   identity.current='';clearPrivateState();
   setUser(null);setCoreSession(null);setIsAuthenticated(false);setAuthError(safeAuthFailure(error));
   return null;
  }finally{
   if(current===generation.current){setIsLoadingAuth(false);setAuthChecked(true)}
  }
 },[]);
 useEffect(()=>{
  void checkUserAuth();
  const expired=()=>{
   generation.current++;identity.current='';clearPrivateState();
   setUser(null);setCoreSession(null);setIsAuthenticated(false);setIsLoadingAuth(false);setAuthChecked(true);
   setAuthError(safeAuthFailure({status:401}));
  };
  window.addEventListener(SESSION_EVENT,expired);
  return()=>window.removeEventListener(SESSION_EVENT,expired);
 },[checkUserAuth]);
 useEffect(()=>{
  if(!isAuthenticated)return;
  const refresh=()=>{if(document.visibilityState==='visible')void checkUserAuth({quiet:true})};
  const timer=window.setInterval(refresh,60000);
  window.addEventListener('focus',refresh);
  return()=>{window.clearInterval(timer);window.removeEventListener('focus',refresh)};
 },[isAuthenticated,checkUserAuth]);
 const logout=async(shouldRedirect=true)=>{
  try{
   await nativeClient.auth.logout();
   generation.current++;identity.current='';clearPrivateState();forgetNativeSession();
   setUser(null);setCoreSession(null);setIsAuthenticated(false);setAuthChecked(true);setIsLoadingAuth(false);
   setAuthError({type:'auth_required',message:'Signed out.'});
   if(shouldRedirect)window.location.assign('/login');
  }catch(error){setAuthError({type:'auth_required',message:'Sign-out could not be confirmed. Please retry.'})}
 };
 const navigateToLogin=()=>{
  const path=window.location.pathname+window.location.search;
  const returnTo=path.startsWith('/')&&!path.startsWith('//')&&!path.includes('\\')?path:'/';
  window.location.assign('/login?returnTo='+encodeURIComponent(returnTo));
 };
 return <AuthContext.Provider value={{user,coreSession,isAuthenticated,isLoadingAuth,
  isLoadingPublicSettings:false,authError,appPublicSettings:{name:'InsureIQ'},authChecked,
  logout,navigateToLogin,checkUserAuth,checkAppState:checkUserAuth}}>{children}</AuthContext.Provider>;
}
export function useAuth(){
 const context=useContext(AuthContext);
 if(!context)throw new Error('useAuth must be used within an AuthProvider');
 return context;
}
