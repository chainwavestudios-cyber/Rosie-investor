export default function Stat({ label, value, note, tone = 'default' }) {
  return (
    <div className="flex flex-col gap-1 border-l border-border pl-4 first:border-l-0 first:pl-0">
      <span className="eyebrow">{label}</span>
      <span
        className={
          tone === 'signal'
            ? 'display text-4xl leading-none text-signal'
            : 'display text-4xl leading-none text-foreground'
        }
      >
        {value}
      </span>
      {note ? <span className="text-xs text-muted-foreground">{note}</span> : null}
    </div>
  );
}