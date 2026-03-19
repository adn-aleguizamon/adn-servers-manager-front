import { NextRequest, NextResponse } from 'next/server';

const publicRoutes = ['/signin', '/callback', '/dev-login'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Permitir siempre /dev-login (para modo desarrollo)
  if (pathname === '/dev-login' || pathname.startsWith('/dev-login')) {
    return NextResponse.next();
  }

  const isPublicRoute = publicRoutes.some(route => pathname.startsWith(route));

  // Verificar cookie de autenticación
  // Nota: El backend setea 'access_token' como cookie HttpOnly
  // El middleware puede verificar su existencia (no su contenido)
  const authToken = request.cookies.get('access_token')?.value;

  // Ruta protegida sin token → redirigir a signin
  if (!isPublicRoute && !authToken) {
    const url = new URL('/signin', request.url);
    return NextResponse.redirect(url);
  }

  // Ruta pública con token → redirigir al dashboard
  if (isPublicRoute && authToken && pathname !== '/callback') {
    return NextResponse.redirect(new URL('/snapshots', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|media|.*\\..*|public).*)',
  ],
};
