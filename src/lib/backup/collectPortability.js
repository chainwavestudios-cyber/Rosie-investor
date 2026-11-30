/**
 * collectPortability.js — what it would take to run this app without the platform.
 *
 * Maps each Base44 capability to a replacement, lists the files that touch the
 * platform, gives a phase-by-phase migration, and states plainly what cannot
 * be exported at all.
 */

const CAPABILITIES = [
  {
    capability: 'Entity database (schemas + records)',
    base44: 'base44/entities/*.jsonc, read and written through the entity API',
    replacement: 'PostgreSQL (one table per entity, JSONB for open fields) or MongoDB (one collection per entity)',
    files: 'base44/entities/, every src/ file that calls base44.entities',
  },
  {
    capability: 'Backend functions',
    base44: 'base44/functions/<name>/entry.ts, a fetch handler on the platform runtime',
    replacement: 'Any Node serverless host (Cloudflare Workers, Fly, Render, Vercel). Each entry.ts already exports a Request → Response handler.',
    files: 'base44/functions/, base44/shared/',
  },
  {
    capability: 'Authentication and sessions',
    base44: 'Platform login, app users, roles, invites',
    replacement: 'Auth0, Clerk or Supabase Auth; keep the role column and the app-issued session tokens already used by the coach portal',
    files: 'src/lib/AuthContext.jsx, src/lib/PortalAuthContext.jsx, src/lib/DebtCoachAuthContext.jsx, base44/functions/debtCoachAuth',
  },
  {
    capability: 'File storage',
    base44: 'UploadPrivateFile / CreateFileSignedUrl / UploadPublicFile',
    replacement: 'S3 (or R2) with presigned URLs; private bucket plus short-lived GET links',
    files: 'every call site of the storage integrations',
  },
  {
    capability: 'Email sending',
    base44: 'SendEmail integration and the connected Gmail account',
    replacement: 'Direct Gmail API OAuth app, or Postmark / Resend with a verified domain',
    files: 'base44/shared/gmailSend.ts, base44/shared/debtEmailSender.ts, base44/functions/send*',
  },
  {
    capability: 'Workflows and schedules',
    base44: 'base44/workflows/*.jsonc, run by the platform',
    replacement: 'Cron (or a queue) calling the same backend functions on the same intervals',
    files: 'base44/workflows/',
  },
  {
    capability: 'Connectors (Gmail, Google Calendar, Google Sheets)',
    base44: 'Platform OAuth connectors with stored tokens',
    replacement: 'Your own OAuth apps; tokens live in your own database, refreshed by your own job',
    files: 'base44/connectors/, base44/functions/connectorKeepalive, base44/functions/googleCalendarSync',
  },
  {
    capability: 'Model and media integrations',
    base44: 'InvokeLLM, GenerateImage, GenerateSpeech, GenerateVideo, transcription',
    replacement: 'Direct provider APIs (OpenAI, Anthropic, ElevenLabs, Deepgram, Vapi) with your own keys',
    files: 'base44/shared/llmHelper.ts, base44/shared/elevenLabsTts.ts, base44/functions/deepgramToken',
  },
  {
    capability: 'Realtime subscriptions',
    base44: 'base44.entities.X.subscribe()',
    replacement: 'WebSocket or Server-Sent Events fed by database change streams',
    files: 'src/ components that call subscribe()',
  },
  {
    capability: 'Agents, MCP server, actors',
    base44: 'Platform agent runtime, MCP config, realtime actor rooms',
    replacement: 'Your own agent loop with tool calls, an MCP server you host, and a WebSocket room service',
    files: 'base44/agents/, base44/mcp/, base44/actors/',
  },
  {
    capability: 'Hosting and builds',
    base44: 'Platform build and hosting of the Vite bundle',
    replacement: 'Any static host (Netlify, Cloudflare Pages, S3 + CloudFront) running `npm run build`',
    files: 'vite.config.js, index.html, package.json',
  },
];

const PLATFORM_TOUCHPOINTS = [
  { label: 'SDK import', pattern: /from\s+['"]@base44\/sdk/ },
  { label: 'entities', pattern: /base44\.entities\./ },
  { label: 'backend function call', pattern: /base44\.functions\.(invoke|create)/ },
  { label: 'auth', pattern: /base44\.auth\./ },
  { label: 'service role', pattern: /asServiceRole/ },
  { label: 'storage integration', pattern: /UploadPrivateFile|UploadPublicFile|CreateFileSignedUrl/ },
  { label: 'platform env', pattern: /Deno\.env\.get/ },
];

const CANNOT_EXPORT = [
  'Secret values. They are injected into the platform runtime and are never readable by app code.',
  'OAuth tokens for connected accounts (Gmail, Google Calendar, Google Sheets). Each provider must be reconnected in the replacement.',
  'Platform session records and the platform user table beyond what the User entity exposes.',
  'Workflow run history, execution logs, analytics and session recordings held by the platform.',
  'Live call recordings and audio stored in platform file storage (only the references are exported).',
  'The platform agent runtime, MCP server process and actor rooms — their configuration is exported, their running state is not.',
];

export function collectPortability({ files = {} } = {}) {
  const touchpoints = [];
  for (const [path, text] of Object.entries(files)) {
    if (typeof text !== 'string') continue;
    const hits = PLATFORM_TOUCHPOINTS.filter((entry) => entry.pattern.test(text)).map((entry) => entry.label);
    if (hits.length) touchpoints.push({ file: path, touches: hits });
  }
  touchpoints.sort((a, b) => a.file.localeCompare(b.file));

  const json = {
    generated_at: new Date().toISOString(),
    capabilities: CAPABILITIES,
    platform_touchpoints: touchpoints,
    platform_touchpoint_count: touchpoints.length,
    cannot_be_exported: CANNOT_EXPORT,
    phases: [
      { phase: 1, name: 'Stand up the database', detail: 'Create the tables in database/schema, import records in the order given by docs/restore/restore.json, then verify row counts against database/_counts.json.' },
      { phase: 2, name: 'Port the backend', detail: 'Each base44/functions/<name>/entry.ts is already a fetch handler. Wrap it in your host, replace createClientFromRequest with your own data layer, and move the shared modules with it.' },
      { phase: 3, name: 'Replace auth', detail: 'Move app users into your identity provider, keep the role column, and re-issue the portal session tokens the coach and fronter workspaces already use.' },
      { phase: 4, name: 'Move files and email', detail: 'Point storage at S3 with signed URLs, and sending at your own Gmail OAuth app or an ESP with a verified domain.' },
      { phase: 5, name: 'Re-create schedules and connectors', detail: 'Recreate each workflow as a cron entry calling the same function, and register your own OAuth apps for the connectors you keep.' },
      { phase: 6, name: 'Cut over', detail: 'Deploy the bundle to a static host, run both systems side by side, then point DNS at the new host once records and email verify.' },
    ],
  };

  const lines = [
    '# Exit plan — running this app without the platform',
    '',
    `Generated ${json.generated_at}`,
    '',
    '## Capability → replacement',
    '',
    '| Capability | Today | Replacement | Files |',
    '| --- | --- | --- | --- |',
    ...CAPABILITIES.map((entry) => `| ${entry.capability} | ${entry.base44} | ${entry.replacement} | ${entry.files} |`),
    '',
    '## Files that touch the platform',
    '',
    `${touchpoints.length} files reference a platform API. These are the files to rewrite first.`,
    '',
    ...touchpoints.slice(0, 400).map((entry) => `- \`${entry.file}\` — ${entry.touches.join(', ')}`),
    '',
    '## Migration, phase by phase',
    '',
    ...json.phases.map((phase) => `### Phase ${phase.phase} — ${phase.name}\n\n${phase.detail}\n`),
    '## What cannot be exported',
    '',
    ...CANNOT_EXPORT.map((item) => `- ${item}`),
    '',
  ];

  return { json, markdown: lines.join('\n') };
}