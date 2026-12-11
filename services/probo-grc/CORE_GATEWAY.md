# Rosie Core → Probo signed evidence gateway: staging only

The isolated branch adds a **transport-neutral** HMAC authorization gateway, plus a Postgres adapter and SQL schema. It is **NOT** automatically loaded into the pinned upstream Probo container; no live connector exists until the HTTPS receiver and Core sender are deployed, machine credentials are provisioned, and Probo's supported authenticated API is verified.

## Existing pieces
- `rosie-evidence-v1.mjs`: strictly allowlisted sanitized evidence contract for Core and BOB.
- `evidence-admission.mjs`: authorized tenant matching, freshness, and caller scope.
- `core-evidence-gateway.mjs`: HMAC-SHA256 payload and envelope verification, replay/freshness checks; fail closed without durable adapter.
- `postgres-evidence-adapter.mjs`: transactional nonce and evidence uniqueness in a **separate bridge schema**, no Core financial tables or Probo-managed tables.
- `sql/001_evidence_gateway.sql`: proposed schema, **not executed** on Neon.

## Live integration still required
1. Follow the existing-organization hold and enrollment sequence in ADMIN_ONBOARDING.md. The designated tenant already exists; never create a second organization or expose signup publicly.
2. Provision an isolated least-privilege Postgres role and approved new staging bridge database/schema; apply reviewed SQL migration.
3. Build/host a TLS-only authenticated bridge endpoint, with strict request method, size, rate and source limits. Load secret keys only via a secret manager and reject startup if missing. Never log payloads or secrets.
4. Provision real Core outbound sender and service-to-service identity; verify Probo's real GRC API auth and controlled evidence import. No direct writes into Probo-managed tables.
5. The candidate signs and verifies a **bridge persistence ACK**; it does not prove Probo application ingestion. A durable Core outbox, retry/dead-letter, supported application ingestion/readback, and separate signed ingestion receipt remain required.
6. Run two-tenant negative probes, invalid-signature/replay test, live Probo create/read evidence, object storage roundtrip, backup restore and telemetry acceptance. Independent release only.

No customer evidence, production mutation, certification claim or status promotion before all live checks pass.

## Application ingestion contract — unresolved mapping and replay gate (2026-12-09)

Public vendor references: https://www.probo.com/docs/developers/api-overview and https://www.probo.com/docs/developers/api/mcp/tools/catalog/internal-controls-tasks-and-evidence. These describe current public interfaces and internal-control evidence listing; they do not establish the exact deployed schema or an idempotent evidence-create operation in v0.340.0. Do not invent a mutation or assume that an MCP list/delete tool supports creation.

The bridge accepts Core/BOB source control codes (CORE-SEC-xxx, BOB-SEC-xxx), while the existing Probo program uses RC-01 through RC-13. A reviewed versioned mapping from source app/control and authorized organization to the **actual Probo application resource identifiers** is required. A raw database identifier must not be assumed to equal an API ID. Deny unmapped, ambiguous, wrong-organization or stale mappings; never create new controls automatically. Use the authorized API to read back the existing control/task scope.

For one explicitly authorized synthetic pilot, require durable event identity, source digest and mapped control/task identity, a supported application operation and an independent application readback of the same content/linkage. If the write response is lost, reconcile using a vendor-supported idempotency key or uniquely verified readback before retry; if uniqueness cannot be established, hold for operator reconciliation rather than blindly repeat a non-idempotent write. Sign the distinct ingestion receipt only after readback, never on the bridge ACK alone. Do not change control/task states or existing evidence as a side effect. The actual operation, deployed schema, scoped consent and receipt signer remain unverified.

### Source catalog admission (draft candidate)

The source validator rejects syntactically valid but unknown control codes and known evidence kinds that do not match the declared source catalog entry. This protects the bridge from accepting misclassified source metadata; it does not authorize a mapping to any RC control. The bridge package must include the same versioned catalog JSON. Changes to the source catalog or evidence-kind semantics require review and exact-candidate tests before release.

### Bridge storage key compatibility (draft)
Colon is permitted inside signed identifiers. Delimiter-joined tuples can alias distinct source/nonce or organization/app/event tuples. Colon-free tuples retain their existing keys; colon-bearing tuples use distinct domain-prefixed SHA-256 keys over ordered JSON arrays. This changes storage identity, not the signed evidence payload or receipt format. Before any rollout, independently prove the target bridge tables are empty or perform an approved, tested migration/reconciliation of legacy colon-bearing keys; never install over unknown populated stores. No live migration is authorized here.

### Sender-side data minimization (draft)
The Core single-attempt sender validates the same sanitized source contract and catalog before signing or sending. Unknown fields and mismatched evidence kinds fail locally, not after transmission. Receiver-side validation remains mandatory; this is not a replacement for producer-side data classification, trusted endpoint configuration or independent acceptance.

### Durable source organization binding (draft)

The signed source configuration's organization is persisted alongside the sender node and target organization. Duplicate recovery rejects a source node rebound to another organization, even if the sanitized event and target are identical. The dedupe key remains unchanged to fail closed on a cross-organization collision rather than silently duplicate an event. The new column is mandatory on a fresh bridge schema. Do not apply to a legacy inbox without independently reviewed provenance reconciliation; the SQL refuses a missing/nonmandatory column and the runtime checks the column before listening. No automatic backfill or modification of existing receipts is authorized.

### Exact delivery-attempt ACK binding (draft)

The candidate uses `rosie.grc.ack.v2`: `request_digest` is SHA-256 over the UTF-8 JSON array [domain, source, timestamp, nonce, payload digest, request HMAC] with domain `rosie.grc.ack-request.v2`. It is no longer the payload digest alone. A valid prior ACK for the same evidence payload cannot acknowledge a fresh nonce. Durable duplicate recovery still returns the same receipt ID, but signs a fresh ACK bound to the newly authenticated attempt. Sender and receiver must be commissioned together; v1 ACKs fail closed, no fallback. Use a distinct protected ACK key for each approved bridge/source/tenant binding and rotate it on mapping changes. This is still bridge persistence only, not Probo application ingestion.
