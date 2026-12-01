// Apply as the fresh acceptance IAM database owner in a single transaction.
// The runtime can execute these routines, but cannot write identity tables.
const schema = 'rosie_customer_signup';
export const customerEnrollmentStatements = [
  `DO $guard$ BEGIN
    IF current_database()<>'rosie_cloud_identity' OR current_user<>'rosie_native_owner'
      OR to_regnamespace('rosie_clean_acceptance_iam') IS NULL
      OR (SELECT datdba FROM pg_database WHERE datname=current_database())<>current_user::regrole
    THEN RAISE EXCEPTION 'fresh_acceptance_iam_required'; END IF;
  END $guard$`,
  `CREATE SCHEMA IF NOT EXISTS ${schema} AUTHORIZATION rosie_native_owner`,
  `REVOKE ALL ON SCHEMA ${schema} FROM PUBLIC,rosie_iam_runtime`,
  `CREATE TABLE IF NOT EXISTS ${schema}.challenge (
    browser_key text PRIMARY KEY, email text NOT NULL, code_key text NOT NULL, expires_at timestamptz NOT NULL,
    attempts integer NOT NULL DEFAULT 0 CHECK(attempts BETWEEN 0 AND 5), confirmed boolean NOT NULL DEFAULT false)`,
  `CREATE INDEX IF NOT EXISTS challenge_expiry_idx ON ${schema}.challenge (expires_at)`,
  `CREATE TABLE IF NOT EXISTS ${schema}.send_limit (
    bucket text PRIMARY KEY, until_at timestamptz NOT NULL, hits integer NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS send_limit_expiry_idx ON ${schema}.send_limit(until_at)`,
  `CREATE TABLE IF NOT EXISTS ${schema}.customer (
    subject text PRIMARY KEY REFERENCES public."user"(id) ON DELETE CASCADE, verified_at timestamptz NOT NULL DEFAULT now())`,
  `CREATE OR REPLACE FUNCTION ${schema}.issue(browser text, address text, candidate text, mailbox text, peer text, resend boolean)
    RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $f$
    DECLARE count_now int;
    BEGIN
      IF browser !~ '^[0-9a-f]{64}$' OR candidate !~ '^[0-9a-f]{64}$'
        OR mailbox !~ '^[0-9a-f]{64}$' OR peer !~ '^[0-9a-f]{64}$'
        OR address IS NULL OR length(address)>254 OR address<>lower(address)
      THEN RETURN 'invalid'; END IF;
      DELETE FROM ${schema}.challenge WHERE browser_key IN
        (SELECT c.browser_key FROM ${schema}.challenge c WHERE expires_at<=now() ORDER BY expires_at LIMIT 16 FOR UPDATE SKIP LOCKED);
      DELETE FROM ${schema}.send_limit WHERE bucket IN
        (SELECT l.bucket FROM ${schema}.send_limit l WHERE until_at<=now() ORDER BY until_at LIMIT 32 FOR UPDATE SKIP LOCKED);
      INSERT INTO ${schema}.send_limit AS l VALUES ('peer:'||peer,now()+interval '15 minutes',1)
        ON CONFLICT (bucket) DO UPDATE SET hits=CASE WHEN l.until_at<=now() THEN 1 ELSE least(l.hits+1,25) END,
          until_at=CASE WHEN l.until_at<=now() THEN excluded.until_at ELSE l.until_at END RETURNING hits INTO count_now;
      IF count_now>24 THEN RETURN 'slow'; END IF;
      IF resend AND NOT EXISTS(SELECT FROM ${schema}.challenge c WHERE c.browser_key=browser AND c.email=address)
        THEN RETURN 'silent'; END IF;
      INSERT INTO ${schema}.send_limit AS l VALUES ('mail:'||mailbox,now()+interval '15 minutes',1)
        ON CONFLICT (bucket) DO UPDATE SET hits=CASE WHEN l.until_at<=now() THEN 1 ELSE least(l.hits+1,5) END,
          until_at=CASE WHEN l.until_at<=now() THEN excluded.until_at ELSE l.until_at END RETURNING hits INTO count_now;
      IF count_now>4 THEN RETURN 'silent'; END IF;
      INSERT INTO ${schema}.challenge VALUES(browser,address,candidate,now()+interval '10 minutes',0,false)
        ON CONFLICT(browser_key) DO UPDATE SET code_key=excluded.code_key,expires_at=excluded.expires_at,attempts=0,confirmed=false
          WHERE ${schema}.challenge.email=excluded.email;
      RETURN 'send';
    END $f$`,
  `CREATE OR REPLACE FUNCTION ${schema}.check_code(browser text,address text,candidate text)
    RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $f$
    DECLARE matched boolean;
    BEGIN
      UPDATE ${schema}.challenge c SET attempts=attempts+1,confirmed=c.code_key=candidate WHERE c.browser_key=browser AND c.email=address
        AND c.expires_at>now() AND c.attempts<5 RETURNING c.code_key=candidate INTO matched;
      RETURN coalesce(matched,false);
    END $f$`,
  `CREATE OR REPLACE FUNCTION ${schema}.complete(browser text,address text,candidate text,
    subject_id text,account_id text,password_hash text) RETURNS boolean
    LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $f$
    BEGIN
      IF password_hash IS NULL OR length(password_hash) NOT BETWEEN 64 AND 512
        OR subject_id IS NULL OR account_id IS NULL THEN RETURN false; END IF;
      DELETE FROM ${schema}.challenge c WHERE c.browser_key=browser AND c.email=address
        AND c.expires_at>now() AND c.confirmed AND c.code_key=candidate;
      IF NOT FOUND THEN RETURN false; END IF;
      INSERT INTO public."user"(id,email,name,"emailVerified","createdAt","updatedAt",role,banned,"twoFactorEnabled")
        VALUES(subject_id,address,split_part(address,'@',1),true,now(),now(),'user',false,false)
        ON CONFLICT(email) DO NOTHING;
      IF NOT FOUND THEN RETURN false; END IF;
      INSERT INTO public.account(id,"accountId","providerId","userId",password,"createdAt","updatedAt")
        VALUES(account_id,subject_id,'credential',subject_id,password_hash,now(),now());
      INSERT INTO ${schema}.customer(subject) VALUES(subject_id);
      RETURN true;
    END $f$`,
  `CREATE OR REPLACE FUNCTION ${schema}.is_customer(id text) RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog AS $f$
    SELECT EXISTS(SELECT FROM ${schema}.customer c JOIN public."user" u ON c.subject=u.id
      WHERE c.subject=$1 AND u."emailVerified" AND u.banned IS NOT TRUE AND u.role='user'
      AND NOT EXISTS(SELECT FROM public.native_core_operator_grants g WHERE g.subject=c.subject))
    $f$`,
  `REVOKE ALL ON ALL TABLES IN SCHEMA ${schema} FROM PUBLIC,rosie_iam_runtime`,
  `REVOKE ALL ON ALL FUNCTIONS IN SCHEMA ${schema} FROM PUBLIC,rosie_iam_runtime`,
  `GRANT USAGE ON SCHEMA ${schema} TO rosie_iam_runtime`,
  `GRANT EXECUTE ON FUNCTION ${schema}.issue(text,text,text,text,text,boolean),
    ${schema}.check_code(text,text,text),${schema}.complete(text,text,text,text,text,text),
    ${schema}.is_customer(text) TO rosie_iam_runtime`,
];
