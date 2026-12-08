import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore';

import { connectedEmulators, emulatorAddress, firebaseApp } from './firebase';

export const firebaseStore = getFirestore(firebaseApp);

if (process.env.NEXT_PUBLIC_FIREBASE_EMULATORS === '1' && !connectedEmulators.has(firebaseStore)) {
  const [host, port] = emulatorAddress(process.env.FIRESTORE_EMULATOR_HOST, 8085);
  connectFirestoreEmulator(firebaseStore, host, port);
  connectedEmulators.add(firebaseStore);
}
