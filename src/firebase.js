import { initializeApp } from 'firebase/app';
import { getAuth, signInWithPopup, signInWithRedirect, GoogleAuthProvider, sendPasswordResetEmail, getRedirectResult } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getDatabase } from 'firebase/database';
import { getRemoteConfig, fetchAndActivate, getValue } from 'firebase/remote-config';

const firebaseConfig = {
  apiKey: "AIzaSyCdxwrs_EhTTFw8K7EnP-WBQUKmcP47RPU",
  authDomain: "trendx-504fe.firebaseapp.com",
  projectId: "trendx-504fe",
  storageBucket: "trendx-504fe.firebasestorage.app",
  messagingSenderId: "418269644360",
  appId: "1:418269644360:web:db2155c8c53b8032d3ba7d",
  databaseURL: "https://trendx-504fe-default-rtdb.firebaseio.com/"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const database = getDatabase(app);
const remoteConfig = getRemoteConfig(app);

// Configure Google Auth Provider
const googleProvider = new GoogleAuthProvider();
googleProvider.addScope('profile');
googleProvider.addScope('email');
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

// Configure Remote Config
remoteConfig.settings = {
  minimumFetchIntervalMillis: 3600000, // 1 hour
  fetchTimeoutMillis: 60000 // 1 minute
};

// Export only what's needed
export { 
  auth, 
  db, 
  database, 
  remoteConfig, 
  fetchAndActivate, 
  getValue, 
  signInWithPopup,
  signInWithRedirect,
  googleProvider,
  sendPasswordResetEmail,
  getRedirectResult
};