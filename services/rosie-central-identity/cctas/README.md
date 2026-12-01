# Native Core CCTAS switchboard

The first pilot routes synthetic internal `CoreWorkTicket` intake through
`https://core.rosieai.tech/v1/switchboard/`. The native service uses its existing
MFA operator checks. The pilot stores canonical tickets, the delivery queue,
worker results, independent review, and Guardian archive receipts in Postgres.

## Staging configuration

1. Create a dedicated `rosie_cctas_runtime` login for the native staging database
   through the approved provisioning path. Apply `schema.sql` as the database
   owner. The runtime role can operate the queue and append audit events.
2. Set the following private Render configuration on the branded native Core
   acceptance service. Use distinct credentials for each service.
   - `ROSIE_NATIVE_SWITCHBOARD_DATABASE_URL` points to the existing attested Neon
     host, database `rosie_core_native_staging`, with `sslmode=verify-full`.
   - `ROSIE_CCTAS_TRIAGE_AGENT_ID` identifies the assigned internal triage runner.
   - `ROSIE_CCTAS_INTAKE_KEY`, `ROSIE_CCTAS_WORKER_KEY`, and
     `ROSIE_CCTAS_GUARDIAN_KEY` authorize the designated intake client, runner,
     and Guardian respectively.
3. Enable `ROSIE_NATIVE_CCTAS_PILOT_ENABLED=true` after schema and service setup.
   The existing account and Tester IQ seat routes use their current native IAM
   grants. The internal intake client uses a separate credential.

## Pilot sequence

- Submit `POST /v1/switchboard/dial` as an MFA-authenticated Core administrator
  or as the designated service. Use the following synthetic request and
  `Idempotency-Key: GTS-101-r3-triage`.

  ```json
  {
    "source_ref": {"type": "ticket", "id": "GTS-101", "revision": 3},
    "target": {"capability": "support.triage"},
    "action": "handoff",
    "synthetic": true,
    "priority": "P2",
    "brief": "Review the synthetic Tester IQ acceptance receipt.",
    "acceptance": "Return a recommendation with the fixture reference.",
    "artifact_refs": ["ticket-evidence/GTS-101@3"]
  }
  ```

- The runner calls `worker/claim` with an empty JSON object and receives the
  ticket, its scope, and independent delivery and ticket fence tokens. Send
  `message_id`, `delivery_fence`, and `ticket_fence` to `worker/heartbeat` to
  renew both. Send those fields plus a stable UUID `event_id`, `revision`,
  `recommendation`, and the original `evidence_ref` to `worker/result`.
- A separate administrator checks `status` with `ticket_id` and sends
  `ticket_id`, `event_id`, `revision`, `decision` (`accept` or `escalate`),
  and `notes` to `review`.
- Guardian uses `guardian/readback` with `ticket_id`, archives the record, and
  sends `guardian/ack` with `ticket_id`, `event_id`, `revision`, and its
  stable archive `receipt_id`. The ticket closes after independent acceptance
  and archive acknowledgment. `guardian/reconcile` takes an empty JSON object
  and recovers expired claims. Exhausted attempts are visible in readback.

All requests above use POST and JSON. Browser operator requests require the
same Core origin. Service requests use `X-Rosie-Timestamp` (Unix seconds),
`X-Rosie-Nonce` (fresh UUID), and `X-Rosie-Signature` (`sha256=<hex>`).
`signCctasRequest` in `http.mjs` signs the exact origin, path, timestamp,
nonce, idempotency key, and request body. A retry signs a fresh nonce and
keeps the original intake key or result event ID.

Run `npm test` in this service. The switchboard acceptance test uses the
workflow's dedicated PostgreSQL fixture and verifies authenticated delivery,
lease recovery, duplicate suppression, independent review, Guardian closure,
and escalation after repeated expiry.
