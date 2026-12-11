BEGIN;
DO $$ BEGIN
  IF current_database() <> 'rosie_cloud_identity'
    OR current_setting('neon.branch_id',true) IS DISTINCT FROM 'br-round-sunset-begmhgc7'
    OR current_user <> 'rosie_identity_owner' THEN RAISE EXCEPTION 'native_staging_identity_required'; END IF;
END $$;

-- The staging identity owner provisions these immutable pairs. A new binding
-- uses a new row so sessions from the previous assignment cannot transfer.
CREATE TABLE IF NOT EXISTS public.native_core_rosie_id_binding (
  binding_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  issuer_subject text UNIQUE NOT NULL,
  local_subject text UNIQUE NOT NULL REFERENCES public."user"(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS public.native_core_rosie_id_session (
  token_hash text PRIMARY KEY,
  binding_id bigint NOT NULL REFERENCES public.native_core_rosie_id_binding(binding_id) ON DELETE CASCADE,
  issuer_subject text NOT NULL,
  local_subject text NOT NULL,
  expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS native_core_rosie_id_session_expiry ON public.native_core_rosie_id_session(expires_at);
REVOKE ALL ON public.native_core_rosie_id_binding, public.native_core_rosie_id_session FROM PUBLIC, rosie_iam_runtime;
GRANT SELECT ON public.native_core_rosie_id_binding TO rosie_iam_runtime;
GRANT SELECT, INSERT, DELETE ON public.native_core_rosie_id_session TO rosie_iam_runtime;
COMMIT;
