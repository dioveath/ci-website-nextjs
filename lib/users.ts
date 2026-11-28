import { doc, getDoc, writeBatch } from "firebase/firestore";

import { firebaseStore } from "./firebase";
import type { NewUserInput, UserContact, UserData } from '../types';

const USERS = "ci_users";

const userRef = (userId: string) => doc(firebaseStore, USERS, userId);

export async function getUser(userId: string): Promise<UserData | null> {
  const snap = await getDoc(userRef(userId));
  return snap.exists() ? (snap.data() as UserData) : null;
}

export async function createUser(input: NewUserInput): Promise<void> {
  const { id, firstName, lastName, photoURL, email, phoneNumber } = input;
  if (!id) throw new Error("id is required!");

  const profile: UserData = {
    id,
    first_name: firstName ?? "",
    last_name: lastName ?? "",
    profile_URL: photoURL ?? "",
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
