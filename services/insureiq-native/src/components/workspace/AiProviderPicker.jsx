import { AI_PROVIDERS } from '../../lib/aiProviders';

export default function AiProviderPicker({ value, onChange }) {
  const toggle = (key) => {
    onChange(value.includes(key) ? value.filter((item) => item !== key) : [...value, key]);
  };

  return (
    <div className="space-y-2">
      <p className="eyebrow">AI providers, on from day one</p>
      <p className="text-[11.5px] leading-relaxed text-muted-foreground">
        No provider keys to paste. Each workspace is issued its own internal keys, and the switch is yours.
      </p>
      <div className="grid gap-2 sm:grid-cols-2">
        {AI_PROVIDERS.map((provider) => {
          const on = value.includes(provider.key);
          return (
            <button
              type="button"
              key={provider.key}
              onClick={() => toggle(provider.key)}
              className={
                on
                  ? 'border border-foreground bg-foreground/5 p-3 text-left'
                  : 'border border-border p-3 text-left hover:border-foreground/40'
              }
            >
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-[13px]">{provider.label}</p>
                <span className="eyebrow">{on ? 'On' : 'Off'}</span>
              </div>
              <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">{provider.blurb}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}