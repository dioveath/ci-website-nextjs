import 'server-only';

import { adminAuth } from './firebaseAdmin';
import { toCaller, type Caller } from './authz';
import { ActionFailure } from './errors';

/*
 * The server's own record of who is signed in: a Firebase session cookie.
 *
 * Sign-in still happens in the browser (Google popup). The browser then trades
 * its ID token for this cookie (POST /api/session), which is what lets
 * /dashboard and /admin decide who the visitor is before rendering anything.
 * Server actions keep verifying the ID token they are handed
 * (lib/server/authz.ts); the cookie is for rendering pages.
 *
 * Free of Next.js imports so the integration tests can exercise it.
 */

export interface Session extends Caller {
  /** Epoch ms. */
  expiresAt: number;
}

/** Firebase allows 5 minutes to 2 weeks. */
export const SESSION_MAX_AGE_MS = 14 * 24 * 60 * 60 * 1000;
// A cookie is only minted for someone who has just signed in. Without this,
// a leaked ID token (valid for an hour) could be turned into two weeks.
const RECENT_SIGN_IN_MS = 5 * 60 * 1000;
// Past this age an existing session is renewed, so people who keep visiting
// are not signed out every two weeks.
const RENEW_AFTER_MS = SESSION_MAX_AGE_MS / 2;

/**
 * The session a cookie stands for, or null when it is missing, expired,
 * forged or (with `checkRevoked`) revoked. `checkRevoked` costs a lookup; use
 * it where a revoked session must stop working at once (admin pages).
 */
export async function readSessionCookie(
  cookie: string | null | undefined,
  { checkRevoked = false }: { checkRevoked?: boolean } = {}
): Promise<Session | null> {
  if (!cookie) return null;
  try {
    const token = await adminAuth().verifySessionCookie(cookie, checkRevoked);
    return { ...toCaller(token), expiresAt: token.exp * 1000 };
  } catch {
    // Includes a server with no Admin SDK configured: nobody is signed in.
    return null;
  }
}

export type OpenSessionResult =
  /** `cookie` is set when a new one was minted and must be sent to the browser. */
  | { status: 'active'; session: Session; cookie: string | null }
  /** The ID token is not valid. */
  | { status: 'invalid' }
  /** Valid token, but too long since sign-in to start a session from it. */
  | { status: 'stale' };

/**
 * Starts, keeps or renews the session for the holder of `idToken`.
 *
 * - No session yet (or someone else's): one is started, but only if the
 *   visitor signed in within the last few minutes.
 * - An existing session for the same user is kept as it is, and re-minted
 *   when it is past half its life or its `admin` claim is out of date.
 *
 * Throws ActionFailure('unavailable') when the Admin SDK is not configured.
 */
export async function openSession(
  idToken: unknown,
  currentCookie?: string | null,
  now = Date.now()
): Promise<OpenSessionResult> {
  if (typeof idToken !== 'string' || idToken.length === 0) return { status: 'invalid' };

  const auth = adminAuth();
  let token;
  try {
    token = await auth.verifyIdToken(idToken);
  } catch (error) {
    if (error instanceof ActionFailure) throw error;
    return { status: 'invalid' };
  }

  const caller = toCaller(token);
  const existing = await readSessionCookie(currentCookie);
  const current = existing?.uid === caller.uid ? existing : null;

  if (current) {
    const upToDate = current.isAdmin === caller.isAdmin;
    const young = current.expiresAt - now > SESSION_MAX_AGE_MS - RENEW_AFTER_MS;
    if (upToDate && young) return { status: 'active', session: current, cookie: null };
  } else if (now - token.auth_time * 1000 > RECENT_SIGN_IN_MS) {
    return { status: 'stale' };
  }

  try {
    const cookie = await auth.createSessionCookie(idToken, { expiresIn: SESSION_MAX_AGE_MS });
    return { status: 'active', session: { ...caller, expiresAt: now + SESSION_MAX_AGE_MS }, cookie };
  } catch (error) {
    // Renewal is a courtesy: if it fails, the session they already have stands.
    if (current) return { status: 'active', session: current, cookie: null };
    console.error('[session] could not create a session cookie:', error);
    return { status: 'invalid' };
  }
}
