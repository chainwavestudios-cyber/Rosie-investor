BEGIN;
DO $guard$ BEGIN
  IF current_database() <> 'rosie_cloud_identity' OR current_user <> 'rosie_native_owner'
    OR to_regnamespace('rosie_clean_acceptance_iam') IS NULL
    OR (SELECT datdba FROM pg_database WHERE datname = current_database()) <> current_user::regrole
  THEN RAISE EXCEPTION 'fresh_acceptance_iam_required'; END IF;
END $guard$;
CREATE TABLE IF NOT EXISTS rosie_customer_signup.gmail_connection (
  singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  refresh_token_encrypted text NOT NULL CHECK (length(refresh_token_encrypted) BETWEEN 40 AND 8192)
);
REVOKE ALL ON rosie_customer_signup.gmail_connection FROM PUBLIC, rosie_iam_runtime;
GRANT SELECT, INSERT, UPDATE ON rosie_customer_signup.gmail_connection TO rosie_iam_runtime;
COMMIT;
