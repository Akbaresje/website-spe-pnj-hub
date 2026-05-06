// Firebase configuration for SPE PNJ Hub
// Reads credentials from environment variables (.env file)
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

// Check which env variables are missing
export const missingEnvVars: string[] = [];
if (!firebaseConfig.apiKey) missingEnvVars.push('VITE_FIREBASE_API_KEY');
if (!firebaseConfig.authDomain) missingEnvVars.push('VITE_FIREBASE_AUTH_DOMAIN');
if (!firebaseConfig.projectId) missingEnvVars.push('VITE_FIREBASE_PROJECT_ID');
if (!firebaseConfig.appId) missingEnvVars.push('VITE_FIREBASE_APP_ID');

export const isFirebaseConfigured = missingEnvVars.length === 0;

// Use placeholder values if env not set, biar Firebase init gak crash di build time.
// Aplikasi akan tampilkan halaman warning di runtime jika env hilang.
const safeConfig = {
  apiKey: firebaseConfig.apiKey || 'placeholder-api-key',
  authDomain: firebaseConfig.authDomain || 'placeholder.firebaseapp.com',
  projectId: firebaseConfig.projectId || 'placeholder-project',
  storageBucket: firebaseConfig.storageBucket || 'placeholder.appspot.com',
  messagingSenderId: firebaseConfig.messagingSenderId || '000000000000',
  appId: firebaseConfig.appId || '1:000:web:placeholder',
};

const app = initializeApp(safeConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

if (isFirebaseConfigured) {
  console.log('✅ Firebase initialized successfully');
} else {
  console.error('❌ Firebase config tidak lengkap! Variabel yang hilang:', missingEnvVars);
}

