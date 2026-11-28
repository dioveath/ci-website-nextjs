'use server';

import { runAction } from '../../lib/server/actions';
import { storeMessage } from '../../lib/server/messages';
import type { ActionResult } from '../../types/courses';

export async function sendMessage(_previous: ActionResult | null, form: FormData): Promise<ActionResult> {
  return runAction('sendMessage', () => storeMessage(form));
}
