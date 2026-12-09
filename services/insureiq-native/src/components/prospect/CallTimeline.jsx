import Pill from '@/components/common/Pill';
import { shortDate } from '@/lib/display';

export default function CallTimeline({ calls }) {
  if (!calls.length) {
    return (
      <div className="border border-dashed border-border px-5 py-6">
        <p className="display text-xl">No calls logged</p>
        <p className="mt-1.5 text-[12.5px] text-muted-foreground">
          Paste a transcript or a call recording transcript and Bob will coach it, score it and learn from it.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {calls.map((call) => (
        <article key={call.id} className="border border-border bg-card">
          <header className="flex items-center justify-between border-b border-border px-4 py-2.5">
            <div className="flex items-center gap-2">
              <Pill tone="ink">{call.score ?? 0}/100</Pill>
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                {shortDate(call.call_date)} · {call.channel}
              </span>
            </div>
            {call.headline ? (
              <span className="hidden max-w-[45%] truncate text-[11.5px] text-muted-foreground sm:block">
                {call.headline}
              </span>
            ) : null}
          </header>

          <div className="space-y-3 px-4 py-3">
            {call.summary ? <p className="text-[12.5px] leading-relaxed">{call.summary}</p> : null}

            {(call.coaching || []).length ? (
              <div>
                <p className="eyebrow mb-1.5">Bob's notes</p>
                <ul className="space-y-1">
                  {call.coaching.map((note, index) => (
                    <li key={index} className="text-[12px] leading-snug text-muted-foreground">
                      — {note}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="flex flex-wrap gap-1.5">
              {(call.objections || []).map((obj, index) => (
                <Pill key={index} tone={obj.severity === 'high' ? 'bad' : obj.severity === 'medium' ? 'warm' : 'neutral'}>
                  {obj.label}
                </Pill>
              ))}
              {(call.buying_signals || []).map((signal, index) => (
                <Pill key={`s${index}`} tone="good">
                  signal
                </Pill>
              ))}
            </div>

            {call.next_best_action ? (
              <p className="border-l-2 border-signal pl-2.5 text-[12px] leading-snug">
                <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">Next · </span>
                {call.next_best_action}
              </p>
            ) : null}
          </div>
        </article>
      ))}
    </div>
  );
}