'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

import useAuth from '@/lib/auth';
import { loginUrl } from '@/lib/session/shared';

/**
 * Catches the one disagreement the server cannot see: a valid session cookie
 * in a browser where Firebase no longer has anyone signed in (site data was
 * cleared, or they signed out in another tab). The page would render, but
 * every action on it would fail for want of an ID token. End the session and
 * ask them to sign in again.
 */
export default function SessionGuard() {
  const { loading, fetching, signingOut, user } = useAuth();
  const pathname = usePathname() ?? '';

  useEffect(() => {
    // A deliberate sign-out is already on its way to the home page.
    if (loading || fetching || signingOut || user) return;
    let cancelled = false;
    fetch('/api/session', { method: 'DELETE' })
      .catch(() => undefined)
      .then(() => {
        if (!cancelled) window.location.replace(loginUrl(pathname));
      });
    return () => {
      cancelled = true;
    };
  }, [loading, fetching, signingOut, user, pathname]);

  return null;
}
