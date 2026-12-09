import React from 'react';
import {Link} from 'react-router-dom';
import {LockKeyhole} from 'lucide-react';
import {usePlatformOperator} from '@/lib/usePlatformOperator';

/** Fail-closed operator route guard backed by a fresh server permission check.
 * This is not a substitute for server-side authorization on each operation.
 */
export default function PlatformOperatorGate({children}){
 const {isPlatformOperator,checking}=usePlatformOperator();
 if(checking)return <section role="status" className="p-6 text-sm">Verifying Rosie platform authorization…</section>;
 if(isPlatformOperator)return children;
 return <section role="alert" data-testid="platform-operator-denied" className="mx-auto max-w-xl space-y-4 rounded-lg border border-border bg-card p-6">
  <div className="flex items-center gap-2"><LockKeyhole className="h-5 w-5 text-muted-foreground" aria-hidden="true"/><h1 className="text-xl font-semibold">Platform operator access required</h1></div>
  <p className="text-sm text-muted-foreground">Subscription product and price administration is restricted to Rosie platform operators. Agency administrator seats do not grant Stripe product access.</p>
  <Link to="/" className="inline-flex rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Return to agency dashboard</Link>
 </section>;
}
