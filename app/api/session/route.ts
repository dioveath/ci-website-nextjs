import { NextResponse, type NextRequest } from 'next/server';

import { ActionFailure } from '../../../lib/server/errors';
import { SESSION_MAX_AGE_MS, openSession } from '../../../lib/server/sessionCookie';
import { SESSION_COOKIE, type SessionResponse } from '../../../lib/session/shared';

/*
 * The browser's side of the server session (see lib/server/sessionCookie.ts):
 *
 *   POST   { idToken }  start, keep or renew the session for that ID token
 *   DELETE              end it (sign-out)
 *
 * Called by lib/auth.tsx whenever Firebase reports who is signed in.
 */

/**
 * Browsers attach Origin to every POST and DELETE, so a mismatch means
 * another site is making the request. Starting a session needs a valid ID
 * token anyway; this is what stops another site from signing the visitor out.
 */
function sameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  let host: string;
  try {
    host = new URL(origin).host;
  } catch {
    return false;
  }
  return host === request.headers.get('x-forwarded-host') || host === request.headers.get('host');
}

function answer(body: SessionResponse, status: number) {
  const response = NextResponse.json(body, { status });
  response.headers.set('Cache-Control', 'no-store');
  return response;
}

function clearCookie(response: NextResponse) {
  response.cookies.set(SESSION_COOKIE, '', { path: '/', maxAge: 0 });
  return response;
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return answer({ ok: false, error: 'forbidden' }, 403);

  const body = (await request.json().catch(() => null)) as { idToken?: unknown } | null;

  let result;
  try {
    result = await openSession(body?.idToken, request.cookies.get(SESSION_COOKIE)?.value);
  } catch (error) {
    if (!(error instanceof ActionFailure)) console.error('[session] opening a session failed:', error);
    return answer({ ok: false, error: 'unavailable' }, 503);
  }

  if (result.status !== 'active') {
    return clearCookie(answer({ ok: false, error: result.status }, 401));
  }

  const response = answer({ ok: true, uid: result.session.uid, isAdmin: result.session.isAdmin }, 200);
  if (result.cookie) {
    response.cookies.set(SESSION_COOKIE, result.cookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: Math.floor(SESSION_MAX_AGE_MS / 1000),
    });
  }
  return response;
}

export async function DELETE(request: NextRequest) {
  if (!sameOrigin(request)) return answer({ ok: false, error: 'forbidden' }, 403);
  const response = new NextResponse(null, { status: 204 });
  response.headers.set('Cache-Control', 'no-store');
  return clearCookie(response);
}
