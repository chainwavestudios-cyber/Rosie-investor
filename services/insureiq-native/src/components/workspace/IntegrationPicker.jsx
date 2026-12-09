import { Check } from 'lucide-react';
import { INTEGRATION_GROUPS, MEETING_TOOLS, toolStatus } from '@/lib/integrations';

function ToolButton({ tool, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        active
          ? 'flex items-start gap-2 border border-foreground bg-foreground/5 p-3 text-left'
          : 'flex items-start gap-2 border border-border p-3 text-left hover:border-foreground/40'
      }
    >
      <span
        className={
          active
            ? 'mt-0.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center border border-foreground bg-foreground'
            : 'mt-0.5 h-3.5 w-3.5 shrink-0 border border-border'
        }
      >
        {active ? <Check className="h-2.5 w-2.5 text-background" strokeWidth={3} /> : null}
      </span>
      <span className="min-w-0">
        <span className="flex flex-wrap items-center gap-1.5">
          <span className="text-[12.5px]">{tool.label}</span>
          <span className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-muted-foreground">
            {toolStatus(tool) === 'connector' ? 'OAuth setup' : 'API setup'}
          </span>
        </span>
        {tool.blurb ? (
          <span className="mt-1 block text-[11px] leading-relaxed text-muted-foreground">{tool.blurb}</span>
        ) : null}
      </span>
    </button>
  );
}

export default function IntegrationPicker({ integrations = [], meetingTool, onIntegrations, onMeetingTool }) {
  const toggle = (key) => {
    const next = integrations.includes(key) ? integrations.filter((item) => item !== key) : [...integrations, key];
    onIntegrations(next);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="rule-label mb-3">Meeting tool</p>
        <div className="grid gap-2 sm:grid-cols-3">
          {MEETING_TOOLS.map((tool) => (
            <ToolButton
              key={tool.key}
              tool={tool}
              active={meetingTool === tool.key}
              onClick={() => onMeetingTool(tool.key)}
            />
          ))}
        </div>
      </div>

      {INTEGRATION_GROUPS.map((group) => (
        <div key={group.key}>
          <p className="rule-label mb-3">{group.label}</p>
          {group.note ? <p className="mb-2 text-[11.5px] leading-relaxed text-muted-foreground">{group.note}</p> : null}
          <div className="grid gap-2 sm:grid-cols-2">
            {group.tools.map((tool) => (
              <ToolButton
                key={tool.key}
                tool={tool}
                active={integrations.includes(tool.key)}
                onClick={() => toggle(tool.key)}
              />
            ))}
          </div>
        </div>
      ))}

      <p className="border-l-2 border-border pl-3 text-[11px] leading-relaxed text-muted-foreground">
        Selections save your organization's setup preferences. Authorize provider accounts in Integrations after your workspace and seat are verified. A selection alone never connects an account.
      </p>
    </div>
  );
}