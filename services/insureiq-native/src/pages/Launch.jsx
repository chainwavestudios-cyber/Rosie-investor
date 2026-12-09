import { useState } from 'react';
import ReadinessChecklist from '@/components/readiness/ReadinessChecklist';
import { useWorkspace } from '@/lib/workspace';

export default function Launch() {
  const { agency } = useWorkspace();
  const [counts, setCounts] = useState({ ready: 0, action: 0, later: 0 });

  return (
    <div className="rise space-y-9">
      <header>
        <p className="eyebrow">Production readiness</p>
        <h1 className="display mt-1.5 text-[40px] leading-none">Launch</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          The live state of {agency?.name || 'this workspace'} against everything the platform claims. Each row is read
          from the database now, not asserted in copy — what is ready, what needs you, and what is not built.
        </p>
      </header>

      <section className="grid grid-cols-3 gap-4 border-y border-border py-4">
        {[
          { label: 'Ready', value: counts.ready },
          { label: 'Needs action', value: counts.action },
          { label: 'Not built', value: counts.later },
        ].map((item) => (
          <div key={item.label}>
            <p className="eyebrow">{item.label}</p>
            <p className="display text-3xl leading-none">{item.value}</p>
          </div>
        ))}
      </section>

      <ReadinessChecklist onCounts={setCounts} />

      <p className="border-l-2 border-border pl-3 text-[11.5px] leading-relaxed text-muted-foreground">
        Bob is a module inside this platform, not a separate product: the seats, brain, provenance ledger, metered AI
        and encrypted store all sit underneath it, and everything Bob does is attributed to a named workspace identity.
      </p>
    </div>
  );
}