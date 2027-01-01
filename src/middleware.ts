import { NextResponse, type NextRequest } from 'next/server';
import { ADMIN_SESSION_COOKIE, verifyAdminSessionToken } from '@/lib/session';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  const session = await verifyAdminSessionToken(token);

  // Public auth endpoints (login always returns 401; verify validates one-time magic link)
  if (pathname === '/api/admin/login' || pathname === '/api/admin/verify') {
    return NextResponse.next();
  }

  // Protect all other /api/admin/* endpoints
  if (pathname.startsWith('/api/admin')) {
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.next();
  }

  // /admin renders Login Panel directly when unauthenticated, or Dashboard when authenticated
  if (pathname === '/admin') {
    return NextResponse.next();
  }

  // /admin/login redirects straight to /admin when already authenticated
  if (pathname === '/admin/login') {
    if (session) {
      return NextResponse.redirect(new URL('/admin', request.url));
    }
    return NextResponse.next();
  }

  // Protect all other /admin/* sub-pages by sending unauthenticated visitors to /admin login view
  if (pathname.startsWith('/admin/')) {
    if (!session) {
      return NextResponse.redirect(new URL('/admin', request.url));
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
};
