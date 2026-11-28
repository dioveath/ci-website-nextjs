import { NextResponse, type NextRequest } from 'next/server';

import { readSessionCookie } from './lib/server/sessionCookie';
import {
  ADMIN_HOME,
  LOGIN_PATH,
  SESSION_COOKIE,
  STUDENT_HOME,
  homeFor,
  loginUrl,
  safeNextPath,
} from './lib/session/shared';

/*
 * The first line of the signed-in areas: it reads the session cookie and
 * redirects, as a real HTTP redirect, before anything is rendered.
 *
 *   /dashboard, /admin   no valid session      -> /login?next=<the page asked for>
 *   /admin               a student's session   -> /dashboard
 *   /login               a student's session   -> where they were going
 *
 * It only reads what the cookie itself says (a signature check, no database
 * round trip), which is as far as a proxy should go. The pages decide for
 * themselves as well (lib/server/session.ts): that is the security boundary,
 * and it is where a revoked admin session is caught.
 */
export default async function proxy(request: NextRequest) {
  const { pathname, search, searchParams } = request.nextUrl;
  const cookie = request.cookies.get(SESSION_COOKIE)?.value;
  const session = await readSessionCookie(cookie);

  const redirectTo = (path: string) => {
    const response = NextResponse.redirect(new URL(path, request.url));
    // A cookie that no longer stands for a session is dropped on the way.
    if (cookie && !session) response.cookies.set(SESSION_COOKIE, '', { path: '/', maxAge: 0 });
    return response;
  };

  if (pathname === LOGIN_PATH) {
    // An admin's session is left to the page, which also checks revocation.
    // Deciding here without that check could send a revoked admin to /admin,
    // which would send them straight back.
    if (!session || session.isAdmin) return NextResponse.next();
    return redirectTo(safeNextPath(searchParams.get('next')) ?? homeFor(false));
  }

  if (!session) return redirectTo(loginUrl(`${pathname}${search}`));

  const adminArea = pathname === ADMIN_HOME || pathname.startsWith(`${ADMIN_HOME}/`);
  if (adminArea && !session.isAdmin) return redirectTo(STUDENT_HOME);

  return NextResponse.next();
}

export const config = {
  // Keep in step with PROTECTED_PREFIXES in lib/session/shared.ts.
  matcher: ['/login', '/dashboard/:path*', '/admin/:path*'],
};
