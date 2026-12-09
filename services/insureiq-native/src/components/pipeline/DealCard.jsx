import Pill from '@/components/common/Pill';
import { heatTone, initialsOf, money, shortDate } from '@/lib/display';

export default function DealCard({ item, kind = 'prospect', onClick }) {
  const isProspect = kind === 'prospect';
  return (
    <div className="border border-border bg-card p-3 transition-colors hover:border-foreground/30">
      <button onClick={onClick} className="block w-full text-left">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[13px] leading-tight">{item.full_name}</p>
          <Pill tone={heatTone(item.heat)}>{item.heat}</Pill>
        </div>

        {isProspect ? (
          <>
            <p className="mt-1.5 line-clamp-2 text-[11.5px] leading-snug text-muted-foreground">
              {item.headline || item.summary || 'Profile not built yet'}
            </p>
            <div className="mt-2.5 flex items-center gap-2">
              <div className="h-[3px] flex-1 bg-border">
                <div className="h-full bg-signal" style={{ width: `${Math.min(item.intent_score || 0, 100)}%` }} />
              </div>
              <span className="font-mono text-[9px] text-muted-foreground">{item.intent_score || 0}</span>
            </div>
          </>
        ) : (
          <p className="mt-1.5 text-[11.5px] leading-snug text-muted-foreground">
            {(item.policies || []).length} polic{(item.policies || []).length === 1 ? 'y' : 'ies'} ·{' '}
            {money(item.annual_premium)} AP
          </p>
        )}
      </button>

      <div className="mt-2.5 flex items-center justify-between border-t border-border pt-2 font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
        <span>{shortDate(isProspect ? item.next_action_date : item.next_review_date)}</span>
        <span>{initialsOf(item.owner_name)}</span>
      </div>
    </div>
  );
}