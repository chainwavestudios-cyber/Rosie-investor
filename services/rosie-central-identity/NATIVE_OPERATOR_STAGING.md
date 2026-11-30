# Native Core operator sign-in

The existing Rosie Central Identity staging host serves the native operator routes under `/native`. Legacy redirects and customer OAuth routes retain their current behavior. The operator routes use a dedicated native Identity database and staging-only session cookies. There is no public signup.

## Staging deployment

- Use the existing `rosie-central-identity-staging` Render service and the isolated `rosie_cloud_identity` Neon database. Confirm the approved Neon branch, exact host and restricted runtime role. Configure `ROSIE_NATIVE_IDENTITY_DATABASE_URL` with certificate and hostname verification (`sslmode=verify-full`), the exact `ROSIE_NATIVE_IDENTITY_NEON_HOST`, and a new `ROSIE_NATIVE_IDENTITY_SECRET` of at least 48 characters through protected custody. Use separate scoped migration and runtime credentials. Runtime access requires read/write to the Better Auth tables and the MFA session table, and read-only access to `native_core_operator_grants`. The application does not run these migrations on request or start-up.
- With the staging migration identity, run `node native-operator-migrate.mjs` in the service directory. With the separately scoped enrollment identity, run `node native-operator-enroll.mjs` and submit a JSON record through protected stdin with `email`, `name`, `password`, `role` (`administrator` or `tester`), `expiresAt` (ISO 8601), and `mailboxVerified: true` after the identity custodian verifies the mailbox. The command outputs the new immutable subject only. Deliver the operator's credentials through approved custody. Do not put them on command lines or in messages, tickets, or source.
- Set `ROSIE_NATIVE_CORE_IDENTITY_ENABLED=true` on the exact staging Render service after the migration and enrollment. `/native/health` shows whether the operator route is enabled. Roll back by disabling this flag and restoring the preceding staging deployment if necessary.

## Native console integration

`/native/login` accepts a staging operator's password and authenticator code. `GET /native/session` verifies the current same-origin cookie, session-specific TOTP receipt, and the active, unexpired operator grant. Downstream same-origin native handlers call `getOperator(request)` server-side to obtain the scope. The response supplies the stable `subject`, `organization`, `environment`, `grant`, and `active` fields required by the native RCIS console in Core platform PR #81. Do not forward the session cookie cross-origin or interpret a browser-supplied grant as authority.

Verify that the approved operator can sign in and that the password-only session, unrelated origins, and revoked or expired grants cannot authorize console operations. Record the exact hosted identity and console revisions before testing the single authorized `@A02` nudge. The source workflow runs an isolated PostgreSQL test and does not operate a hosted account.
