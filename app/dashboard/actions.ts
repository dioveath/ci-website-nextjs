'use server';

import { requireCaller } from '../../lib/server/authz';
import { runAction } from '../../lib/server/actions';
import { updateAccount } from '../../lib/server/profiles';
import type { ActionResult } from '../../types/courses';

/*
 * Student dashboard server actions. As everywhere else, the first argument is
 * the caller's Firebase ID token and the action verifies it itself.
 */

/** Saves the caller's own name and contact details. */
export async function saveAccount(idToken: string, input: unknown): Promise<ActionResult> {
  return runAction('saveAccount', async () => {
    const caller = await requireCaller(idToken);
    await updateAccount(caller, input);
  });
}
