import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('fuelix_admin_token')?.value;

  // Allow static files, login page, and login/logout API endpoints
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/static') ||
    pathname === '/login' ||
    pathname === '/api/auth/login'
  ) {
    return NextResponse.next();
  }

  // If no auth token and accessing root or protected API, redirect to /login or return 401
  if (!token) {
    if (pathname.startsWith('/api/')) {
      // Return 401 Unauthorized for API requests
      return NextResponse.json({ success: false, error: 'Unauthorized admin access' }, { status: 401 });
    }
    // Redirect web users to /login
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api/auth/login|_next/static|_next/image|favicon.ico).*)'],
};
