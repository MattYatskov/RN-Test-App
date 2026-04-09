import type { FirebaseConfig } from '@/types/app';

const openWeatherApiKeyValue = process.env.EXPO_PUBLIC_OPENWEATHER_API_KEY;
const firebaseApiKeyValue = process.env.EXPO_PUBLIC_FIREBASE_API_KEY;
const firebaseAuthDomainValue = process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN;
const firebaseProjectIdValue = process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID;
const firebaseStorageBucketValue = process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET;
const firebaseMessagingSenderIdValue =
  process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID;
const firebaseAppIdValue = process.env.EXPO_PUBLIC_FIREBASE_APP_ID;

if (!openWeatherApiKeyValue) {
  throw new Error('Missing environment variable: EXPO_PUBLIC_OPENWEATHER_API_KEY');
}

if (!firebaseApiKeyValue) {
  throw new Error('Missing environment variable: EXPO_PUBLIC_FIREBASE_API_KEY');
}

if (!firebaseAuthDomainValue) {
  throw new Error(
    'Missing environment variable: EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN',
  );
}

if (!firebaseProjectIdValue) {
  throw new Error(
    'Missing environment variable: EXPO_PUBLIC_FIREBASE_PROJECT_ID',
  );
}

if (!firebaseStorageBucketValue) {
  throw new Error(
    'Missing environment variable: EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET',
  );
}

if (!firebaseMessagingSenderIdValue) {
  throw new Error(
    'Missing environment variable: EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID',
  );
}

if (!firebaseAppIdValue) {
  throw new Error('Missing environment variable: EXPO_PUBLIC_FIREBASE_APP_ID');
}

export const openWeatherApiKey = openWeatherApiKeyValue;

export const firebaseConfig: FirebaseConfig = {
  apiKey: firebaseApiKeyValue,
  authDomain: firebaseAuthDomainValue,
  projectId: firebaseProjectIdValue,
  storageBucket: firebaseStorageBucketValue,
  messagingSenderId: firebaseMessagingSenderIdValue,
  appId: firebaseAppIdValue,
};

export const appConfig = {
  cacheTtlMs: 30 * 60 * 1000,
  recentSearchLimit: 8,
  retainedSnapshotLimit: 12,
  keychainService: 'rn-test-task/weather-session',
  cloudCollection: 'weatherUsers',
} as const;
