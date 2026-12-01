import { getMigrations } from 'better-auth/db/migration';
import { pathToFileURL } from 'node:url';
import { createNativeIdentity } from './native-operator-auth.mjs';

export const nativeOperatorTables=[`CREATE TABLE IF NOT EXISTS native_core_operator_grants (
    subject text PRIMARY KEY REFERENCES "user" (id),
    organization text NOT NULL CHECK (organization = 'rosie-core-internal'),
    role text NOT NULL CHECK (role IN ('administrator', 'tester')),
    created_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL,
    revoked_at timestamptz,
    CHECK (expires_at > created_at)
  )`,`CREATE TABLE IF NOT EXISTS native_core_mfa_sessions (
    session_id text PRIMARY KEY REFERENCES "session" (id) ON DELETE CASCADE,
    subject text NOT NULL REFERENCES native_core_operator_grants (subject),
    verified_at timestamptz NOT NULL DEFAULT now()
  )`];

export async function migrateNativeOperator({ pool, auth }) {
  const { runMigrations } = await getMigrations(auth.options);
  await runMigrations();
  for(const sql of nativeOperatorTables)await pool.query(sql);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const identity = createNativeIdentity();
  try {
    await migrateNativeOperator(identity);
    console.log('native_operator_schema_ready');
  } catch {
    console.error('native_operator_migration_failed');
    process.exitCode = 1;
  } finally {
    await identity.pool.end();
  }
}
