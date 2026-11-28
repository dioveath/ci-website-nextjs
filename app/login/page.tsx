import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { getVerifiedSession } from '@/lib/server/session';
import { homeFor, safeNextPath } from '@/lib/session/shared';

import LoginForm from './LoginForm';

export const metadata: Metadata = {
  title: 'Sign in',
  description: 'Sign in to your Charicha Institute courses.',
  robots: { index: false, follow: false },
};

/**
 * One sign-in page for everyone. Where it leads depends on who signs in:
 * the page they were sent here from (`?next=`), otherwise /admin for
 * administrators and /dashboard for students.
 */
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const { next: rawNext } = await searchParams;
  const next = safeNextPath(Array.isArray(rawNext) ? rawNext[0] : rawNext);

  const session = await getVerifiedSession();
  if (session) redirect(next ?? homeFor(session.isAdmin));

  return <LoginForm next={next} />;
}
