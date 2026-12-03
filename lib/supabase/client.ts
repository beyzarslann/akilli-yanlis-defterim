// Supabase client for Client Components (runs in the browser).
// The session is read from cookies set by the server, so both sides see the same user.
import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "./database.types";
import { supabasePublishableKey, supabaseUrl } from "./env";

export function createClient() {
  // createBrowserClient returns a shared instance in the browser, so calling this often is cheap.
  return createBrowserClient<Database>(supabaseUrl, supabasePublishableKey);
}
