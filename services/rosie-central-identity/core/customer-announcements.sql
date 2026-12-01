-- Recovered CoreCustomerAnnouncement at d81d7f207612943cf15a8807515986cff758ccae.
-- A fresh tenant-scoped store. Only the database owner publishes announcements.
BEGIN;
DO $$ BEGIN
  IF current_database() <> 'rosie_cloud_identity' THEN
    RAISE EXCEPTION 'native_core_customer_announcements_staging_database_required';
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.native_core_customer_announcement (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id text NOT NULL CHECK (length(trim(tenant_id)) > 0),
  audience_key text NOT NULL CHECK (audience_key ~ '^[a-z][a-z0-9_]{0,63}$'),
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 150),
  message text NOT NULL CHECK (char_length(message) BETWEEN 1 AND 3500),
  status text NOT NULL CHECK (status IN ('draft', 'published', 'archived')),
  publish_at timestamptz NOT NULL CHECK (isfinite(publish_at))
);

CREATE INDEX IF NOT EXISTS native_core_customer_announcement_feed_idx
  ON public.native_core_customer_announcement (tenant_id, audience_key, publish_at DESC, id DESC)
  WHERE status = 'published';

REVOKE ALL ON public.native_core_customer_announcement FROM PUBLIC, rosie_iam_runtime;
GRANT SELECT ON public.native_core_customer_announcement TO rosie_iam_runtime;
COMMIT;
