import {ShieldCheck,LockKeyhole,Link2} from 'lucide-react';

const CONTROLS=[
 {icon:ShieldCheck,title:'Verified workspace access',detail:'Rosie Core establishes the organization and seat. InsureIQ rechecks the server session for protected requests and scopes operational records to that workspace.'},
 {icon:Link2,title:'Native operational data',detail:'CRM fields are processed by the native application server and stored in its database. This is ordinary workspace data, not a browser-only encrypted vault.'},
 {icon:LockKeyhole,title:'Legacy ciphertext stays separate',detail:'The recovered encrypted vault requires its original key and an approved migration. This release does not collect replacement keys, decrypt legacy records or enable encrypted synchronization.'},
];
export default function EncryptionModel(){
 return <section><p className="rule-label mb-4">Data protection and key custody</p>
  <div className="border border-border bg-card p-5">
   <h2 className="display text-2xl leading-none">Native access, explicit recovery boundaries</h2>
   <div className="mt-5 grid gap-5 sm:grid-cols-3">{CONTROLS.map(({icon:Icon,title,detail})=><div key={title}>
    <h3 className="flex items-center gap-2 text-sm font-semibold"><Icon size={16}/>{title}</h3>
    <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{detail}</p>
   </div>)}</div>
   <p className="mt-4 border-t border-border pt-3 text-xs leading-relaxed text-muted-foreground">Core sign-in confirms workspace access. Provider consent, customer-held keys and Abracadabra pairing are separate capabilities; none is granted by the browser or by a saved setup preference.</p>
  </div>
 </section>;
}
