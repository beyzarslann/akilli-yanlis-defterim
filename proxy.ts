// Runs before every page request (Next 16 renamed middleware to proxy).
// 1) Refresh an expiring Supabase session and write the new tokens to
//    cookies, because Server Components cannot write cookies.
// 2) Send signed-out users to /giris and signed-in users away from /giris, /kayit.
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
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims);

  const { pathname } = request.nextUrl;
  // API routes answer with 401 themselves; redirecting them to an HTML page
  // would confuse fetch() callers.
  if (pathname.startsWith("/api/")) return response;

  const isAuthPage = AUTH_PAGES.includes(pathname);
  if (!signedIn && !isAuthPage) return redirectTo(request, response, "/giris");
  if (signedIn && isAuthPage) return redirectTo(request, response, "/");

  return response;
}

// Pages for signed-out users. Every other page needs a session.
// This is only a convenience redirect: the real protection is RLS.
const AUTH_PAGES = ["/giris", "/kayit"];

// A redirect is a new response: copy the refreshed auth cookies and the
// no-cache headers onto it, or a token refreshed above would be lost.
function redirectTo(request: NextRequest, from: NextResponse, pathname: string) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = "";
  const redirect = NextResponse.redirect(url);
  for (const cookie of from.cookies.getAll()) {
    redirect.cookies.set(cookie);
  }
  for (const key of ["cache-control", "expires", "pragma"]) {
    const value = from.headers.get(key);
    if (value) redirect.headers.set(key, value);
  }
  return redirect;
}

export const config = {
  matcher: [
    // Skip static files and images; they never need a session.
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
