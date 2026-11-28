import 'server-only';

import { adminAuth, adminDb } from './firebaseAdmin';
import { fail } from './errors';
import type { Caller } from './authz';
import type { Uid } from '../../types/courses';
import type { UserContact, UserData } from '../../types';

/*
 * A student's own account: the public profile (`ci_users/{uid}`) and the
 * private contact document beside it. Callers must already know who the
 * student is.
 */

const USERS = 'ci_users';
const DEFAULT_AVATAR = '/profile.jpg';

export interface Account {
  uid: Uid;
  firstName: string;
  lastName: string;
  /** First and last name, falling back to the Google account's name. */
  displayName: string;
  photoURL: string;
  email: string | null;
  phoneNumber: string;
  address: string;
  /** Epoch ms, or null for an account with no profile yet. */
  joinedAt: number | null;
}

const profileRef = (uid: Uid) => adminDb().collection(USERS).doc(uid);
const contactRef = (uid: Uid) => profileRef(uid).collection('private').doc('contact');

function text(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

/**
 * The signed-in student's account. The profile is created by the browser on
 * first sign-in (lib/auth.tsx), so for a moment it may not exist yet; the
 * session's own name and email stand in until it does.
 */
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
    photoURL: text(profile.profile_URL) || DEFAULT_AVATAR,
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

const PHONE_PATTERN = /^[0-9+() -]{0,20}$/;

function clean(value: unknown, label: string, max: number): string {
  if (typeof value !== 'string') fail('invalid', `${label} is missing.`);
  // Collapse runs of whitespace: names are shown on certificates.
  const trimmed = value.replace(/\s+/g, ' ').trim();
  if (trimmed.length > max) fail('invalid', `${label} must be ${max} characters or fewer.`);
  return trimmed;
}

/** Validates what the account form sent. Exported for the unit tests. */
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

/**
 * Saves the student's name and contact details. The name is also written to
 * their Firebase Auth record, because that is the name future certificates
 * are issued in (lib/server/authz.ts reads it from the ID token).
 */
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
      profile_URL: DEFAULT_AVATAR,
      roles: {},
      joined_at: Date.now(),
    };
    batch.set(profile, created);
  }
  // merge: the email on the contact document is set at sign-up and kept.
  batch.set(contactRef(caller.uid), { email: caller.email, phone_number: phoneNumber, address }, { merge: true });
  await batch.commit();

  await adminAuth().updateUser(caller.uid, { displayName: [firstName, lastName].filter(Boolean).join(' ') });
}
