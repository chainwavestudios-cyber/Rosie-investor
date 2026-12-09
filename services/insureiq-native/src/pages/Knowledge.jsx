import { useEffect, useState } from 'react';
import { Plus, BookOpen } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useWorkspace } from '@/lib/workspace';
import { Button } from '@/components/ui/button';
import AddSourceDialog from '@/components/knowledge/AddSourceDialog';
import SourceRow from '@/components/knowledge/SourceRow';

const FILTERS = [
  { key: 'all', label: 'Everything' },
  { key: 'document', label: 'Documents' },
  { key: 'website', label: 'Websites' },
  { key: 'call', label: 'Learned from calls' },
  { key: 'note', label: 'Notes' },
];

export default function Knowledge() {
  const { agencyId, agency, canEditKnowledge, isAdmin } = useWorkspace();
  const [tab, setTab] = useState('org');
  const [orgSources, setOrgSources] = useState([]);
  const [certified, setCertified] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      const [orgPage, certifiedPage] = await Promise.all([
        base44.entities.KnowledgeSource.filter({ agency_id: agencyId }, { sort: '-updated_date', limit: 200 }).catch(() => null),
        base44.entities.KnowledgeSource.filter({ scope: 'certified' }, { sort: '-certified_at', limit: 200 }).catch(() => null),
      ]);
      if (!alive) return;
      setOrgSources(orgPage?.items || []);
      setCertified(certifiedPage?.items || []);
      setLoading(false);
    };
    load();
    return () => {
      alive = false;
    };
  }, [agencyId]);

  const sources = tab === 'org' ? orgSources : certified;
  const visible = filter === 'all' ? sources : sources.filter((s) => s.kind === filter);
  const learned = orgSources.filter((s) => s.learned_from === 'call_learn').length;
  const carriers = new Set(orgSources.map((s) => s.carrier).filter(Boolean)).size;

  return (
    <div className="rise space-y-7">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Two libraries, one brain</p>
          <h1 className="display mt-1.5 text-[40px] leading-none">The Brain</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Bob reads the certified base for compliance and product fundamentals, and your own private brain for
            how {agency?.name || 'this organisation'} actually sells. Lessons learned on your calls never leave
            this workspace.
          </p>
        </div>
        {tab === 'org' ? (
          <Button size="sm" onClick={() => setOpen(true)} disabled={!isAdmin && !canEditKnowledge}>
            <Plus className="mr-1.5 h-3.5 w-3.5" strokeWidth={1.6} /> Add source
          </Button>
        ) : null}
      </header>

      <div className="flex flex-wrap gap-6 border-b border-border">
        {[
          { key: 'org', label: 'This organisation' },
          { key: 'certified', label: 'Certified base' },
        ].map((item) => (
          <button
            key={item.key}
            onClick={() => {
              setTab(item.key);
              setFilter('all');
            }}
            className={
              tab === item.key
                ? '-mb-px border-b-2 border-foreground pb-2 text-[13px] text-foreground'
                : '-mb-px border-b-2 border-transparent pb-2 text-[13px] text-muted-foreground hover:text-foreground'
            }
          >
            {item.label}
            <span className="ml-2 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
              {item.key === 'org' ? orgSources.length : certified.length}
            </span>
          </button>
        ))}
      </div>

      {tab === 'org' ? (
        <div className="grid grid-cols-3 gap-6 border-y border-border py-5">
          <div>
            <p className="eyebrow">Entries</p>
            <p className="display text-3xl leading-none">{orgSources.length}</p>
          </div>
          <div>
            <p className="eyebrow">Learned from calls</p>
            <p className="display text-3xl leading-none text-signal">{learned}</p>
          </div>
          <div>
            <p className="eyebrow">Carriers covered</p>
            <p className="display text-3xl leading-none">{carriers}</p>
          </div>
        </div>
      ) : (
        <p className="border-y border-border py-4 text-[12.5px] leading-relaxed text-muted-foreground">
          Maintained by UnderWriterIQ and read by every workspace. Read-only here: nothing an agency learns can
          be written back into it.
        </p>
      )}

      {tab === 'org' ? (
        <div className="flex flex-wrap gap-1 pb-1">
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
      ) : null}

      {loading ? (
        <div className="h-56 animate-pulse rounded-sm border border-border bg-card/40" />
      ) : visible.length ? (
        <div className="divide-y divide-border border-y border-border">
          {visible.map((source) => (
            <SourceRow key={source.id} source={source} />
          ))}
        </div>
      ) : (
        <div className="border border-dashed border-border px-6 py-12">
          <BookOpen className="h-5 w-5 text-muted-foreground" strokeWidth={1.4} />
          <p className="display mt-3 text-2xl">
            {tab === 'org' ? 'Your brain is empty' : 'No certified entries yet'}
          </p>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            {tab === 'org'
              ? 'Start with a carrier product page or a PDF sheet. Bob will summarise it and start citing it on calls.'
              : 'The certified base is stocked by UnderWriterIQ before it is switched on for your workspace.'}
          </p>
        </div>
      )}

      <AddSourceDialog
        open={open}
        onOpenChange={setOpen}
        onAdded={(source) => {
          setOrgSources((current) => [source, ...current]);
        }}
      />
    </div>
  );
}