import { NextResponse, type NextRequest } from "next/server";
import { allowedRolesFor, SESSION_COOKIE } from "@/lib/auth/routes";

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (pathname !== "/reset-password" && allowedRolesFor(pathname) && !request.cookies.has(SESSION_COOKIE)) {
    const login = new URL("/login", request.url);
    login.searchParams.set("redirectTo", pathname + search);
    return NextResponse.redirect(login);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/game/:path*", "/education/:path*", "/assessment/:path*", "/hasil/:path*", "/facilitator/:path*", "/admin/:path*"],
};
