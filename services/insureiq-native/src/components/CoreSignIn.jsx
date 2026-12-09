import {useState} from 'react';
import {Navigate} from 'react-router-dom';
import {LogIn,Loader2} from 'lucide-react';
import AuthLayout from '@/components/AuthLayout';
import {safeReturnTo} from '@/lib/authReturnTo';
import {startCoreSignIn} from '@/api/nativeClient';
import {useAuth} from '@/lib/AuthContext';

function signInDestination(){
 const requested=safeReturnTo();
 return /^\/(login|register|forgot-password|reset-password)(?:\?|$)/.test(requested)?'/':requested;
}
export default function CoreSignIn({title='Sign in to InsureIQ',subtitle='Continue with your Rosie Core account.'}){
 const {authError,checkUserAuth,isAuthenticated,isLoadingAuth}=useAuth();
 const [busy,setBusy]=useState(false),[retrying,setRetrying]=useState(false),[error,setError]=useState('');
 const begin=async()=>{
  setBusy(true);setError('');
  const returnTo=signInDestination();
  try{startCoreSignIn(returnTo)}
  catch{setError('Rosie Core sign-in could not start. Please try again.');setBusy(false)}
 };
 const retry=async()=>{
  setRetrying(true);setError('');
  try{await checkUserAuth()}
  catch{setError('Your account could not be verified. Please try again.')}
  finally{setRetrying(false)}
 };
 if(isAuthenticated&&!authError)return <Navigate to={signInDestination()} replace/>;
 const message=error||authError?.message;
 const diagnostic=authError?.diagnostic;
 const working=busy||retrying||isLoadingAuth;
 return <AuthLayout icon={LogIn} title={title} subtitle={subtitle}
  footer="Your InsureIQ organization and seat determine your workspace access.">
  <p className="mb-6 text-sm text-muted-foreground">Rosie Core manages your sign-in, account creation and account recovery.</p>
  {message&&<p role="alert" className="mb-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{message}</p>}
  {diagnostic&&<details className="mb-4 text-xs text-muted-foreground">
   <summary className="cursor-pointer">Verification details</summary>
   <p className="mt-2 break-words" data-testid="insure-core-verification-details">Phase: {diagnostic.phase}; code: {diagnostic.code}; stage: {diagnostic.failure_stage||'unavailable'}; HTTP: {diagnostic.status??'unavailable'}{diagnostic.failure_reason?'; reason: '+diagnostic.failure_reason:''}{diagnostic.upstream_status!==undefined?'; upstream HTTP: '+diagnostic.upstream_status:''}</p>
  </details>}
  <button type="button" className="inline-flex h-12 w-full items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50" disabled={working} data-telemetry-id="connect" onClick={begin}>
   {busy&&<Loader2 aria-hidden="true" className="mr-2 h-4 w-4 animate-spin"/>}
   {busy?'Opening Rosie Core…':'Continue with Rosie Core'}
  </button>
  {diagnostic&&<button type="button" className="mt-3 inline-flex h-11 w-full items-center justify-center rounded-md border border-border px-4 text-sm font-medium disabled:opacity-50" disabled={working} data-telemetry-id="retry" onClick={retry}>
   {retrying?'Checking your account…':'Retry account verification'}
   </button>}
   </AuthLayout>;
}