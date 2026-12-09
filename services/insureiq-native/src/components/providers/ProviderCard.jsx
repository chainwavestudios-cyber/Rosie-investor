import { useState } from 'react';
import { Button } from '@/components/ui/button';
import Pill from '@/components/common/Pill';

const money = (cents) => '$' + ((Number(cents) || 0) / 100).toFixed(2);

export default function ProviderCard({ provider, onTest, onToggle, busy }) {
  const [confirming, setConfirming] = useState(false);

  const runTest = () => {
    if (provider.billable_test && !confirming) {
      setConfirming(true);
      return;
    }
    setConfirming(false);
    onTest(provider.key);
  };

  return (
    <article className="border border-border bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="display text-2xl leading-none">{provider.label}</p>
          <p className="mt-2 text-[11.5px] leading-relaxed text-muted-foreground">{provider.purpose}</p>
        </div>
        <Pill tone={provider.configured ? 'good' : 'bad'}>{provider.configured ? 'Key set' : 'No key'}</Pill>
      </div>

      <dl className="mt-4 space-y-1.5 border-t border-border pt-3 text-[11.5px]">
        <div className="flex justify-between gap-3">
          <dt className="text-muted-foreground">Supported operations</dt>
          <dd className="max-w-[60%] text-right">{provider.operations.join(' · ')}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-muted-foreground">Rate limits</dt>
          <dd className="max-w-[60%] text-right">{provider.rate_limits}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-muted-foreground">Cost</dt>
          <dd className="max-w-[60%] text-right">{provider.cost_note}</dd>
        </div>
        {provider.usage ? (
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">This month</dt>
            <dd className="max-w-[60%] text-right">
              {(provider.usage.lookups ?? provider.usage.requests ?? 0)} calls · cost{' '}
              {money(provider.usage.provider_cost_cents)} · charged {money(provider.usage.customer_charge_cents)}
            </dd>
          </div>
        ) : null}
      </dl>

      <div className="mt-4 space-y-2">
        <p className="eyebrow">Last connection test</p>
        {provider.last_test ? (
          <p className="text-[11.5px]">
            <Pill tone={provider.last_test.ok ? 'good' : 'bad'}>
              {provider.last_test.ok ? 'Passed' : 'Failed'}
            </Pill>{' '}
            <span className="text-muted-foreground">
              {new Date(provider.last_test.at).toLocaleString()} · HTTP {provider.last_test.http_status || '—'}
            </span>
          </p>
        ) : (
          <p className="text-[11.5px] text-muted-foreground">
            Never tested. A saved key is not evidence that the connection works.
          </p>
        )}
        {provider.last_error ? (
          <p className="text-[11.5px] text-destructive">Last error: {provider.last_error.detail}</p>
        ) : null}
        {provider.endpoint_confirmed === false ? (
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            Endpoint path is unconfirmed with the provider documentation — read the HTTP status before trusting results.
          </p>
        ) : null}
      </div>

      {confirming ? (
        <p className="mt-3 border border-signal/40 bg-signal/5 px-3 py-2 text-[11px] leading-relaxed">
          This test sends a real provider request and may consume one unit of provider credit. Confirm to continue.
        </p>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button size="sm" variant={confirming ? 'default' : 'outline'} onClick={runTest} disabled={busy || !provider.configured}>
          {confirming ? 'Confirm test' : 'Test connection'}
        </Button>
        {provider.ai_provider ? (
          <Button size="sm" variant="ghost" onClick={() => onToggle(provider.key, !provider.enabled)} disabled={busy || !provider.configured}>
            {provider.enabled ? 'Disable for this workspace' : 'Enable for this workspace'}
          </Button>
        ) : null}
        {confirming ? (
          <button className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-muted-foreground" onClick={() => setConfirming(false)}>
            Cancel
          </button>
        ) : null}
      </div>
    </article>
  );
}