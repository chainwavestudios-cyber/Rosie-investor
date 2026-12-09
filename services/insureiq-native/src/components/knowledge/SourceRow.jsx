import Pill from '@/components/common/Pill';
import { shortDate } from '@/lib/display';

export const KIND_LABEL = {
  website: 'Website',
  document: 'Document',
  call: 'From a call',
  note: 'Note',
  product: 'Product',
};

export default function SourceRow({ source }) {
  const certified = (source.scope || 'org') === 'certified';
  return (
    <article className="py-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[14px]">{source.title}</p>
            <Pill tone={certified ? 'ink' : source.learned_from === 'call_learn' ? 'good' : 'neutral'}>
              {certified ? 'Certified' : KIND_LABEL[source.kind] || source.kind}
            </Pill>
            {source.carrier ? <Pill>{source.carrier}</Pill> : null}
            {!certified && source.origin_org ? <Pill tone="cold">{source.origin_org}</Pill> : null}
          </div>
          <p className="mt-1.5 max-w-3xl text-[12.5px] leading-relaxed text-muted-foreground">
            {source.summary || (source.content || '').slice(0, 200)}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {(source.topics || []).map((topic) => (
              <span key={topic} className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                {topic}
              </span>
            ))}
          </div>
        </div>
        <div className="text-right">
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
            {shortDate(source.updated_date || source.created_date)}
          </p>
          <p className="mt-1 max-w-[190px] text-[10.5px] leading-snug text-muted-foreground">{source.provenance}</p>
        </div>
      </div>
    </article>
  );
}