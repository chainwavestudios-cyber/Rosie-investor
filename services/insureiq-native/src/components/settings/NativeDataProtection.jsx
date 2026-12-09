import {ShieldCheck,LockKeyhole} from 'lucide-react';

export default function NativeDataProtection(){
 return <div className="border border-border bg-card p-5 space-y-4">
  <div className="flex gap-3 items-start"><ShieldCheck size={20} className="shrink-0"/><div>
   <h3 className="text-base font-semibold">Your native workspace</h3>
   <p className="mt-2 max-w-2xl text-sm text-muted-foreground">Lead, prospect and client records use your verified Rosie Core organization and seat. The native server checks that access for every protected request. Ordinary CRM work does not require a browser data key.</p>
  </div></div>
  <div className="border-t border-border pt-4 flex gap-3 items-start"><LockKeyhole size={20} className="shrink-0"/><div>
   <h4 className="font-semibold text-sm">Legacy encrypted records — migration pending</h4>
   <p className="mt-2 max-w-2xl text-sm text-muted-foreground">The previous encrypted vault requires its original key and a verified recovery process. Its records are not automatically decrypted or treated as native CRM data. Key creation, key replacement and encrypted-vault writes are unavailable in this release.</p>
   <p className="mt-2 text-xs text-muted-foreground">Abracadabra pairing and encrypted synchronization require separate native enrollment. Choosing a privacy preference does not activate them.</p>
  </div></div>
 </div>;
}
