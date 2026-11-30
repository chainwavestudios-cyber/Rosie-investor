// Preserve the Core ticket and evidence wire identifiers in the native worker.
export const validId = value => typeof value === 'string' && /^[A-Za-z0-9_-]{8,120}$/.test(value);
export const validTicket = value => typeof value === 'string' && /^rwt-[a-f0-9]{32}$/.test(value);
export const validEvidenceRef = value => typeof value === 'string' &&
  /^(github|render|test|neon|artifact):[A-Za-z0-9_./:#-]{10,220}$/.test(value);
