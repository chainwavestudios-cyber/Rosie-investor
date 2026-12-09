import { useCallback, useEffect, useState } from 'react';
import { callFn } from '@/lib/api';
import { useWorkspace } from '@/lib/workspace';
import ProviderCard from '@/components/providers/ProviderCard';
import PricingTable from '@/components/providers/PricingTable';
import DevAllowance from '@/components/providers/DevAllowance';

const money = (cents) => '$' + ((Number(cents) || 0) / 100).toFixed(2);

export default function Providers() {
  const { agency } = useWorkspace();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setError('');
      setData(await callFn('providerAdmin', { action: 'status' }));
    } catch (e) {
      setError(e?.response?.data?.error || 'Provider controls are unavailable.');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const act = async (payload) => {
    setBusy(true);
    setNotice('');
    setError('');
    try {
      setData(await callFn('providerAdmin', payload));
      return true;
    } catch (e) {
      const body = e?.response?.data;
      if (body?.requires_confirmation) setNotice(body.message);
      else setError(body?.error || 'That action failed.');
      return false;
    } finally {
      setBusy(false);
    }
  };

  const onTest = async (key) => {
    setBusy(true);
    setNotice('');
    setError('');
    try {
      const res = await callFn('providerAdmin', { action: 'test', provider: key, confirm_credit_spend: true });
      setNotice(
        `${res.result?.ok ? 'Connection test passed' : 'Connection test failed'} — HTTP ${res.result?.http_status || 0}. ${res.result?.detail || ''}`
      );
      await load();
    } catch (e) {
      const body = e?.response?.data;
      setError(body?.error || 'The connection test could not run.');
    } finally {
      setBusy(false);
    }
  };

  if (error && !data) {
    return (
      <div className="rise space-y-4">
        <p className="eyebrow">Platform operator</p>
        <h1 className="display text-[40px] leading-none">Master providers</h1>
        <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">{error}</p>
      </div>
    );
  }

  if (!data) {
    return <div className="h-56 animate-pulse rounded-sm border border-border bg-card/40" />;
  }

  const configured = data.providers.filter((p) => p.configured).length;
  const lookups = Object.values(data.screening_usage || {}).reduce((sum, row) => sum + (row.lookups || 0), 0);
  const providerCost = Object.values(data.screening_usage || {}).reduce((sum, row) => sum + (row.provider_cost_cents || 0), 0);
  const charges = Object.values(data.screening_usage || {}).reduce((sum, row) => sum + (row.customer_charge_cents || 0), 0);

  return (
    <div className="rise space-y-9">
      <header>
        <p className="eyebrow">Platform operator · {agency?.name || 'workspace'}</p>
        <h1 className="display mt-1.5 text-[40px] leading-none">Master providers</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Rosie AI holds the master accounts. Every customer call is billed to this platform, never to a credential a
          customer can see. A configured key is not a working connection — run a test.
        </p>
      </header>

      {notice ? <p className="border border-signal/40 bg-signal/5 px-4 py-3 text-[12px] leading-relaxed">{notice}</p> : null}
      {error ? <p className="border-l-2 border-destructive pl-3 text-[12px] text-destructive">{error}</p> : null}

      <section className="grid grid-cols-2 gap-4 border-y border-border py-4 sm:grid-cols-4">
        {[
          { label: 'Credentials set', value: `${configured} / ${data.providers.length}` },
          { label: 'Lookups this month', value: lookups },
          { label: 'Provider cost', value: money(providerCost) },
          { label: 'Customer charges', value: money(charges) },
        ].map((item) => (
          <div key={item.label}>
            <p className="eyebrow">{item.label}</p>
            <p className="display text-2xl leading-none">{item.value}</p>
          </div>
        ))}
      </section>

      <section>
        <p className="rule-label mb-4">Provider register</p>
        <div className="grid gap-4 lg:grid-cols-2">
          {data.providers.map((provider) => (
            <ProviderCard
              key={provider.key}
              provider={provider}
              busy={busy}
              onTest={onTest}
              onToggle={(key, enabled) => act({ action: 'toggle', provider: key, enabled })}
            />
          ))}
        </div>
      </section>

      <section>
        <p className="rule-label mb-4">Retail pricing and margin</p>
        <PricingTable rows={data.pricing} busy={busy} onSave={(pricing) => act({ action: 'pricing', pricing })} />
      </section>

      <section>
        <p className="rule-label mb-4">Access without billing</p>
        <DevAllowance access={data.development_access} busy={busy} onSave={(payload) => act({ action: 'development', ...payload })} />
      </section>

      <section>
        <p className="rule-label mb-4">Connection test receipts</p>
        <div className="border border-border bg-card">
          {data.receipts.length ? (
            <ul className="divide-y divide-border">
              {data.receipts.map((receipt) => (
                <li key={receipt.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-[11.5px]">
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em]">{receipt.provider}</span>
                  <span className={receipt.ok ? 'text-success' : 'text-destructive'}>
                    {receipt.ok ? 'Passed' : 'Failed'} · HTTP {receipt.http_status || '—'}
                  </span>
                  <span className="max-w-[50%] truncate text-muted-foreground">{receipt.detail}</span>
                  <span className="text-muted-foreground">{new Date(receipt.occurred_at).toLocaleString()}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-4 py-4 text-[12px] text-muted-foreground">No connection tests have been run yet.</p>
          )}
        </div>
      </section>

      <p className="border-l-2 border-border pl-3 text-[11.5px] leading-relaxed text-muted-foreground">
        {data.note} Master provider controls are restricted to the workspace owner; move them to a dedicated operator
        workspace before customer onboarding opens.
      </p>
    </div>
  );
}