'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

import GoogleMark from '@/components/brand/GoogleMark';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import useAuth from '@/lib/auth';
import { homeFor } from '@/lib/session/shared';

export default function LoginForm({ next }: { next: string | null }) {
  const { user, isLoggedIn, isAdmin, error, fetching, loading, loginWithGoogle, retrySignIn, logout } = useAuth();
  const [attempted, setAttempted] = useState(false);

  const settled = !loading && !fetching;
  const signedIn = settled && attempted && isLoggedIn;
  const leftover = settled && !attempted && user !== null;
  const unavailable = settled && attempted && user !== null && !isLoggedIn;

  useEffect(() => {
    if (signedIn) window.location.replace(next ?? homeFor(isAdmin));
  }, [signedIn, next, isAdmin]);

  useEffect(() => {
    if (leftover) void logout();
  }, [leftover, logout]);

  const busy = loading || fetching || signedIn || leftover;
  let buttonLabel = 'Continue with Google';
  if (signedIn) buttonLabel = 'Opening your dashboard…';
  else if (fetching) buttonLabel = 'Signing in…';
  else if (unavailable) buttonLabel = 'Retry sign-in';

  return (
    <main className="flex min-h-screen items-center justify-center bg-muted px-6 py-16">
      <Card className="w-full max-w-md">
        <CardContent>
          <div className="flex flex-col items-center gap-6 text-center">
            <Image src="/ci_pc.webp" alt="" width={688} height={460} preload className="h-auto w-full max-w-xs" />

            <div className="flex flex-col gap-2">
              <h1 className="font-heading text-2xl font-semibold text-card-foreground">
                {next ? 'Sign in to continue' : 'Sign in to start learning'}
              </h1>
              <p className="text-sm text-muted-foreground">
                Sign in with your Google account. New here? Signing in creates your account.
              </p>
            </div>

            {error ? (
              <p role="alert" className="w-full rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {error}
              </p>
            ) : null}

            {unavailable && !error ? (
              <p role="alert" className="w-full rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive">
                Your Google account is signed in. Retry to finish opening your dashboard.
              </p>
            ) : null}

            <Button
              size="xl"
              className="w-full"
              disabled={busy}
              onClick={() => {
                setAttempted(true);
                if (unavailable) retrySignIn();
                else void loginWithGoogle();
              }}
            >
              {busy ? <Loader2 className="animate-spin" aria-hidden /> : <GoogleMark />}
              {buttonLabel}
            </Button>

            {unavailable && (
              <Button size="inline" variant="link" onClick={() => void logout()}>
                Use another account
              </Button>
            )}

            <Button asChild variant="link" size="inline">
              <Link href="/">Back to the site</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
