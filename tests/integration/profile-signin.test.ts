import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { after, before, beforeEach, describe, it } from 'node:test';
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { deleteApp } from 'firebase/app';
import { signInWithEmailAndPassword, type User } from 'firebase/auth';
import { terminate } from 'firebase/firestore';

import { adminAuth } from '../../lib/server/firebaseAdmin';
import { adminDb, resetFirestore, signIn } from './helpers';

const projectId = process.env.GCLOUD_PROJECT ?? 'demo-charicha-test';
const uid = 'profile-signin';
const email = `${uid}@example.com`;
const profileRef = () => adminDb().doc(`ci_users/${uid}`);
const contactRef = () => profileRef().collection('private').doc('contact');

let user: User;
let loadOrCreateProfile: typeof import('../../lib/users').loadOrCreateProfile;

before(async () => {
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID = projectId;
  process.env.NEXT_PUBLIC_FIREBASE_API_KEY = 'demo-api-key';
  process.env.NEXT_PUBLIC_FIREBASE_EMULATORS = '1';
  await signIn(uid);
  const { firebaseAuth } = await import('../../lib/firebase');
  const auth = firebaseAuth();
  assert.ok(auth);
  user = (await signInWithEmailAndPassword(auth, email, 'password123')).user;
  ({ loadOrCreateProfile } = await import('../../lib/users'));
});

beforeEach(resetFirestore);

after(async () => {
  const { firebaseStore } = await import('../../lib/firestore');
  await terminate(firebaseStore);
  await deleteApp(firebaseStore.app);
});

describe('sign-in profile setup', () => {
  it('keeps the signed-in account after a rejected write and retries with the same user', async () => {
    const rules = readFileSync(new URL('../../firestore.rules', import.meta.url), 'utf8');
    const [host, port] = process.env.FIRESTORE_EMULATOR_HOST!.split(':');
    async function installRules(source: string) {
      const env = await initializeTestEnvironment({ projectId, firestore: { host, port: Number(port), rules: source } });
      await env.cleanup();
    }

    try {
      await installRules('rules_version = "2"; service cloud.firestore { match /databases/{db}/documents/{doc=**} { allow read: if request.auth != null; } }');
      await assert.rejects(loadOrCreateProfile(user), { code: 'permission-denied' });
      assert.equal((await adminAuth().getUser(uid)).uid, uid);
      assert.equal((await profileRef().get()).exists, false);
      assert.equal((await contactRef().get()).exists, false);
    } finally {
      await installRules(rules);
    }

    const profile = await loadOrCreateProfile(user);
    assert.equal(profile.id, uid);
    assert.deepEqual((await profileRef().get()).data(), profile);
    assert.equal((await contactRef().get()).get('email'), email);
  });

  it('preserves edited data and fills only the missing document in a partial profile', async () => {
    const contact = { email, phone_number: '+9779800000000', address: 'Belbari' };
    await contactRef().set(contact);
    const created = await loadOrCreateProfile(user);
    assert.deepEqual((await contactRef().get()).data(), contact);

    const edited = { ...created, first_name: 'Edited', roles: { instructor: true }, joined_at: 100 };
    await profileRef().set(edited);
    assert.deepEqual(await loadOrCreateProfile(user), edited);
    assert.deepEqual((await contactRef().get()).data(), contact);

    await contactRef().delete();
    assert.deepEqual(await loadOrCreateProfile(user), edited);
    assert.deepEqual((await profileRef().get()).data(), edited);
    assert.deepEqual((await contactRef().get()).data(), { email, phone_number: '', address: '' });
  });

  it('returns the same stored profile to concurrent first sign-ins', async () => {
    const [first, second] = await Promise.all([loadOrCreateProfile(user), loadOrCreateProfile(user)]);
    assert.deepEqual(first, second);
    assert.deepEqual((await profileRef().get()).data(), first);
    assert.equal((await contactRef().get()).get('email'), email);
  });
});
