const PILLARS = [
  {
    title: 'Live sales and knowledge support',
    body: 'Product lines, application detail and on-demand policy answers surface while the call is still running, with call coaching beside them.',
  },
  {
    title: 'Data-driven client insight',
    body: 'Every call, message and note accumulates into a profile and an intent reading that sharpens as the relationship runs.',
  },
  {
    title: 'Automated operations and teamwork',
    body: 'Outreach, appointment booking, inbound handling, lead distribution and compliance review run as one workflow across the team.',
  },
  {
    title: 'AI training and simulation',
    body: 'Simulated buyers and a simulated compliance desk let an agent rehearse the conversation and the application before it is real.',
  },
  {
    title: 'Connected to the existing stack',
    body: 'Calendar, mail, e-signature, CRM, marketing, storage and telephony attach per workspace, so the platform sits inside the tools the agency already pays for.',
  },
];

export default function CapabilityRegister() {
  return (
    <section>
      <p className="rule-label mb-4">What the platform does</p>
      <div className="grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
        {PILLARS.map((pillar, index) => (
          <div key={pillar.title} className="bg-card p-5">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-muted-foreground">
              {String(index + 1).padStart(2, '0')}
            </p>
            <p className="display mt-2 text-xl leading-tight">{pillar.title}</p>
            <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">{pillar.body}</p>
          </div>
        ))}
        <div className="bg-card p-5">
          <p className="eyebrow">Two guarantees</p>
          <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">
            No record appears without a source. No workspace record crosses into another workspace, by rule rather than
            by convention.
          </p>
        </div>
      </div>
    </section>
  );
}