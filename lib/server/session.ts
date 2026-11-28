import 'server-only';

import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { readSessionCookie, type Session } from './sessionCookie';
import { SESSION_COOKIE, STUDENT_HOME, loginUrl } from '../session/shared';

/*
 * Who is asking for this page. Every signed-in page and every function that
 * loads private data for one calls requireUser() or requireAdminUser() itself,
 * rather than relying on a layout: layouts are not re-rendered on client
 * navigation, so a check there would be skipped.
 *
 * Memoised per request, so the layout and the page share one verification.
 */

async function sessionCookie(): Promise<string | undefined> {
  return (await cookies()).get(SESSION_COOKIE)?.value;
}

/** The signed-in visitor, or null. */
export const getSession = cache(async (): Promise<Session | null> => readSessionCookie(await sessionCookie()));

/**
 * The same, but also asking Firebase whether the session has been revoked
 * (one lookup). Admin pages use it, because removing someone's admin role
 * revokes their sessions and that has to take effect on the very next page.
 * The login page uses it too: it must agree with the strictest page it can
 * redirect to, or a revoked admin would bounce between the two forever.
 */
export const getVerifiedSession = cache(
  async (): Promise<Session | null> => readSessionCookie(await sessionCookie(), { checkRevoked: true })
);

/** The signed-in visitor. Sends everyone else to sign in, then back to `path`. */
export async function requireUser(path: string): Promise<Session> {
  const session = await getSession();
  if (!session) redirect(loginUrl(path));
  return session;
}

/** The signed-in admin. Students are sent to their own dashboard. */
export async function requireAdminUser(path: string): Promise<Session> {
  const session = await getVerifiedSession();
  if (!session) redirect(loginUrl(path));
  if (!session.isAdmin) redirect(STUDENT_HOME);
  return session;
}
