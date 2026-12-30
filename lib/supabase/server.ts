// Supabase client for Server Components, Server Functions and Route Handlers.
// It acts as the signed-in user, so RLS applies to every query.
//
// With cacheComponents on, reading cookies makes the caller dynamic:
// render components that use this client inside a <Suspense> boundary,
// and never call it inside `use cache`.
import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";
import type { Database } from "./database.types";
import { supabasePublishableKey, supabaseUrl } from "./env";

export async function createClient() {
  // Supabase compares the session expiry with Date.now(). Next prefetches pages
  // with the user's cookies but without a real request, and rejects Date.now()
  // there. io() ends such a prerender here; in real requests it does nothing.
  await io();

  // A new client per request: never share one between users.
  const cookieStore = await cookies();

  return createServerClient<Database>(supabaseUrl, supabasePublishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Server Components cannot write cookies. That is fine:
          // proxy.ts refreshes the session before rendering starts.
        }
      },
    },
  });
}
