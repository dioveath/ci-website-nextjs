/*
 * User profiles (the `ci_users` Firestore collection): the public profile and
 * the private contact document beside it.
 */

import { doc, getDoc, writeBatch } from "firebase/firestore";

import { firebaseStore } from "./firebase";
import type { NewUserInput, UserContact, UserData } from '../types';

const USERS = "ci_users";
const DEFAULT_AVATAR = "/profile.jpg";

const userRef = (userId: string) => doc(firebaseStore, USERS, userId);

export async function getUser(userId: string): Promise<UserData | null> {
  const snap = await getDoc(userRef(userId));
  return snap.exists() ? (snap.data() as UserData) : null;
}

/*
 * Creates the public profile and the private contact document together.
 * Every privileged field starts at the value firestore.rules requires, and
 * contact details never go on the publicly readable profile. (Admins list
 * users through the listUsers server action in app/admin/actions.ts.)
 */
export async function createUser(input: NewUserInput): Promise<void> {
  const { id, firstName, lastName, photoURL, email, phoneNumber } = input;
  if (!id) throw new Error("id is required!");

  const profile: UserData = {
    id,
    first_name: firstName ?? "",
    last_name: lastName ?? "",
    profile_URL: photoURL ?? DEFAULT_AVATAR,
    roles: {},
    joined_at: Date.now()
  };
  const contact: UserContact = {
    email: email ?? null,
    phone_number: phoneNumber ?? "",
    address: ""
  };

  const batch = writeBatch(firebaseStore);
  batch.set(userRef(id), profile);
  batch.set(doc(firebaseStore, USERS, id, "private", "contact"), contact);
  await batch.commit();
}
