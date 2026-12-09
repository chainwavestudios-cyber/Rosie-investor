import Pill from '@/components/common/Pill';
import { shortDate } from '@/lib/display';

const LABELS = {
  occupation: 'Occupation',
  household: 'Household',
  budget_signal: 'Budget signal',
  timeline: 'Timeline',
  decision_style: 'Decision style',
};

export default function IntentPanel({ prospect }) {
  const profile = prospect.profile || {};
  const entries = Object.keys(LABELS).filter((k) => profile[k]);

  if (!entries.length && !(profile.goals || []).length && !(profile.concerns || []).length) {
    return (
      <div className="border border-dashed border-border px-5 py-6">
        <p className="display text-xl">No profile yet</p>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground">
          Log a call with Bob. Every call deepens this profile, and Bob marks exactly what came from where.
        </p>
      </div>
    );
  }

  return (
    <div className="border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <span className="eyebrow">Intent profile</span>
        <Pill tone="ink">depth {prospect.profile_depth || 0}</Pill>
      </div>
      <dl className="divide-y divide-border">
        {entries.map((key) => (
          <div key={key} className="grid grid-cols-[110px_1fr] gap-3 px-4 py-2.5">
            <dt className="font-mono text-[9px] uppercase leading-4 tracking-[0.14em] text-muted-foreground">
              {LABELS[key]}
            </dt>
            <dd className="text-[12.5px] leading-snug">{profile[key]}</dd>
          </div>
        ))}
        {(profile.goals || []).length ? (
          <div className="grid grid-cols-[110px_1fr] gap-3 px-4 py-2.5">
            <dt className="font-mono text-[9px] uppercase leading-4 tracking-[0.14em] text-muted-foreground">Goals</dt>
            <dd className="space-y-1">
              {profile.goals.map((goal) => (
                <p key={goal} className="text-[12.5px] leading-snug">— {goal}</p>
              ))}
            </dd>
          </div>
        ) : null}
        {(profile.concerns || []).length ? (
          <div className="grid grid-cols-[110px_1fr] gap-3 px-4 py-2.5">
            <dt className="font-mono text-[9px] uppercase leading-4 tracking-[0.14em] text-muted-foreground">Concerns</dt>
            <dd className="space-y-1">
              {profile.concerns.map((concern) => (
                <p key={concern} className="text-[12.5px] leading-snug">— {concern}</p>
              ))}
            </dd>
          </div>
        ) : null}
        <div className="flex items-center justify-between px-4 py-2.5">
          <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
            Rebuilt from {prospect.call_count || 0} call{(prospect.call_count || 0) === 1 ? '' : 's'}
          </span>
          <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
            {shortDate(prospect.profile_updated_at)}
          </span>
        </div>
      </dl>
    </div>
  );
}