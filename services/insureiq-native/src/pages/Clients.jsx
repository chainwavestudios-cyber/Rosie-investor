import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useWorkspace } from '@/lib/workspace';
import { logEvent } from '@/lib/audit';
import { CLIENT_STAGES } from '@/lib/display';
import Board from '@/components/pipeline/Board';
import DealCard from '@/components/pipeline/DealCard';


export default function Clients() {
  const { agencyId, user } = useWorkspace();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [hotOnly, setHotOnly] = useState(false);

  const load = async () => {
    const page = await base44.entities.Client.filter({ agency_id: agencyId }, { sort: '-updated_date', limit: 200 });
    setItems(page.items || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, [agencyId]);

  const move = async (item, stage) => {
    const previous = item.stage;
    setItems((current) => current.map((i) => (i.id === item.id ? { ...i, stage } : i)));
    await base44.entities.Client.update(item.id, { stage });
    await logEvent({
      agencyId,
      user,
      entityType: 'Client',
      entityId: item.id,
      entityLabel: item.full_name,
      action: 'stage_changed',
      field: 'stage',
      oldValue: previous,
      newValue: stage,
      sourceType: 'agent_input',
      sourceRef: 'client pipeline drag',
      detail: `Client moved from ${previous} to ${stage}`,
    });
  };

  const visible = hotOnly ? items.filter((i) => i.heat === 'hot') : items;

  return (
    <div className="rise space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Client pipeline</p>
          <h1 className="display mt-1.5 text-[40px] leading-none">Book of business</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Prospects land here the moment they convert. Nothing leaves the pipeline silently — stage moves and
            portal changes are all logged.
          </p>
        </div>
        <button
          onClick={() => setHotOnly((v) => !v)}
          className={
            hotOnly
              ? 'rounded-sm bg-foreground px-3 py-1.5 text-[11.5px] text-background'
              : 'rounded-sm border border-border px-3 py-1.5 text-[11.5px] text-muted-foreground hover:text-foreground'
          }
        >
          Hot clients only
        </button>
      </header>

      {loading ? (
        <div className="h-64 animate-pulse rounded-sm border border-border bg-card/40" />
      ) : items.length ? (
        <Board
          items={visible}
          stages={CLIENT_STAGES}
          onMove={move}
          renderCard={(item) => <DealCard item={item} kind="client" onClick={() => navigate("/clients/" + item.id)} />}
        />
      ) : (
        <div className="border border-dashed border-border px-6 py-12">
          <p className="display text-2xl">No clients yet</p>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            Open a prospect and convert them. Their policies, premium and review date carry over here.
          </p>
        </div>
      )}


    </div>
  );
}