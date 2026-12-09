// Insurance email engagement: observable behavior, not buying intent or suitability.
// Pixel opens and scanner/unknown clicks do not count toward human engagement.
export const INSURANCE_EMAIL_POINTS=Object.freeze({
 sent:0,delivered:0,opened:0,clicked:0,bounced:-50,unsubscribed:-100,
 replied:24,positive_reply:30,negative_reply:-35,
 appointment_booked:35,appointment_attended:20,requested_quote:20,requested_review:18
});
export function insuranceEngagement(events=[],contactType='',contactId='',now=Date.now()){
 const relevant=events.filter(x=>x.contact_id===contactId&&x.contact_type===contactType)
  .slice().sort((a,b)=>String(a.occurred_at||'').localeCompare(String(b.occurred_at||'')));
 let points=0,blocked=false;const reasons=[],unique=new Set();
 for(const e of relevant){
  const type=String(e.event_type||''),quality=String(e.event_quality||'').toLowerCase();
  if(type==='unsubscribed'||type==='bounced'){blocked=true;points=0;reasons.push(type);continue;}
  if(blocked||/bot|automated|proxy|scanner/.test(quality)||['opened','clicked','sent','delivered'].includes(type))continue;
  const amount=INSURANCE_EMAIL_POINTS[type]||0;
  const key=type+'|'+(e.delivery_id||e.provider_message_id||e.id);
  if(unique.has(key))continue;unique.add(key);
  const elapsed=now-Date.parse(e.occurred_at||'');
  const decay=elapsed>90*86400000?.25:elapsed>30*86400000?.5:1;
  if(amount){points+=amount*decay;reasons.push(type);}
 }
 const score=Math.max(0,Math.min(100,Math.round(points)));
 return {score,tier:score>=70?'Hot':score>=40?'Engaged':score>=15?'Warming':'Cold',blocked,reasons};
}
