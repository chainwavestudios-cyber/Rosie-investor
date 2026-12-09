# Optional native InsureIQ host beside the existing relay

This is a reviewed local candidate, not a deployment or activation receipt. It adds the native product to the existing relay service without another Render service slot. The two workloads still share one service's CPU, memory, public port, deployment lifecycle and availability. A separate service remains the cleaner option when independent scaling or failure isolation is needed.

## Pinned source

- Existing relay repository: `chainwavestudios-cyber/Rosie-investor`.
- Branch: `insureiq-call-media-relay`.
- Original relay commit: `c8e34bf7342591b4a747bfc30dd00707b0af18ad`.
- Original server blob: `b0e4b405ae59ba7e8880764c40a37a328a79ce08`.
- Proposed native sibling directory: `services/insureiq-native`.
- Native source snapshot: `58321d150424f9301e202840439fa9a7e27b3c9d` on the product's `native/insureiq-app-20261209` branch.

The product source, lockfile, static assets and verified recovery archive must be committed as that sibling directory. There is no private cross-repository runtime download and no repository token passed to the service.

## Existing behavior retained

`GET /health` retains the relay's exact status, body and configuration semantics. WebSocket upgrades still use the unchanged `/media` listener, readiness check, Twilio header check, concurrent-stream cap, signed start authorization, account/call/stream validation, Deepgram bridge, transcript persistence and completion behavior. No request reaches the native app through a WebSocket upgrade.

The original relay still depends on its existing legacy call authorization/transcript backend. This additive host does not port, replace, enable or claim native readiness for that provider path. The new native product only calls its native API and returns unavailable for unsupported provider operations.

When `INSUREIQ_NATIVE_ENABLED` is absent or is not exactly `true`, unknown HTTP paths retain their original 404 response. No native child starts, no native dependencies are installed by postinstall, no native DB is contacted and no native tests run.

When enabled, unknown HTTP paths are forwarded only to a child on `127.0.0.1:3101`. The child runs the existing native entry point and retains its Host, Origin, Core session, CSRF, schema, tenancy and request-size checks. Host, Origin, X-Forwarded-For, cookies and CSRF headers are preserved; all Set-Cookie response headers survive separately. Hop-by-hop headers are removed. Requests and queries are not logged by the bridge.

`GET /insureiq-health` forwards to the child's native `/health`. `INSUREIQ_NATIVE_HEALTH_PATH` may select another simple non-reserved path. `/health` and `/media`, including query variants, are never forwarded to the product. `INSUREIQ_NATIVE_PORT` may select a different private port and must differ from Render's public `PORT`. `INSUREIQ_BIND_HOST=127.0.0.1` is always set in the child.

## Build and activation

Existing Render commands remain:

```sh
cd services/insureiq-call-media-relay && npm install --omit=dev
```

```sh
node server.mjs
```

The package adds a conditional `postinstall` hook only. Relay dependency `ws` and its original range are unchanged; the original branch has no committed relay package lock. The native sibling uses its own exact lockfile with `npm ci --include=dev --ignore-scripts`.

Initial additive deployment should keep `INSUREIQ_NATIVE_ENABLED=false` and preserve every relay environment variable. The enabling deployment additionally requires Node >=22.14.0, `INSUREIQ_ENVIRONMENT=staging`, the already-reviewed restricted native database target variables, `CORE_APP_SECRET`, and `PUBLIC_ORIGIN=https://insureiq-call-media-relay.onrender.com` (or the explicitly enrolled custom origin). Core's registered start/callback origins must match that exact public origin.

The conditional postinstall builds the actual UI, runs focused native tests, and runs `server/data/store.integration.test.mjs` with `INSURE_DB_INTEGRATION=1`. This harness deliberately permits only the isolated native staging database and its pinned Neon branch. It creates synthetic test-scoped records and audit evidence, and reads no customer rows. Missing configuration, target mismatch, test failure or build failure stops the enabling build. This candidate is an acceptance host; it must not silently repoint the harness at a production database.

Build success does not establish hosted readiness. Verify both `/health` and `/insureiq-health` separately, complete actual Core sign-in and workspace isolation, and exercise the CRM workflows before describing the product as accepted. Preserve the relay's original WSS URL and secret values. The host change does not authorize messages, calls, charges, provider account enrollment or customer data migration.

## Failure and rollback

Native startup, database or request failures return bounded app errors while the original relay process continues. Native requests time out after 30 seconds. Child startup/crash retries are bounded to three retries with delays of 2, 4 and 8 seconds; after that a service restart is required. Relay/Deepgram/Twilio/documentation secrets are excluded from the native child's environment.

Process separation does not create separate memory or CPU limits: a resource-exhaustion event can still affect both workloads. A service deploy/restart can interrupt live streams; check relay active-stream state and use the existing operational deployment procedure before rollout. The existing free plan's service availability and capacity limits still apply. No subscription, instance size or service count changes are made by this patch.

To restore relay-only behavior, set `INSUREIQ_NATIVE_ENABLED=false` and redeploy the known candidate or roll back to the pinned original commit. This leaves the separate native database and source snapshot intact.

## Local verification

The original keepalive and negative tests pass. Additional tests verify feature-off 404/no child, exact header/cookie forwarding, bounded native failure, no relay-secret inheritance, private binding, bounded retries, original health while native startup fails, and rejected unauthorized/wrong-path upgrades. SHA-256 assertions protect the exact original health block and entire original WebSocket/stream-processing implementation.

These tests use synthetic values and loopback HTTP only. They do not place calls, contact Deepgram, invoke the legacy bridge, prove valid Twilio acceptance, or claim hosted/Core/database acceptance for this combined deployment.
