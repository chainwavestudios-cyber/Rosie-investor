-- Rosie Core staging only. The table binds existing immutable Core subject IDs.
DO $$ BEGIN
  IF current_database() <> 'rosie_cloud_identity' THEN
    RAISE EXCEPTION 'native_core_customer_foundation_staging_database_required';
  END IF;
END $$;
CREATE TABLE IF NOT EXISTS public.native_core_customer_staging_access (
  subject text NOT NULL REFERENCES public."user" (id) ON DELETE CASCADE,
  tenant_id text NOT NULL,
  tenant_name text NOT NULL,
  workspace_id text NOT NULL,
  workspace_name text NOT NULL,
  seat_id text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  PRIMARY KEY (subject, tenant_id)
);
REVOKE ALL ON public.native_core_customer_staging_access FROM PUBLIC;
GRANT SELECT ON public.native_core_customer_staging_access TO rosie_iam_runtime;
