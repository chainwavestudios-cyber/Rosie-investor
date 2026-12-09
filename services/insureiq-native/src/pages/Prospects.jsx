import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { logEvent } from '@/lib/audit';
import { useWorkspace } from '@/lib/workspace';
import { PROSPECT_STAGES } from '@/lib/display';
import { Button } from '@/components/ui/button';
import Board from '@/components/pipeline/Board';
import DealCard from '@/components/pipeline/DealCard';
import NewProspectDialog from '@/components/prospects/NewProspectDialog';
import { crmMetrics } from '@/lib/leadOperations';

export default function Prospects() {
  const { agencyId, user } = useWorkspace();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hotOnly, setHotOnly] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [report, setReport] = useState(null);
  const navigate = useNavigate();

  const load = async () => {
    const page = await base44.entities.Prospect.filter({ agency_id: agencyId }, { sort: '-intent_score', limit: 200 });
    setItems(page.items || []);
    const [leadPage, clientPage] = await Promise.all([base44.entities.Lead.filter({agency_id:agencyId},{limit:500}),base44.entities.Client.filter({agency_id:agencyId},{limit:500})]);
    setReport(crmMetrics(leadPage.items || [],page.items || [],clientPage.items || []));
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, [agencyId]);

  const move = async (item, stage) => {
    const previous = item.stage;
    setItems((current) => current.map((i) => (i.id === item.id ? { ...i, stage } : i)));
    await base44.entities.Prospect.update(item.id, { stage });
    await logEvent({
      agencyId,
      user,
      entityType: 'Prospect',
      entityId: item.id,
      entityLabel: item.full_name,
      action: 'stage_changed',
      field: 'stage',
      oldValue: previous,
      newValue: stage,
      sourceType: 'agent_input',
      sourceRef: 'pipeline drag',
      detail: `Moved from ${previous} to ${stage}`,
    });
  };

  const create = async (form) => {
    const today = new Date().toISOString().slice(0, 10);
    const created = await base44.entities.Prospect.create({
      agency_id: agencyId,
      ...form,
      owner_id: user?.id,
      owner_name: user?.full_name || user?.email,
      stage: 'new',
      heat: 'warm',
      intent_score: 0,
      profile_depth: 0,
      next_action: 'First outreach call',
      next_action_date: today,
    });
    await logEvent({
      agencyId,
      user,
      entityType: 'Prospect',
      entityId: created.id,
      entityLabel: created.full_name,
      action: 'created',
      sourceType: 'agent_input',
      sourceRef: form.source || 'manual entry',
      detail: 'Prospect added directly to the pipeline',
    });
    await load();
  };

  const visible = hotOnly ? items.filter((i) => i.heat === 'hot') : items;

  return (
    <div className="rise space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Prospect pipeline</p>
          <h1 className="display mt-1.5 text-[40px] leading-none">Deal flow</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Drag a card to move a prospect. Every move is written to the provenance ledger with who moved it
            and when.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant={hotOnly ? 'default' : 'outline'} size="sm" onClick={() => setHotOnly((v) => !v)}>
            Hot only
          </Button>
          <Button size="sm" onClick={() => setDialogOpen(true)}>
            <Plus className="mr-1.5 h-3.5 w-3.5" strokeWidth={1.6} />
            New prospect
          </Button>
        </div>
      </header>

      {report && <section aria-label="Agency CRM report" className="grid grid-cols-2 gap-2 md:grid-cols-4 lg:grid-cols-8">
        {[['Vault leads',report.leads],['Awaiting DNC',report.awaitingScreen],['Assigned',report.assigned],['Open prospects',report.prospects],['Hot prospects',report.hot],['Follow-ups due',report.followupsDue],['Clients',report.clients],['Annual premium',new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(report.premium)]].map(([label,value])=><div key={label} className="border border-border bg-card p-3"><p className="text-[10px] text-muted-foreground">{label}</p><p className="mt-1 text-lg font-semibold">{value}</p></div>)}
      </section>}
      <p className="text-[11px] text-muted-foreground">Agency-scoped live records (up to 500 per category); counts are operational snapshots, not certified financial reports.</p>
      {loading ? (
        <div className="h-64 animate-pulse rounded-sm border border-border bg-card/40" />
      ) : (
        <Board
          items={visible}
          stages={PROSPECT_STAGES}
          onMove={move}
          renderCard={(item) => <DealCard item={item} onClick={() => navigate(`/prospects/${item.id}`)} />}
        />
      )}

      <NewProspectDialog open={dialogOpen} onOpenChange={setDialogOpen} onCreate={create} />
    </div>
  );
}