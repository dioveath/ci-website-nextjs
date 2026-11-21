'use client';

import { useCallback, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import useAuth from '@/lib/auth';
import { errorMessage, unwrap } from '@/lib/actions/result';
import type { ActionResult } from '@/types/courses';

/**
 * Runs one of the token-taking server actions from a console screen: fetches
 * a fresh ID token, calls the action, reports the outcome as a toast and
 * re-renders the page on the server so its lists show the new state.
 *
 *   const { run, pending } = useServerAction();
 *   run((token) => recheckOrder(token, { orderId }), { success: 'Order re-checked.' });
 */
export function useServerAction() {
  const { getIdToken } = useAuth();
  const router = useRouter();
  const [calling, setCalling] = useState(false);
  const [refreshing, startRefresh] = useTransition();

  const run = useCallback(
    async <T,>(
      action: (idToken: string) => Promise<ActionResult<T>>,
      options: { success?: string | ((data: T) => string); onSuccess?: (data: T) => void } = {}
    ): Promise<boolean> => {
      setCalling(true);
      try {
        const data = unwrap(await action((await getIdToken()) ?? ''));
        const message = typeof options.success === 'function' ? options.success(data) : options.success;
        if (message) toast.success(message);
        options.onSuccess?.(data);
        startRefresh(() => router.refresh());
        return true;
      } catch (error) {
        toast.error(errorMessage(error));
        return false;
      } finally {
        setCalling(false);
      }
    },
    [getIdToken, router]
  );

  return { run, pending: calling || refreshing };
}
