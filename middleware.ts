import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Redirigir raíz a snapshots
  if (pathname === '/') {
    return NextResponse.redirect(new URL('/snapshots', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|media|.*\\..*|public).*)',
  ],
};
