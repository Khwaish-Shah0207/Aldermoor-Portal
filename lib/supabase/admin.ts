import "server-only";
import { createClient } from "@supabase/supabase-js";

/** Service-role client. Server-only: bypasses RLS, so callers must verify identity and ownership first. */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Supabase environment variables are missing. See README > Environment setup.");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
