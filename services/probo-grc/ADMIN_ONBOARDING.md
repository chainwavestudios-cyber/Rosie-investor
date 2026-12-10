# Probo Staging — Secure Primary Administrator Onboarding

Primary designated operator: `chainwavestudios@gmail.com`, per the [November 18 owner instruction on P0 #13](https://github.com/chainwavestudios-cyber/Rosie-investor/issues/13#issuecomment-6990727575) replacing the earlier administrator designation. The `compliance@rosieai.tech` address is a separate proposed sender mailbox, not an administrator enrollment authorization. Verify actual mailbox control, Core identity, MFA and entitlement; this designation grants no access by itself. If a newer explicit owner instruction exists, reconcile it before enrollment.

## Current target and mandatory hold (2026-12-09)

This supersedes the historical empty-database/first-organization instructions of November 12 and the historical private bootstrap manifest instructions. The existing organization and tenant are both `rosie-ai-grc-staging-20261123` in Neon project `frosty-wave-45975958`, database `probo`. At 17:17:35 UTC on December 9, a tenant-scoped read returned one organization, 13 internal controls, 129 evidence records, 129 audit observations, 22 tasks, and zero memberships, membership profiles, invitations or OAuth clients. These counts are a dated checkpoint, not permanent expected constants.

**Do not create another organization, enroll a different principal, use raw identity SQL, expose private signup, or weaken Core-only access.** The existing organization has no member who can use the usual invitation path. Do not assume that creating a standalone identity gives access to it.

## Authorized enrollment sequence (blocked until supported procedure verified)

1. Platform owner: identify the running image digest and its upstream source/build provenance for `artifact.probo.inc/probo/probo:v0.340.0`; the tag alone is not immutable source proof. Confirm the supported first-owner recovery/enrollment mechanism for an already-existing organization with no members. If unavailable, escalate to upstream support and hold; do not substitute an empty organization or database edit.
2. IAM owner: verify the designated operator through Core, MFA, intended native SSO subject/issuer and organization entitlement. Confirm a supported mapping from that identity to the existing Probo membership. Any temporary private enrollment mechanism requires explicit approval, independently reviewed scope, bounded lifetime, and a rollback plan. Keep public signup disabled and private bootstrap restricted.
3. Mail owner: separately confirm the authorized outgoing SMTP sender mailbox (previously proposed as `compliance@rosieai.tech`) and its provider; verify delivery to the designated operator. Do not equate the sender address with the administrator identity. Install any required Probo-specific SMTP secret through the approved protected path, never in this document or chat. Preserve existing secret versions. Separately authorize any restart/deployment; prove actual authenticated delivery and receipt before declaring SMTP verified. Prior Core sender probes do not prove Probo SMTP.
4. Authorized operator: execute only the verified existing-organization procedure. Read back the actual membership/role, Core subject binding, MFA, expected organization and access to existing records through the application; check the data counts and existing grants against the pre-change snapshot. Independently test denial of unauthorized identities, other organizations, direct public registration, logout and revocation. Remove temporary enrollment access.
5. Only after authorized membership and Core-only access are proven, use the deployed OAuth discovery and scoped consent flow. Store token material privately, test a read-only organization/control lookup, then separately authorize only the evidence-write permission required for the pilot. Never request broader rights solely to make a test pass.

## Public upstream references (not pinned release proof)

- Configuration: https://www.probo.com/docs/deployment/configuration/overview — describes probod-bootstrap as a configuration generator; do not infer an account-recovery command from that name.
- Organization setup: https://www.probo.com/docs/product/getting-started/first-organization-and-framework — generic new-program guidance, not a recovery procedure for this existing tenant.
- OAuth discovery: https://www.probo.com/docs/developers/api/mcp/authentication — use the actual deployed discovery metadata and supported scope names, not guessed values.
- API: https://www.probo.com/docs/developers/api-overview — read before any write, confirm organization scope and pinned schema.

## Release protection

No application data or identity modifications, new paid resources, unapproved deployment or certification claim are authorized by this runbook. Before cutover, independently verify application ingestion and readback, immutable external audit custody, private object roundtrip and current-snapshot restoration, with an exact-release rollback target. Keep P0 #13 open until verified scoped authority and independent acceptance exist.
