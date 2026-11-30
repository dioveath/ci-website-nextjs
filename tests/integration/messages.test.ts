import { beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { resetFirestore } from './helpers';
import { sendMessage } from '../../app/contact/actions';
import { recentMessages } from '../../lib/server/messages';

const CONTACT = { firstName: 'Sita', lastName: 'Rai', email: 'sita@example.com', phone: '', message: 'Do you teach Excel?' };
const BUSINESS = { ...CONTACT, topic: 'business', company: 'Himal Traders', budget: 'Rs 2–5 lakh', timeline: 'This month' };

function formOf(fields: Record<string, string>): FormData {
  const form = new FormData();
  for (const [name, value] of Object.entries(fields)) form.set(name, value);
  return form;
}

beforeEach(async () => {
  await resetFirestore();
});

describe('messages', () => {
  it('stores a contact message without business details', async () => {
    assert.deepEqual(await sendMessage(null, formOf(CONTACT)), { ok: true, data: undefined });
    const [message] = await recentMessages();
    assert.equal(message.name, 'Sita Rai');
    assert.equal(message.body, 'Do you teach Excel?');
    assert.equal(message.business, null);
  });

  it('stores a business enquiry with its company, budget and timeline', async () => {
    assert.equal((await sendMessage(null, formOf(BUSINESS))).ok, true);
    const [message] = await recentMessages();
    assert.deepEqual(message.business, { company: 'Himal Traders', budget: 'Rs 2–5 lakh', timeline: 'This month' });
  });

  it('refuses a business enquiry without a business name or a budget', async () => {
    for (const fields of [{ ...BUSINESS, company: '' }, { ...BUSINESS, budget: '' }]) {
      const result = await sendMessage(null, formOf(fields));
      assert.equal(result.ok, false);
      assert.ok(!result.ok && result.error === 'invalid');
    }
    assert.deepEqual(await recentMessages(), []);
  });

  it('drops submissions that fill the hidden field', async () => {
    assert.equal((await sendMessage(null, formOf({ ...BUSINESS, website: 'spam.example' }))).ok, true);
    assert.deepEqual(await recentMessages(), []);
  });
});
