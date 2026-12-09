# InsureIQ native

The recovered InsureIQ interface runs as a React/Vite frontend with a Node server, a tenant-scoped Postgres store, and Rosie Core workspace sign-in. The product has no retired-platform SDK or runtime dependency.

## Run and verify

Use Node 22.14 or newer.

```sh
npm ci
npm run build
npm test
npm start
```

For UI development, `npm run dev` serves Vite on localhost and proxies `/api/insureiq` and `/auth/core` to the native server on port 3000. Configure the native server's public origin to match the development origin; no browser-provided token or workspace claim grants access.

## Server configuration

Configure values in the deployment secret/environment settings. Do not commit credentials or database URLs.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Restricted `insureiq_native_runtime` Postgres connection; database must be `insureiq_native_staging` or `insureiq_native_production`, with `sslmode=verify-full`. |
| `CORE_APP_SECRET` | Server-only credential for the registered InsureIQ Core app. |
| `PUBLIC_ORIGIN` | Exact registered HTTPS origin of this deployment. |
| `CORE_ORIGIN` | Native Core origin; defaults to `https://core.rosieai.tech`. |
| `INSUREIQ_ENVIRONMENT` | `staging` or `production`, matching the database and Core enrollment. |
| `INSUREIQ_DB_HOST` | Expected database endpoint hostname. |
| `INSUREIQ_NEON_PROJECT` | Expected Neon project for target verification. |
| `INSUREIQ_NEON_BRANCH` | Expected isolated Neon branch for target verification. |
| `INSUREIQ_NEON_ENDPOINT` | Expected endpoint for target verification. |
| `PORT` | Listening port; defaults to 3000 and is supplied by Render. |

Start-up verifies the database target and restricted runtime role. The server serves only the built `dist` tree. `GET /health` reports bounded database readiness, release and environment metadata without customer rows or credentials.

Keep the initial service at one instance. Pending PKCE sign-in state expires after ten minutes and is held in process memory with bounded capacity and a per-address allocation limit. A deployment during sign-in requires starting sign-in again. Shared one-time state is required before scaling to multiple instances.

The staging database integration harness uses the actual adapter and restricted connection:

```sh
INSURE_DB_INTEGRATION=1 node server/data/store.integration.test.mjs
```

It fails if enabled and the database is unavailable. It checks forced RLS, cross-tenant access, protected fields, batch rollback, a five-way concurrent client conversion, and encrypted session storage. Clearly synthetic records are labeled with a run UUID. These checks do not create Core identities or establish hosted-user acceptance.

## Identity and service boundaries

`/auth/core/start` and `/auth/core/callback` implement the existing `rosie.core.workspace.v1` exchange. The server owns Core credentials, PKCE state and the session. The frontend receives a user/workspace view, CSRF token and an unrelated random support marker. Every protected server request rechecks current Core authority.

Provider connection metadata reports unavailable services explicitly. A saved preference, a recovered credential name, a visible product screen or the existing media relay does not activate telephony, email, AI, screening, billing or encrypted synchronization. Execution requires its native adapter and verified organization grant.

Ordinary CRM records do not require a browser data key. Legacy encrypted-vault data stays outside native CRM until its original key custody and migration are verified. Historical records have not been imported by source recovery.

## Recovery and implementation reference

- `recovery/insureiq-original-a770a49.zip`: verified 433-file original source snapshot.
- `recovery/source-recovery-manifest.json`: source commit and per-file SHA-256 hashes.
- `recovery/README.md`: provenance, exclusions and verification.
- `NATIVE-INTEGRATION-CONTRACT.md`: exact UI/server payloads and capability boundaries.

The retired backend and legacy tests are preserved only in the recovery archive. Do not execute or deploy those adapters. No customer rows or environment credentials are included.

The shared Captain Patch launcher is installed in the root HTML. Core origin/route enrollment and a hosted ticket acceptance run remain separate from bundling the launcher.

## Validation limits

The Vite production build and focused native transport/capability tests pass. The recovered full JavaScript typecheck still reports pre-existing React/Radix prop inference debt; it remains available through `npm run typecheck` and has not been disabled. A native build or successful unit tests alone do not establish hosted login, persistence, cross-tenant denial or provider commissioning.
