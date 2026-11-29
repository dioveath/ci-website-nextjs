export const SESSION_COOKIE = '__session';

export const LOGIN_PATH = '/login';
export const STUDENT_HOME = '/dashboard';
export const ADMIN_HOME = '/admin';

export const PROTECTED_PATHS = [new RegExp(`^(${STUDENT_HOME}|${ADMIN_HOME})(/|$)`), /^\/courses\/[^/]+\/learn\//];

export function safeNextPath(value: unknown): string | null {
  if (typeof value !== 'string' || value.length === 0 || value.length > 512) return null;
  if (!value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return null;
  if (/[\u0000-\u001f\u007f]/.test(value)) return null;
  if (value === LOGIN_PATH || value.startsWith(`${LOGIN_PATH}?`) || value.startsWith(`${LOGIN_PATH}/`)) return null;
  return value;
}

export function loginUrl(path?: string | null): string {
  const next = safeNextPath(path);
  return next ? `${LOGIN_PATH}?next=${encodeURIComponent(next)}` : LOGIN_PATH;
}

export function homeFor(isAdmin: boolean): string {
  return isAdmin ? ADMIN_HOME : STUDENT_HOME;
}

export type SessionResponse =
  | { ok: true; uid: string; isAdmin: boolean }
  | { ok: false; error: 'invalid' | 'stale' | 'forbidden' | 'unavailable' };
