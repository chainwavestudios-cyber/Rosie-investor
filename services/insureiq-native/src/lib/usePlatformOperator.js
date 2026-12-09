import {useEffect,useState} from 'react';
import {useWorkspace} from '@/lib/workspace';
import {callFn} from '@/lib/api';

/** Fail closed on every account switch. Server checks the current Core role AND
 * exact agency owner binding. No localStorage, prior session, or cached grants.
 */
export function usePlatformOperator(){
 const {user,agency,agencyId,loading}=useWorkspace();
 const [proof,setProof]=useState({userId:'',agencyId:'',status:'pending'});
 const uid=user?.id||'',aid=agency?.id||'';
 useEffect(()=>{
  let alive=true;
  setProof({userId:uid,agencyId:aid,status:'pending'});
  if(!uid||!aid||loading||user?.role!=='admin'||agencyId!==aid||agency?.owner_user_id!==uid){
   setProof({userId:uid,agencyId:aid,status:'denied'});
   return ()=>{alive=false};
  }
  callFn('insurePlatformOperatorStatus',{action:'check'}).then(result=>{
   if(!alive)return;
   const accepted=result?.ok===true&&result?.verified===true&&
    result?.user_id===uid&&result?.agency_id===aid&&
    result?.authorization==='platform_operator_ui_only';
   setProof({userId:uid,agencyId:aid,status:accepted?'verified':'denied'});
  }).catch(()=>{
   if(alive)setProof({userId:uid,agencyId:aid,status:'denied'});
  });
  return ()=>{alive=false};
 },[uid,aid,agencyId,agency?.owner_user_id,user?.role,loading]);
 return {isPlatformOperator:proof.userId===uid&&proof.agencyId===aid&&proof.status==='verified',
         checking:loading||proof.userId!==uid||proof.agencyId!==aid||proof.status==='pending'};
}
