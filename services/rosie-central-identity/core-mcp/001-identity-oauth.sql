BEGIN;
DO $scope$ BEGIN
  IF current_database()<>'rosie_cloud_identity' OR current_user<>'rosie_native_owner'
    OR (SELECT datdba FROM pg_database WHERE datname=current_database())<>current_user::regrole
    OR to_regnamespace('rosie_clean_acceptance_iam') IS NULL
    OR to_regclass('public.native_core_customer_staging_access') IS NULL
    OR NOT EXISTS(SELECT FROM pg_roles WHERE rolname='rosie_iam_runtime' AND rolcanlogin
      AND NOT (rolinherit OR rolsuper OR rolbypassrls OR rolcreatedb OR rolcreaterole OR rolreplication))
  THEN RAISE EXCEPTION 'native_core_mcp_owner_required'; END IF;
END $scope$;
CREATE SCHEMA IF NOT EXISTS rosie_core_mcp AUTHORIZATION rosie_native_owner;
REVOKE ALL ON SCHEMA rosie_core_mcp FROM PUBLIC;
GRANT USAGE ON SCHEMA rosie_core_mcp TO rosie_iam_runtime;

CREATE TABLE IF NOT EXISTS rosie_core_mcp.authorization_code (
  code_hash text PRIMARY KEY CHECK (code_hash ~ '^[a-f0-9]{64}$'),
  consent_hash text UNIQUE NOT NULL CHECK (consent_hash ~ '^[a-f0-9]{64}$'),
  subject text NOT NULL REFERENCES public."user"(id) ON DELETE CASCADE,
  seat_id text NOT NULL,
  challenge text NOT NULL CHECK(challenge ~ '^[A-Za-z0-9_-]{43}$'),
  scope text NOT NULL CHECK(scope IN ('core.read','core.read offline_access')),
  consumed boolean NOT NULL DEFAULT false,
  expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS mcp_code_expiry ON rosie_core_mcp.authorization_code(expires_at);

CREATE TABLE IF NOT EXISTS rosie_core_mcp.grant_token (
  grant_id text PRIMARY KEY CHECK (grant_id ~ '^[a-f0-9]{64}$'),
  subject text NOT NULL REFERENCES public."user"(id) ON DELETE CASCADE,
  seat_id text NOT NULL,
  scope text NOT NULL CHECK(scope IN ('core.read','core.read offline_access')),
  access_hash text UNIQUE NOT NULL CHECK(access_hash ~ '^[a-f0-9]{64}$'),
  refresh_hash text UNIQUE CHECK(refresh_hash IS NULL OR refresh_hash ~ '^[a-f0-9]{64}$'),
  access_expires timestamptz NOT NULL,
  grant_expires timestamptz NOT NULL,
  CHECK(access_expires<=grant_expires), CHECK((refresh_hash IS NOT NULL)=(scope='core.read offline_access'))
);
CREATE INDEX IF NOT EXISTS mcp_grant_expiry ON rosie_core_mcp.grant_token(grant_expires);
CREATE INDEX IF NOT EXISTS mcp_grant_owner ON rosie_core_mcp.grant_token(subject);
CREATE TABLE IF NOT EXISTS rosie_core_mcp.client_assertion (
  assertion_hash text PRIMARY KEY CHECK(assertion_hash ~ '^[a-f0-9]{64}$'),
  expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS mcp_assertion_expiry ON rosie_core_mcp.client_assertion(expires_at);
REVOKE ALL ON rosie_core_mcp.authorization_code,rosie_core_mcp.grant_token,rosie_core_mcp.client_assertion FROM PUBLIC;
GRANT SELECT,INSERT,DELETE ON rosie_core_mcp.authorization_code TO rosie_iam_runtime;
GRANT UPDATE(consumed) ON rosie_core_mcp.authorization_code TO rosie_iam_runtime;
GRANT SELECT,INSERT,UPDATE,DELETE ON rosie_core_mcp.grant_token TO rosie_iam_runtime;
GRANT SELECT,INSERT,DELETE ON rosie_core_mcp.client_assertion TO rosie_iam_runtime;
COMMIT;
