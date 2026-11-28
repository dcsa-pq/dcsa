import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

function getSupabasePublicEnv(): { url: string; publishableKey: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  if (!url || !publishableKey) {
    return null;
  }

  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
  } catch {
    return null;
  }

  return { url, publishableKey };
}

function redirectToAdminLogin(
  request: NextRequest,
  sourceResponse?: NextResponse
): NextResponse {
  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = "/admin/login";
  loginUrl.search = "";

  const redirectResponse = NextResponse.redirect(loginUrl);

  if (sourceResponse) {
    sourceResponse.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie);
    });
    for (const header of ["cache-control", "expires", "pragma"]) {
      const value = sourceResponse.headers.get(header);
      if (value) {
        redirectResponse.headers.set(header, value);
      }
    }
  }

  redirectResponse.headers.set("Cache-Control", "private, no-store");
  return redirectResponse;
}

/**
 * Next.js 16 proxy refreshing Supabase Auth cookies and protecting /admin routes.
 */
export async function proxy(request: NextRequest): Promise<NextResponse> {
  const { pathname } = request.nextUrl;
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");
  const isAdminLoginRoute =
    pathname === "/admin/login" || pathname.startsWith("/admin/login/");

  const config = getSupabasePublicEnv();
  if (!config) {
    if (isAdminRoute && !isAdminLoginRoute) {
      return redirectToAdminLogin(request);
    }
    return NextResponse.next({ request });
  }

  let supabaseResponse = NextResponse.next({
    request,
  });

  let hasValidClaims = false;

  try {
    const supabase = createServerClient(config.url, config.publishableKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          const previousCookies = supabaseResponse.cookies.getAll();
          const preservedHeaders = ["cache-control", "expires", "pragma"]
            .map((header) => [header, supabaseResponse.headers.get(header)] as const)
            .filter((entry): entry is [string, string] => Boolean(entry[1]));

          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });

          supabaseResponse = NextResponse.next({
            request,
          });

          previousCookies.forEach((cookie) => {
            supabaseResponse.cookies.set(cookie);
          });
          for (const [header, value] of preservedHeaders) {
            supabaseResponse.headers.set(header, value);
          }

          cookiesToSet.forEach(({ name, value, options }) => {
            supabaseResponse.cookies.set(name, value, options);
          });

          if (headers) {
            Object.entries(headers).forEach(([key, value]) => {
              supabaseResponse.headers.set(key, value);
            });
          }

          if (cookiesToSet.length > 0 || (headers && Object.keys(headers).length > 0)) {
            supabaseResponse.headers.set("Cache-Control", "private, no-store");
          }
        },
      },
    });

    const { data, error } = await supabase.auth.getClaims();
    hasValidClaims = Boolean(!error && data?.claims);
  } catch {
    hasValidClaims = false;
  }

  if (isAdminRoute && !isAdminLoginRoute && !hasValidClaims) {
    return redirectToAdminLogin(request, supabaseResponse);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
