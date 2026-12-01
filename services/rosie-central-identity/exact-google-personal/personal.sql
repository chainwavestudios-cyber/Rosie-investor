BEGIN;
DO $guard$ BEGIN
  IF current_database()<>'rosie_cloud_identity' OR current_user<>'rosie_native_owner'
    OR to_regnamespace('rosie_clean_acceptance_iam') IS NULL
    OR (SELECT datdba FROM pg_database WHERE datname=current_database())<>current_user::regrole
  THEN RAISE EXCEPTION 'fresh_acceptance_iam_required'; END IF;
END $guard$;
CREATE SCHEMA IF NOT EXISTS rosie_personal_google AUTHORIZATION rosie_native_owner;
REVOKE ALL ON SCHEMA rosie_personal_google FROM PUBLIC,rosie_iam_runtime;
CREATE TABLE IF NOT EXISTS rosie_personal_google.flow (
  state_hash text PRIMARY KEY CHECK(state_hash ~ '^[0-9a-f]{64}$'),
  browser_hash text NOT NULL CHECK(browser_hash ~ '^[0-9a-f]{64}$'),
  subject text NOT NULL REFERENCES public."user"(id) ON DELETE CASCADE,
  session_id text NOT NULL REFERENCES public."session"(id) ON DELETE CASCADE,
  tenant text NOT NULL,workspace text NOT NULL,seat text NOT NULL,
  sealed text NOT NULL CHECK(length(sealed) BETWEEN 40 AND 3000),
  phase text NOT NULL CHECK(phase IN ('pending','exchanging','finished','cancelled')),
  created_at timestamptz NOT NULL DEFAULT now(),expires_at timestamptz NOT NULL DEFAULT now()+interval '5 minutes'
);
CREATE INDEX IF NOT EXISTS personal_google_expiry ON rosie_personal_google.flow(expires_at);
CREATE INDEX IF NOT EXISTS personal_google_rate ON rosie_personal_google.flow(subject,created_at);
CREATE TABLE IF NOT EXISTS rosie_personal_google.connection (
  subject text PRIMARY KEY REFERENCES public."user"(id) ON DELETE CASCADE,
  sealed text NOT NULL CHECK(length(sealed) BETWEEN 40 AND 48000),updated_at timestamptz NOT NULL DEFAULT now(),
  proof_lease text, proof_until timestamptz
);
CREATE OR REPLACE FUNCTION rosie_personal_google.permitted(sid text,uid text,t text,w text,k text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog AS $f$
  SELECT EXISTS(SELECT FROM public."session" s JOIN public."user" u ON u.id=s."userId"
    JOIN public.native_core_mfa_sessions m ON m.subject=u.id AND m.session_id=s.id
    JOIN public.native_core_operator_grants g ON g.subject=u.id
    JOIN public.native_core_customer_staging_access a ON a.subject=u.id
    WHERE s.id=sid AND u.id=uid AND s."expiresAt">now() AND u."emailVerified" AND u."twoFactorEnabled" AND u.banned IS NOT TRUE
      AND g.role='administrator' AND g.organization='rosie-core-internal' AND g.expires_at>now() AND g.revoked_at IS NULL
      AND a.tenant_id=t AND a.workspace_id=w AND a.seat_id=k AND a.expires_at>now() AND a.revoked_at IS NULL
      AND (SELECT count(*) FROM public.native_core_customer_staging_access x WHERE x.subject=uid
        AND x.revoked_at IS NULL AND x.expires_at>now())=1)
$f$;
CREATE OR REPLACE FUNCTION rosie_personal_google.begin_flow(sid text,uid text,t text,w text,k text,h text,b text,box text)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $f$
BEGIN
  IF NOT rosie_personal_google.permitted(sid,uid,t,w,k) THEN RETURN 'denied'; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended('core-personal-google:'||uid,0));
  DELETE FROM rosie_personal_google.flow WHERE state_hash IN
    (SELECT f.state_hash FROM rosie_personal_google.flow f WHERE f.expires_at<=now() ORDER BY f.expires_at LIMIT 16 FOR UPDATE SKIP LOCKED);
  IF (SELECT count(*) FROM rosie_personal_google.flow WHERE subject=uid AND created_at>now()-interval '5 minutes')>=5
    THEN RETURN 'limited'; END IF;
  UPDATE rosie_personal_google.flow SET phase='cancelled' WHERE subject=uid AND phase IN('pending','exchanging');
  INSERT INTO rosie_personal_google.flow(state_hash,browser_hash,subject,session_id,tenant,workspace,seat,sealed,phase)
    VALUES(h,b,uid,sid,t,w,k,box,'pending');
  RETURN 'ok';
END $f$;
CREATE OR REPLACE FUNCTION rosie_personal_google.take_flow(h text,b text)
RETURNS TABLE(uid text,box text) LANGUAGE sql VOLATILE SECURITY DEFINER SET search_path=pg_catalog AS $f$
  UPDATE rosie_personal_google.flow f SET phase='exchanging' WHERE f.state_hash=h AND f.browser_hash=b
    AND f.phase='pending' AND f.expires_at>now() AND rosie_personal_google.permitted(f.session_id,f.subject,f.tenant,f.workspace,f.seat)
  RETURNING f.subject,f.sealed
$f$;
CREATE OR REPLACE FUNCTION rosie_personal_google.finish_flow(h text,b text,data text) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $f$
DECLARE uid text;
BEGIN
  SELECT f.subject INTO uid FROM rosie_personal_google.flow f WHERE f.state_hash=h AND f.browser_hash=b AND f.phase='exchanging';
  IF uid IS NULL THEN RETURN false; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended('core-personal-google:'||uid,0));
  UPDATE rosie_personal_google.flow f SET phase='finished' WHERE f.state_hash=h AND f.browser_hash=b AND f.phase='exchanging'
    AND f.expires_at>now() AND rosie_personal_google.permitted(f.session_id,f.subject,f.tenant,f.workspace,f.seat);
  IF NOT FOUND THEN RETURN false; END IF;
  INSERT INTO rosie_personal_google.connection(subject,sealed) VALUES(uid,data)
    ON CONFLICT(subject) DO UPDATE SET sealed=excluded.sealed,updated_at=now(),proof_lease=NULL,proof_until=NULL;
  RETURN true;
END $f$;
CREATE OR REPLACE FUNCTION rosie_personal_google.own_connection(sid text,uid text,t text,w text,k text,disconnect boolean)
RETURNS TABLE(box text,changed_at timestamptz) LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $f$
BEGIN
  IF NOT rosie_personal_google.permitted(sid,uid,t,w,k) THEN RAISE EXCEPTION 'verified_administrator_required' USING ERRCODE='42501'; END IF;
  IF disconnect THEN
    PERFORM pg_advisory_xact_lock(hashtextextended('core-personal-google:'||uid,0));
    UPDATE rosie_personal_google.flow SET phase='cancelled' WHERE subject=uid AND phase IN('pending','exchanging');
    RETURN QUERY DELETE FROM rosie_personal_google.connection c WHERE c.subject=uid RETURNING c.sealed,c.updated_at;
  ELSE
    RETURN QUERY SELECT c.sealed,c.updated_at FROM rosie_personal_google.connection c WHERE c.subject=uid;
  END IF;
END $f$;
CREATE OR REPLACE FUNCTION rosie_personal_google.claim_proof(sid text,uid text,t text,w text,k text,lease text)
RETURNS TABLE(box text) LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $f$
BEGIN
  IF NOT rosie_personal_google.permitted(sid,uid,t,w,k) THEN RAISE EXCEPTION 'verified_administrator_required' USING ERRCODE='42501'; END IF;
  IF lease !~ '^[0-9a-f]{64}$' THEN RAISE EXCEPTION 'invalid_proof_lease'; END IF;
  RETURN QUERY UPDATE rosie_personal_google.connection c SET proof_lease=lease,proof_until=now()+interval '45 seconds'
    WHERE c.subject=uid AND (c.proof_until IS NULL OR c.proof_until<=now()) RETURNING c.sealed;
  IF NOT FOUND AND EXISTS(SELECT FROM rosie_personal_google.connection c WHERE c.subject=uid) THEN
    RAISE EXCEPTION 'proof_in_progress' USING ERRCODE='55P03'; END IF;
END $f$;
CREATE OR REPLACE FUNCTION rosie_personal_google.finish_proof(sid text,uid text,t text,w text,k text,lease text,box text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $f$
BEGIN
  IF NOT rosie_personal_google.permitted(sid,uid,t,w,k) THEN RETURN false; END IF;
  UPDATE rosie_personal_google.connection c SET sealed=coalesce(box,c.sealed),
    updated_at=CASE WHEN box IS NULL THEN c.updated_at ELSE now() END,proof_lease=NULL,proof_until=NULL
    WHERE c.subject=uid AND c.proof_lease=lease AND c.proof_until>now();
  RETURN FOUND;
END $f$;
REVOKE ALL ON ALL TABLES IN SCHEMA rosie_personal_google FROM PUBLIC,rosie_iam_runtime;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA rosie_personal_google FROM PUBLIC,rosie_iam_runtime;
GRANT USAGE ON SCHEMA rosie_personal_google TO rosie_iam_runtime;
GRANT EXECUTE ON FUNCTION rosie_personal_google.begin_flow(text,text,text,text,text,text,text,text),
  rosie_personal_google.take_flow(text,text),rosie_personal_google.finish_flow(text,text,text),
  rosie_personal_google.claim_proof(text,text,text,text,text,text),rosie_personal_google.finish_proof(text,text,text,text,text,text,text),
  rosie_personal_google.own_connection(text,text,text,text,text,boolean) TO rosie_iam_runtime;
COMMIT;
