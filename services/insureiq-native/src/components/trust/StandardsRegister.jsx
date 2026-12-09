const STANDARDS = [
  {
    code: 'GLBA',
    name: 'Safeguards Rule, 16 CFR Part 314',
    needs: 'A written information security programme, encryption of customer information in transit and at rest, access controls, and vendor oversight.',
    posture:
      'Encrypted store, workspace row rules and the access ledger are the technical half. The written programme and vendor register remain the agency\'s to hold.',
  },
  {
    code: 'NAIC',
    name: 'Model Bulletin on AI Systems by Insurers',
    needs: 'Governance and risk management for AI, third-party accountability, records of what the model was given, disclosure to regulators on request.',
    posture:
      'Each AI call is bound to a named workspace service identity and metered with its provider and model, so an inference can be reconstructed later.',
  },
  {
    code: 'ACORD',
    name: 'Forms and data standards',
    needs: 'Application and policy detail in the structure carriers and aggregators expect, most commonly ACORD 125, 126 and 140.',
    posture:
      'Records carry carrier, product and policy fields shaped for that mapping. Direct ACORD XML exchange is not wired in this build.',
  },
  {
    code: 'DOI',
    name: 'State record retention',
    needs: 'Most states require books and records be kept five to seven years, and produced on examination.',
    posture:
      'Retention defaults to seven years per workspace and can be raised to ten. Export is admin-controlled; scheduled deletion is not yet automated.',
  },
  {
    code: 'TCPA',
    name: 'Consent for calls and texts',
    needs: 'Prior express consent for automated outreach, honoured opt-outs, and a record of where the consent came from.',
    posture:
      'Lead origin and channel are recorded per contact. Per-number consent capture and automated opt-out enforcement are not built yet.',
  },
  {
    code: 'SOC 2',
    name: 'Security attestation (not insurance-specific)',
    needs: 'An independent audit of controls over security, availability and confidentiality, reported as Type I or Type II.',
    posture:
      'Controls and evidence are being assembled. No SOC 2 report is held, so this page does not claim certification.',
  },
  {
    code: 'HIPAA',
    name: 'Health information, where applicable',
    needs: 'A signed business associate agreement before protected health information is handled on someone else\'s behalf.',
    posture:
      'No BAA is in place. Keep health detail out of the encrypted store until one is signed, and treat life and health lines accordingly.',
  },
];

export default function StandardsRegister() {
  return (
    <section>
      <p className="rule-label mb-4">Insurance standards this maps to</p>
      <div className="border border-border bg-card">
        {STANDARDS.map((item) => (
          <div key={item.code} className="grid gap-2 border-b border-border px-5 py-4 last:border-b-0 lg:grid-cols-12 lg:gap-6">
            <div className="lg:col-span-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">{item.code}</p>
              <p className="mt-1 text-[12.5px]">{item.name}</p>
            </div>
            <p className="text-[11.5px] leading-relaxed text-muted-foreground lg:col-span-4">{item.needs}</p>
            <p className="text-[11.5px] leading-relaxed lg:col-span-5">{item.posture}</p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-[11.5px] leading-relaxed text-muted-foreground">
        Standards are listed so the gap is visible, not to imply an audit. A control exists here only where this build
        actually implements it.
      </p>
    </section>
  );
}