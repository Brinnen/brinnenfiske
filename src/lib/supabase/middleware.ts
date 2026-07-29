import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

function hasSupabaseAuthCookie(request: NextRequest) {
  return request.cookies
    .getAll()
    .some((cookie) => cookie.name.includes("auth-token"));
}

export async function updateSession(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const isAuthPage =
    path === "/login" ||
    path.startsWith("/login/") ||
    path === "/signup" ||
    path.startsWith("/signup/") ||
    path === "/forgot-password" ||
    path.startsWith("/forgot-password/");
  const isResetPassword =
    path === "/reset-password" || path.startsWith("/reset-password/");
  const isProtected =
    path.startsWith("/dashboard") ||
    path.startsWith("/events") ||
    path.startsWith("/admin") ||
    path.startsWith("/album") ||
    path.startsWith("/stats") ||
    path.startsWith("/pending") ||
    path.startsWith("/blocked");

  // Logged-out visitors: skip auth network round-trip on public pages.
  if (!hasSupabaseAuthCookie(request)) {
    if (isProtected || isResetPassword) {
      const url = request.nextUrl.clone();
      url.pathname = isResetPassword ? "/forgot-password" : "/login";
      if (!isResetPassword) url.searchParams.set("next", path);
      return NextResponse.redirect(url);
    }
    return NextResponse.next({ request });
  }

  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && (isProtected || isResetPassword)) {
    const url = request.nextUrl.clone();
    url.pathname = isResetPassword ? "/forgot-password" : "/login";
    if (!isResetPassword) url.searchParams.set("next", path);
    return NextResponse.redirect(url);
  }

  // Recovery sessions must be able to stay on /reset-password.
  if (user && isAuthPage) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}
