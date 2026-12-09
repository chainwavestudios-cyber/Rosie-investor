import { cn } from '@/lib/utils';

const TONES = {
  neutral: 'border-border bg-secondary text-secondary-foreground',
  hot: 'border-signal/30 bg-signal/10 text-signal',
  warm: 'border-chart-3/40 bg-chart-3/10 text-chart-3',
  cold: 'border-border bg-muted text-muted-foreground',
  good: 'border-success/30 bg-success/10 text-success',
  bad: 'border-destructive/30 bg-destructive/10 text-destructive',
  ink: 'border-foreground/20 bg-foreground text-background',
};

export default function Pill({ tone = 'neutral', children, className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-[3px] font-mono text-[9.5px] uppercase tracking-[0.14em]',
        TONES[tone] || TONES.neutral,
        className
      )}
    >
      {children}
    </span>
  );
}