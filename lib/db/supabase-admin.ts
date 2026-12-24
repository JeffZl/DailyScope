import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { requireEnv } from "../env";

/**
 * Create a Supabase client authenticated with the SECRET key.
 *
 * This client bypasses Row Level Security, so it must only be used in server-side code
 * (scripts, Route Handlers, Server Components) — never in code that runs in the browser.
 */
export function createSupabaseAdminClient(): SupabaseClient {
  const url = requireEnv("SUPABASE_URL");
  const secretKey = requireEnv("SUPABASE_SECRET_KEY");

  return createClient(url, secretKey, {
    // Scripts have no logged-in user, so there is no session to store or refresh.
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
