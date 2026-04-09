import { getApp, getApps, initializeApp } from 'firebase/app';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  getAuth,
  getReactNativePersistence,
  initializeAuth,
  onAuthStateChanged,
  signInAnonymously,
  signOut,
  type Auth,
  type User,
} from '@firebase/auth';
import {
  doc,
  getDoc,
  getFirestore,
  initializeFirestore,
  setDoc,
  type Firestore,
} from 'firebase/firestore';

import { appConfig, firebaseConfig } from '@/lib/config';
import type { AuthUser, CloudState } from '@/types/app';

let cachedAuth: Auth | null = null;
let cachedFirestore: Firestore | null = null;

const getFirebaseApp = () => (getApps().length ? getApp() : initializeApp(firebaseConfig));

const mapAuthUser = (user: User): AuthUser => ({
  uid: user.uid,
  isAnonymous: user.isAnonymous,
  initialized: true,
});

export const getFirebaseAuthClient = () => {
  if (cachedAuth) {
    return cachedAuth;
  }

  const app = getFirebaseApp();

  try {
    cachedAuth = initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch {
    cachedAuth = getAuth(app);
  }

  return cachedAuth;
};

export const getFirestoreClient = () => {
  if (cachedFirestore) {
    return cachedFirestore;
  }

  const app = getFirebaseApp();

  try {
    cachedFirestore = initializeFirestore(app, {
      experimentalAutoDetectLongPolling: true,
    });
  } catch {
    cachedFirestore = getFirestore(app);
  }

  return cachedFirestore;
};

export const listenToAuthChanges = (
  onUser: (user: AuthUser) => void,
  onError: (error: unknown) => void,
) => {
  const auth = getFirebaseAuthClient();

  return onAuthStateChanged(auth, async (user) => {
    if (user) {
      onUser(mapAuthUser(user));
      return;
    }

    try {
      await signInAnonymously(auth);
    } catch (error) {
      onError(error);
    }
  });
};

export const readCloudState = async (uid: string) => {
  const snapshot = await getDoc(
    doc(getFirestoreClient(), appConfig.cloudCollection, uid),
  );

  if (!snapshot.exists()) {
    return null;
  }

  return snapshot.data() as CloudState;
};

export const writeCloudState = async (uid: string, state: CloudState) => {
  await setDoc(doc(getFirestoreClient(), appConfig.cloudCollection, uid), state, {
    merge: true,
  });
};

export const renewAnonymousSession = async () => {
  const auth = getFirebaseAuthClient();

  await signOut(auth);
  await signInAnonymously(auth);
};
