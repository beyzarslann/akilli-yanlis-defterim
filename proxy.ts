// Runs before every page request (Next 16 renamed middleware to proxy).
// Its only job for now: refresh an expiring Supabase session and write the
// new tokens to cookies, because Server Components cannot write cookies.
// Redirects for signed-out users are added with the sign-in feature.
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/lib/supabase/database.types";
import { supabasePublishableKey, supabaseUrl } from "@/lib/supabase/env";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient<Database>(supabaseUrl, supabasePublishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        // 1) Update the request so pages rendered after this see the new session.
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        // 2) Update the response so the browser stores the new session.
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
        // 3) Responses carrying auth cookies must never be cached by a CDN.
        for (const [key, value] of Object.entries(headers)) {
          response.headers.set(key, value);
        }
      },
    },
  });

  // Verifies the token and refreshes it if needed. Must run before returning.
  await supabase.auth.getClaims();

  return response;
}

export const config = {
  matcher: [
    // Skip static files and images; they never need a session.
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
