// firebase.js
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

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

export default app;