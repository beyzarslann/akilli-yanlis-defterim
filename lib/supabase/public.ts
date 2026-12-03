// Supabase client without a user session, for public reference data
// (exams, subjects, topics). It never reads cookies, so it is safe inside
// `use cache` and the result can be shared by every visitor.
// Do not use it for user data: it runs as the `anon` role.
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { supabasePublishableKey, supabaseUrl } from "./env";

export function createPublicClient() {
  return createSupabaseClient(supabaseUrl, supabasePublishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
