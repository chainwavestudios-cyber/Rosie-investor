import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useWorkspace } from '@/lib/workspace';
import { ACTION_LABELS, SOURCE_LABELS } from '@/lib/display';
import Pill from '@/components/common/Pill';

const FILTERS = [
  { key: 'all', label: 'Everything' },
  { key: 'ai_inference', label: 'AI inferred' },
  { key: 'call_transcript', label: 'From calls' },
  { key: 'csv_import', label: 'Imports' },
  { key: 'external_check', label: 'Checks' },
  { key: 'agent_input', label: 'Agent entered' },
];

const TONE = {
  ai_inference: 'warm',
  call_transcript: 'good',
  csv_import: 'neutral',
  external_check: 'neutral',
  agent_input: 'neutral',
  knowledge_base: 'good',
  system: 'cold',
};

export default function Audit() {
  const { agencyId } = useWorkspace();
  const [events, setEvents] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      setLoading(true);
      const query = filter === 'all' ? { agency_id: agencyId } : { agency_id: agencyId, source_type: filter };
      const page = await base44.entities.AuditEvent.filter(query, { sort: '-created_date', limit: 120 });
      if (alive) {
        setEvents(page.items || []);
        setLoading(false);
      }
    };
    load();
    return () => {
      alive = false;
    };
  }, [agencyId, filter]);

  return (
    <div className="rise space-y-7">
      <header>
        <p className="eyebrow">Audit trail</p>
        <h1 className="display mt-1.5 text-[40px] leading-none">Provenance</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Review recorded activities and their declared sources. New knowledge imports also register provenance metadata.
          Complete fact-level lineage and independent source verification are still in development.
        </p>
      </header>

      <div className="flex flex-wrap gap-1 border-b border-border pb-3">
        {FILTERS.map((item) => (
          <button
            key={item.key}
            onClick={() => setFilter(item.key)}
            className={
              filter === item.key
                ? 'rounded-sm bg-foreground px-2.5 py-1 text-[11.5px] text-background'
                : 'rounded-sm px-2.5 py-1 text-[11.5px] text-muted-foreground hover:text-foreground'
            }
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-sm border border-border bg-card/40" />
      ) : events.length ? (
        <div className="divide-y divide-border border-y border-border">
          {events.map((event) => (
            <div key={event.id} className="grid gap-2 py-3.5 md:grid-cols-[190px_1fr_150px] md:gap-5">
              <div className="flex flex-wrap items-start gap-1.5">
                <Pill tone={TONE[event.source_type] || 'neutral'}>
                  {SOURCE_LABELS[event.source_type] || event.source_type}
                </Pill>
                <Pill>{ACTION_LABELS[event.action] || event.action}</Pill>
              </div>
              <div className="min-w-0">
                <p className="text-[13px]">
                  {event.entity_label || event.entity_type}
                  <span className="ml-2 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                    {event.entity_type}
                  </span>
                </p>
                <p className="mt-0.5 text-[12px] leading-snug text-muted-foreground">{event.detail}</p>
                {event.source_ref ? (
                  <p className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted-foreground">
                    ref · {event.source_ref}
                  </p>
                ) : null}
              </div>
              <div className="md:text-right">
                <p className="text-[11.5px]">{event.actor_name || 'System'}</p>
                <p className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted-foreground">
                  {new Date(event.created_date).toLocaleString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    hour: 'numeric',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="border border-dashed border-border px-6 py-12">
          <p className="display text-2xl">Nothing logged yet</p>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            Import a lead, assign it, drag a card or coach a call — every action writes a line here.
          </p>
        </div>
      )}
    </div>
  );
}