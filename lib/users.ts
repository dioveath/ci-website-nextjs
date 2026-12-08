import type { User } from "firebase/auth";
import { doc, getDoc, runTransaction } from "firebase/firestore";

import { firebaseStore } from "./firestore";
import type { UserContact, UserData } from '../types';

const USERS = "ci_users";

const userRef = (userId: string) => doc(firebaseStore, USERS, userId);

export async function getUser(userId: string): Promise<UserData | null> {
  const snap = await getDoc(userRef(userId));
  return snap.exists() ? (snap.data() as UserData) : null;
}

export async function loadOrCreateProfile(user: User): Promise<UserData> {
  const profileRef = userRef(user.uid);
  const contactRef = doc(profileRef, "private", "contact");

  return runTransaction(firebaseStore, async (transaction) => {
    const [profile, contact] = await Promise.all([
      transaction.get(profileRef),
      transaction.get(contactRef),
    ]);

    const provider = user.providerData[0];
    if (!contact.exists()) {
      transaction.set(contactRef, {
        email: user.email,
        phone_number: provider?.phoneNumber ?? "",
        address: "",
      } satisfies UserContact);
    }
    if (profile.exists()) return profile.data() as UserData;

    const names = provider?.displayName?.trim().split(/\s+/) ?? [];
    const created: UserData = {
      id: user.uid,
      first_name: names[0] ?? "",
      last_name: names.length > 1 ? names[names.length - 1] : "",
      profile_URL: provider?.photoURL ?? "",
      roles: {},
      joined_at: Date.now(),
    };
    transaction.set(profileRef, created);
    return created;
  });
}
