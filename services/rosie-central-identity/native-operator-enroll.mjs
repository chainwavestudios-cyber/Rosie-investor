import { createNativeIdentity } from './native-operator-auth.mjs';

// Intended for the staging identity custodian, with input supplied via protected stdin.
const { pool, auth } = createNativeIdentity();
try {
  const chunks = [];
  let bytes = 0;
  for await (const chunk of process.stdin) {
    bytes += chunk.length;
    if (bytes > 4096) throw new Error('enrollment_input_limit');
    chunks.push(chunk);
  }
  const { email, name, password, role, expiresAt, mailboxVerified } = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  const expires = Date.parse(expiresAt ?? '');
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email !== email.toLowerCase() ||
      typeof name !== 'string' || !name.trim() || typeof password !== 'string' || password.length < 14 ||
      !['administrator', 'tester'].includes(role) || mailboxVerified !== true ||
      !Number.isFinite(expires) || expires <= Date.now()) throw new Error('enrollment_input_invalid');
  const { user } = await auth.api.createUser({ body: { email, name, password, role: 'user',
    data: { emailVerified: true } } });
  if (!user?.id || user.emailVerified !== true) throw new Error('verified_native_user_creation_failed');
  await pool.query(`INSERT INTO native_core_operator_grants (subject, organization, role, expires_at)
    VALUES ($1, 'rosie-core-internal', $2, $3)`, [user.id, role, new Date(expires)]);
  console.log('native_operator_enrolled', user.id);
} catch {
  console.error('native_operator_enrollment_failed');
  process.exitCode = 1;
} finally {
  await pool.end();
}
