import {useEffect} from 'react';
import {useLocation,matchPath} from 'react-router-dom';

export const SUPPORT_ROUTES=[
 '/','/login','/register','/forgot-password','/reset-password','/onboarding','/onboarding/finish',
 '/vault','/prospects','/prospects/:id','/clients','/clients/:id','/email-center','/bob',
 '/live-assist','/knowledge','/products','/audit','/team','/settings','/trust','/launch',
 '/providers','/masterplan','/launch-readiness','/service-credits','/admin/subscriptions',
 '/integrations','/integrations/google/callback','/integrations/microsoft/callback',
];
export default function SupportRouteContext(){
 const {pathname}=useLocation();
 useEffect(()=>{
  const root=document.documentElement;
  root.dataset.rosieSupportRoutes=SUPPORT_ROUTES.join(' ');
  root.dataset.rosieSupportPage=SUPPORT_ROUTES.find(path=>matchPath({path,end:true},pathname))||'/other';
 },[pathname]);
 return null;
}
