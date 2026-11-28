import 'server-only';

import { adminAuth, adminDb } from './firebaseAdmin';
import { fail } from './errors';
import type { Caller } from './authz';
import type { Uid } from '../../types/courses';
import type { UserContact, UserData } from '../../types';

const USERS = 'ci_users';

export interface Account {
  uid: Uid;
  firstName: string;
  lastName: string;
  displayName: string;
  photoURL: string;
  email: string | null;
  phoneNumber: string;
  address: string;
  joinedAt: number | null;
}

const profileRef = (uid: Uid) => adminDb().collection(USERS).doc(uid);
const contactRef = (uid: Uid) => profileRef(uid).collection('private').doc('contact');

function text(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

export async function getAccount(caller: Pick<Caller, 'uid' | 'name' | 'email'>): Promise<Account> {
  const [profileSnap, contactSnap] = await Promise.all([profileRef(caller.uid).get(), contactRef(caller.uid).get()]);
  const profile = (profileSnap.data() ?? {}) as Partial<UserData>;
  const contact = (contactSnap.data() ?? {}) as Partial<UserContact>;

  const firstName = text(profile.first_name);
  const lastName = text(profile.last_name);

  return {
    uid: caller.uid,
    firstName,
    lastName,
    displayName: [firstName, lastName].filter(Boolean).join(' ') || caller.name,
    photoURL: text(profile.profile_URL),
    email: contact.email ?? caller.email,
    phoneNumber: text(contact.phone_number),
    address: text(contact.address),
    joinedAt: typeof profile.joined_at === 'number' ? profile.joined_at : null,
  };
}

export interface AccountInput {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  address: string;
}

export const PHONE_PATTERN = /^[0-9+() -]{0,20}$/;

export function clean(value: unknown, label: string, max: number): string {
  if (typeof value !== 'string') fail('invalid', `${label} is missing.`);
  const trimmed = value.replace(/\s+/g, ' ').trim();
  if (trimmed.length > max) fail('invalid', `${label} must be ${max} characters or fewer.`);
  return trimmed;
}

export function parseAccountInput(input: unknown): AccountInput {
  const raw = (input ?? {}) as Record<string, unknown>;
  const firstName = clean(raw.firstName, 'First name', 100);
  const lastName = clean(raw.lastName, 'Last name', 100);
  const phoneNumber = clean(raw.phoneNumber, 'Phone number', 20);
  const address = clean(raw.address, 'Address', 200);

  if (!firstName) fail('invalid', 'Enter your first name.');
  if (!PHONE_PATTERN.test(phoneNumber)) {
    fail('invalid', 'A phone number can only contain digits, spaces, +, - and brackets.');
  }
  return { firstName, lastName, phoneNumber, address };
}

export async function updateAccount(caller: Pick<Caller, 'uid' | 'email'>, input: unknown): Promise<void> {
  const { firstName, lastName, phoneNumber, address } = parseAccountInput(input);
  const profile = profileRef(caller.uid);
  const snapshot = await profile.get();

  const batch = adminDb().batch();
  if (snapshot.exists) {
    batch.update(profile, { first_name: firstName, last_name: lastName });
  } else {
    const created: UserData = {
      id: caller.uid,
      first_name: firstName,
      last_name: lastName,
      profile_URL: '',
      roles: {},
      joined_at: Date.now(),
    };
    batch.set(profile, created);
  }
  batch.set(contactRef(caller.uid), { email: caller.email, phone_number: phoneNumber, address }, { merge: true });
  await batch.commit();

  await adminAuth().updateUser(caller.uid, { displayName: [firstName, lastName].filter(Boolean).join(' ') });
}
