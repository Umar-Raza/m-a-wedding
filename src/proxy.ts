import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE, verifySession } from '@/lib/session';

/**
 * /admin ka pehla pehra (DD-06): login ke baghair login page par bhejo.
 * Doosra pehra har page aur Server Action ke andar `requireAdmin()` hai.
 */
export async function proxy(request: NextRequest) {
  const loggedIn = await verifySession(request.cookies.get(SESSION_COOKIE)?.value);
  const onLogin = request.nextUrl.pathname === '/admin/login';

  if (!loggedIn && !onLogin) return NextResponse.redirect(new URL('/admin/login', request.url));
  if (loggedIn && onLogin) return NextResponse.redirect(new URL('/admin', request.url));
  return NextResponse.next();
}

export const config = {
  matcher: ['/admin', '/admin/:path*'],
};
