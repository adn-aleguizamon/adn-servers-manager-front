import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const publicRoutes = ["/signin", "/callback"];

export function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  const isPublicRoute = publicRoutes.some((r) => pathname.startsWith(r));
  const isApiAuthRoute = pathname.startsWith('/api/auth/');
  const authToken = request.cookies.get("access_token")?.value;

  // Allow API auth routes to proceed without authentication check
  // These routes handle setting/getting authentication tokens
  if (isApiAuthRoute) {
    return NextResponse.next();
  }

  // Allow callback with tokens to proceed without authentication check
  if (pathname === "/callback" && searchParams.has("access_token")) {
    return NextResponse.next();
  }

  // If not authenticated and trying to access protected route → redirect to signin
  if (!isPublicRoute && !authToken) {
    return NextResponse.redirect(new URL("/signin", request.url));
  }

  // If authenticated and trying to access signin → redirect to snapshots
  if (isPublicRoute && authToken && pathname !== "/callback") {
    return NextResponse.redirect(new URL("/snapshots", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico
     * - public folder files (media, etc.)
     */
    "/((?!_next/static|_next/image|favicon.ico|media/).*)",
  ],
};
