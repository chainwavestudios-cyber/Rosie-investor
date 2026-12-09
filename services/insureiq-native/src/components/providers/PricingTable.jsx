import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function PricingTable({ rows, onSave, busy }) {
  const [draft, setDraft] = useState([]);

  useEffect(() => {
    setDraft(
      (rows || []).map((r) => ({
        service: r.service,
        label: r.label,
        unit_label: r.unit_label,
        retail: ((Number(r.retail_cents) || 0) / 100).toFixed(3),
        cost: ((Number(r.provider_cost_cents) || 0) / 100).toFixed(3),
      }))
    );
  }, [rows]);

  const update = (service, key, value) => {
    setDraft((list) => list.map((row) => (row.service === service ? { ...row, [key]: value } : row)));
  };

  const margin = (row) => {
    const retail = Number(row.retail) || 0;
    const cost = Number(row.cost) || 0;
    if (!retail) return '—';
    return `${Math.round(((retail - cost) / retail) * 100)}%`;
  };

  return (
    <div className="border border-border bg-card p-5">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-[12px]">
          <thead>
            <tr className="border-b border-border">
              <th className="pb-2 font-normal eyebrow">Service</th>
              <th className="pb-2 font-normal eyebrow">Provider cost</th>
              <th className="pb-2 font-normal eyebrow">Customer price</th>
              <th className="pb-2 font-normal eyebrow">Unit</th>
              <th className="pb-2 font-normal eyebrow">Margin</th>
            </tr>
          </thead>
          <tbody>
            {draft.map((row) => (
              <tr key={row.service} className="border-b border-border/70">
                <td className="py-2 pr-3">{row.label}</td>
                <td className="py-2 pr-3">
                  <Input
                    className="h-8 w-24 font-mono text-[12px]"
                    value={row.cost}
                    onChange={(e) => update(row.service, 'cost', e.target.value)}
                    inputMode="decimal"
                  />
                </td>
                <td className="py-2 pr-3">
                  <Input
                    className="h-8 w-24 font-mono text-[12px]"
                    value={row.retail}
                    onChange={(e) => update(row.service, 'retail', e.target.value)}
                    inputMode="decimal"
                  />
                </td>
                <td className="py-2 pr-3 text-muted-foreground">{row.unit_label}</td>
                <td className="py-2 font-mono text-[11px]">{margin(row)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex items-center gap-3">
        <Button
          size="sm"
          disabled={busy}
          onClick={() =>
            onSave(
              draft.map((row) => ({
                service: row.service,
                retail_cents: Math.round((Number(row.retail) || 0) * 100),
                provider_cost_cents: Math.round((Number(row.cost) || 0) * 100),
              }))
            )
          }
        >
          {busy ? 'Saving…' : 'Save pricing'}
        </Button>
        <p className="text-[11px] text-muted-foreground">Prices apply to the next lookup — no code change needed.</p>
      </div>
    </div>
  );
}