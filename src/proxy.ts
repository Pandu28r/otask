import { getSessionCookie } from 'better-auth/cookies';
import { NextResponse, type NextRequest } from 'next/server';

/**
 * Only sends visitors without a session cookie to /login. This is a convenience, not the guard:
 * the cookie is not verified here. Every page and endpoint still checks the session itself.
 */
export function proxy(request: NextRequest) {
  if (getSessionCookie(request)) return NextResponse.next();
  return NextResponse.redirect(new URL('/login', request.url));
}

export const config = { matcher: ['/', '/dashboard/:path*', '/projects/:path*', '/admin/:path*', '/api-docs'] };
