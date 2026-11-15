import { createClient } from "@supabase/supabase-js";

// Server-only. Uses the secret key, which bypasses security rules.
// Never import this file from a "use client" component.
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}