BEGIN;
DO $scope$ BEGIN
  IF current_database() <> 'rosie_cloud_identity' THEN RAISE EXCEPTION 'native_identity_database_required'; END IF;
END $scope$;
CREATE TABLE IF NOT EXISTS public.native_core_login_alias (
  alias text PRIMARY KEY CHECK (alias = 'admin'),
  subject text NOT NULL UNIQUE REFERENCES public."user"(id),
  created_at timestamptz NOT NULL DEFAULT now()
);
REVOKE ALL ON public.native_core_login_alias FROM PUBLIC;
GRANT SELECT (alias,subject) ON public.native_core_login_alias TO rosie_iam_runtime;
COMMIT;
