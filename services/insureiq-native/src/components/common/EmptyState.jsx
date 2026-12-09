export default function EmptyState({ title, body, action }) {
  return (
    <div className="flex flex-col items-start gap-3 border border-dashed border-border bg-card/40 px-6 py-10">
      <p className="display text-xl">{title}</p>
      {body ? <p className="max-w-md text-sm leading-relaxed text-muted-foreground">{body}</p> : null}
      {action}
    </div>
  );
}