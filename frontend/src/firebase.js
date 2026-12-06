import { initializeApp } from 'firebase/app';
import { getFunctions, httpsCallable, connectFunctionsEmulator } from 'firebase/functions';

// ---------------------------------------------------------------------------
// Replace these values with your Firebase project config from:
// Firebase Console → Project Settings → General → Your apps → Config
// ---------------------------------------------------------------------------
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "YOUR_FIREBASE_API_KEY",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "YOUR_PROJECT.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "YOUR_PROJECT_ID",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "YOUR_PROJECT.appspot.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "YOUR_SENDER_ID",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "YOUR_APP_ID",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const functions = getFunctions(app, 'us-central1');

// Uncomment during local development with Firebase Emulator:
// connectFunctionsEmulator(functions, 'localhost', 5001);

export const processVoiceCallable = httpsCallable(functions, 'processVoiceCallable');

// ---------------------------------------------------------------------------
// HTTP fallback — used when callable fails (e.g. CORS in dev, emulator off)
// Set VITE_FUNCTIONS_URL to your deployed functions URL or leave blank for demo
// ---------------------------------------------------------------------------
export const FUNCTIONS_HTTP_URL =
  import.meta.env.VITE_FUNCTIONS_URL ||
  `https://us-central1-${firebaseConfig.projectId}.cloudfunctions.net/processVoice`;

export default app;
