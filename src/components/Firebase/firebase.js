// firebase.js
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider, OAuthProvider } from "firebase/auth";

// Your web app's Firebase configuration
// Replace these with your actual Firebase config values
const firebaseConfig = {
  apiKey: "AIzaSyCH3XovGDm9zkNB0ThN2b4Yjg49mKuSBh8",
  authDomain: "agentrex-93b4b.firebaseapp.com",
  projectId: "agentrex-93b4b",
  storageBucket: "agentrex-93b4b.firebasestorage.app",
  messagingSenderId: "551813308443",
  appId: "1:551813308443:web:319aba3f0f5ab5af3698be",
  measurementId: "G-J27DL1BXL3"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

// Initialize Google Auth Provider
export const googleProvider = new GoogleAuthProvider();

// Optional: Configure Google provider settings
googleProvider.setCustomParameters({
  prompt: "select_account", // Forces account selection even if only one account is available
});

// Initialize Microsoft (Outlook) Auth Provider
export const microsoftProvider = new OAuthProvider("microsoft.com");

// Optional: Configure Microsoft provider settings
microsoftProvider.setCustomParameters({
  prompt: "select_account", // Forces account selection
  tenant: "common", // 'common', 'organizations', 'consumers', or tenant ID
});

// Optional: Add specific scopes for Microsoft
microsoftProvider.addScope("User.Read"); // Basic user profile
microsoftProvider.addScope("email"); // Email address

export default app;
