import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyC-FXv28S0WXVrGL-FgwNxV7Ut4kZ0Yh_w",
  authDomain: "quanlynhanvien-5212b.firebaseapp.com",
  projectId: "quanlynhanvien-5212b",
  storageBucket: "quanlynhanvien-5212b.firebasestorage.app",
  messagingSenderId: "64443788354",
  appId: "1:64443788354:web:70de4c3f558cba864111db",
  measurementId: "G-QR33WGWGWP"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;
