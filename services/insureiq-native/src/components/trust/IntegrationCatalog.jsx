import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { INTEGRATION_GROUPS, MEETING_TOOLS, toolStatus } from '@/lib/integrations';

export default function IntegrationCatalog() {
  const navigate = useNavigate();
  const groups = [
    { key: 'meetings', label: 'Meeting tools', note: 'Where reviews and follow-ups actually happen.', tools: MEETING_TOOLS },
    ...INTEGRATION_GROUPS,
  ];
  const total = groups.reduce((sum, group) => sum + group.tools.length, 0);

  return (
    <section>
      <p className="rule-label mb-4">Connections</p>
      <div className="border border-border bg-card p-5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
          <div>
            <p className="display text-2xl leading-none">
              {total} integrations across {groups.length} areas
            </p>
            <p className="mt-2 max-w-2xl text-[12px] leading-relaxed text-muted-foreground">
              Anything marked connector is authorised once per workspace through the provider's own consent screen.
              Anything marked your keys runs on credentials the agency already owns. Each connection is recorded against
              this workspace only.
            </p>
          </div>
          <Button size="sm" variant="outline" onClick={() => navigate('/settings')}>
            Choose your stack
          </Button>
        </div>

        <div className="mt-4 space-y-4">
          {groups.map((group) => (
            <div key={group.key}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-[12.5px]">{group.label}</p>
                <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-muted-foreground">
                  {group.tools.length} tools
                </p>
              </div>
              {group.note ? <p className="mt-0.5 text-[11px] text-muted-foreground">{group.note}</p> : null}
              <div className="mt-2 flex flex-wrap gap-1.5">
                {group.tools.map((tool) => (
                  <span
                    key={tool.key}
                    className="inline-flex items-center gap-1.5 border border-border px-2 py-1 text-[11px] text-muted-foreground"
                    title={tool.blurb || tool.label}
                  >
                    {tool.label}
                    <span className="font-mono text-[8.5px] uppercase tracking-[0.14em] opacity-70">
                      {toolStatus(tool) === 'connector' ? 'connector' : 'keys'}
                    </span>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}