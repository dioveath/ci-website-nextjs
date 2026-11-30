import 'server-only';

import { FieldValue, Timestamp } from 'firebase-admin/firestore';

import { fail } from './errors';
import { adminDb } from './firebaseAdmin';
import { PHONE_PATTERN, clean } from './profiles';

const MESSAGES = 'messages';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  body: string;
  business: { company: string; budget: string; timeline: string } | null;
  sentAt: number;
}

export async function storeMessage(form: FormData): Promise<void> {
  if (form.get('website')) return;

  const name = [clean(form.get('firstName'), 'First name', 100), clean(form.get('lastName'), 'Last name', 100)].join(' ').trim();
  const email = clean(form.get('email'), 'Email', 200);
  const phone = clean(form.get('phone') ?? '', 'Phone number', 20);
  const body = clean(form.get('message'), 'Message', 4000);
  const business =
    form.get('topic') === 'business'
      ? {
          company: clean(form.get('company'), 'Business name', 200),
          budget: clean(form.get('budget'), 'Budget', 40),
          timeline: clean(form.get('timeline'), 'Timeline', 40)
        }
      : null;

  if (!name) fail('invalid', 'Enter your name.');
  if (!EMAIL_PATTERN.test(email)) fail('invalid', 'Enter a valid email address.');
  if (!PHONE_PATTERN.test(phone)) fail('invalid', 'A phone number can only contain digits, spaces, +, - and brackets.');
  if (business && !business.company) fail('invalid', 'Enter your business name.');
  if (business && !(business.budget && business.timeline)) fail('invalid', 'Choose a budget and a timeline.');
  if (!body) fail('invalid', 'Write a message.');

  await adminDb()
    .collection(MESSAGES)
    .add({ name, email, phone, body, ...(business && { business }), sentAt: FieldValue.serverTimestamp() });
}

export async function recentMessages(): Promise<ContactMessage[]> {
  const snapshot = await adminDb().collection(MESSAGES).orderBy('sentAt', 'desc').limit(200).get();
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    name: doc.get('name'),
    email: doc.get('email'),
    phone: doc.get('phone'),
    body: doc.get('body'),
    business: doc.get('business') ?? null,
    sentAt: (doc.get('sentAt') as Timestamp | null)?.toMillis() ?? Date.now()
  }));
}
