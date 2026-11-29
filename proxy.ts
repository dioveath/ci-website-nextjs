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

export default async function proxy(request: NextRequest) {
  const { pathname, search, searchParams } = request.nextUrl;
  const cookie = request.cookies.get(SESSION_COOKIE)?.value;
  const session = await readSessionCookie(cookie);

  const redirectTo = (path: string) => {
    const response = NextResponse.redirect(new URL(path, request.url));
    if (cookie && !session) response.cookies.set(SESSION_COOKIE, '', { path: '/', maxAge: 0 });
    return response;
  };

  if (pathname === LOGIN_PATH) {
    if (!session || session.isAdmin) return NextResponse.next();
    return redirectTo(safeNextPath(searchParams.get('next')) ?? homeFor(false));
  }

  if (!session) return redirectTo(loginUrl(`${pathname}${search}`));

  const adminArea = pathname === ADMIN_HOME || pathname.startsWith(`${ADMIN_HOME}/`);
  if (adminArea && !session.isAdmin) return redirectTo(STUDENT_HOME);

  return NextResponse.next();
}

export const config = {
  matcher: ['/login', '/dashboard/:path*', '/admin/:path*', '/courses/:id/learn/:path*'],
};
