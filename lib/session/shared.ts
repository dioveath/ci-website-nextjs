/*
 * Session facts shared by the server, the proxy and the browser. Kept free of
 * server-only imports so proxy.ts and client components can use it.
 */

/**
 * The httpOnly cookie holding the Firebase session cookie. Named `__session`
 * because that is the only cookie Firebase Hosting forwards to a backend, so
 * the site keeps working if it is ever served from there.
 */
export const SESSION_COOKIE = '__session';

export const LOGIN_PATH = '/login';
export const STUDENT_HOME = '/dashboard';
export const ADMIN_HOME = '/admin';

/** Routes that need a signed-in visitor. Mirrored by the matcher in proxy.ts. */
export const PROTECTED_PREFIXES = [STUDENT_HOME, ADMIN_HOME] as const;

/**
 * Where to send someone after signing in. Only a path on this site is
 * accepted: `next` comes from the query string, so `//evil.example`,
 * `/\evil.example` and absolute URLs must never be followed.
 */
export function safeNextPath(value: unknown): string | null {
  if (typeof value !== 'string' || value.length === 0 || value.length > 512) return null;
  if (!value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return null;
  // Control characters are stripped by browsers, which could turn "/\t/x" into "//x".
  if (/[\u0000-\u001f\u007f]/.test(value)) return null;
  if (value === LOGIN_PATH || value.startsWith(`${LOGIN_PATH}?`) || value.startsWith(`${LOGIN_PATH}/`)) return null;
  return value;
}

/** The login URL that returns to `path` afterwards. */
export function loginUrl(path?: string | null): string {
  const next = safeNextPath(path);
  return next ? `${LOGIN_PATH}?next=${encodeURIComponent(next)}` : LOGIN_PATH;
}

/** The landing page after sign-in when no `next` was asked for. */
export function homeFor(isAdmin: boolean): string {
  return isAdmin ? ADMIN_HOME : STUDENT_HOME;
}

/** What POST /api/session answers. */
export type SessionResponse =
  | { ok: true; uid: string; isAdmin: boolean }
  | { ok: false; error: 'invalid' | 'stale' | 'forbidden' | 'unavailable' };
