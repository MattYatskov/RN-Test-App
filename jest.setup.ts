import mockAsyncStorage from '@react-native-async-storage/async-storage/jest/async-storage-mock';
import mockReanimated from 'react-native-reanimated/mock';

process.env.EXPO_PUBLIC_OPENWEATHER_API_KEY = 'test-key';
process.env.EXPO_PUBLIC_FIREBASE_API_KEY = 'firebase-key';
process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN = 'weather.test';
process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID = 'weather-test';
process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET = 'weather-test.appspot.com';
process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID = '1234567890';
process.env.EXPO_PUBLIC_FIREBASE_APP_ID = '1:1234567890:web:test';

jest.mock('@react-native-async-storage/async-storage', () => mockAsyncStorage);

jest.mock('react-native-keychain', () => ({
  getGenericPassword: jest.fn(),
  resetGenericPassword: jest.fn(),
  setGenericPassword: jest.fn(),
}));

jest.mock('react-native-reanimated', () => mockReanimated);
