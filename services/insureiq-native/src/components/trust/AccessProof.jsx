import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';

const COUNTERS = [
  { entity: 'Prospect', label: 'Prospect records' },
  { entity: 'Client', label: 'Client records' },
  { entity: 'CrmTask', label: 'Workspace tasks' },
  { entity: 'AuditEvent', label: 'Ledger events' },
  { entity: 'AiUsageLedger', label: 'Metered AI calls' },
];

export default function AccessProof({ agency, agencyId }) {
  const navigate = useNavigate();
  const [counts, setCounts] = useState(null);
  const [checkedAt, setCheckedAt] = useState('');

  useEffect(() => {
    let alive = true;
    Promise.all(COUNTERS.map((item) => base44.entities[item.entity].count({ agency_id: agencyId }).catch(() => null)))
      .then((results) => {
        if (!alive) return;
        setCounts(COUNTERS.map((item, index) => ({ label: item.label, value: results[index] })));
        setCheckedAt(new Date().toLocaleTimeString());
      });
    return () => {
      alive = false;
    };
  }, [agencyId]);

  return (
    <section>
      <p className="rule-label mb-4">Independently checkable access</p>
      <div className="border border-border bg-card p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-[12.5px]">Read under your own credentials</p>
            <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted-foreground">
              These counts are read through your verified server session. The server scopes records to your Core workspace; requests for another workspace are denied.
            </p>
          </div>
          <div>
            <p className="text-[12.5px]">Workspace you can verify</p>
            <p className="mt-1.5 break-all font-mono text-[11px] tracking-[0.08em]">
              {agencyId || 'Workspace not verified'}
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
              This is a workspace reference, not a credential or encryption key. Legacy ciphertext and key recovery require a separate verified migration.
            </p>
            <Button size="sm" variant="outline" className="mt-3" onClick={() => navigate('/settings')}>
              Open workspace settings
            </Button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4 border-t border-border pt-4 sm:grid-cols-5">
          {(counts || COUNTERS.map((item) => ({ label: item.label, value: null }))).map((item) => (
            <div key={item.label}>
              <p className="eyebrow">{item.label}</p>
              <p className="display text-2xl leading-none">{item.value === null ? '—' : item.value}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 font-mono text-[9.5px] uppercase tracking-[0.14em] text-muted-foreground">
          Read {checkedAt || '—'} · workspace {agencyId?.slice(0, 8)}
        </p>
      </div>
    </section>
  );
}