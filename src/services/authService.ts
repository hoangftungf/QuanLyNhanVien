import {
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, db } from '../firebase/config';
import { COLLECTIONS } from '../firebase/collections';
import { User, UserRole } from '../types';

// Sign in with email and password
export const signIn = async (email: string, password: string): Promise<User> => {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  const user = await getUserData(userCredential.user.uid);
  if (!user) {
    throw new Error('User data not found');
  }
  return user;
};

// Sign out
export const signOut = async (): Promise<void> => {
  await firebaseSignOut(auth);
};

// Get current Firebase user
export const getCurrentFirebaseUser = (): FirebaseUser | null => {
  return auth.currentUser;
};

// Get user data from Firestore
export const getUserData = async (userId: string): Promise<User | null> => {
  const userDoc = await getDoc(doc(db, COLLECTIONS.USERS, userId));
  if (!userDoc.exists()) {
    return null;
  }
  const data = userDoc.data();
  return {
    id: userDoc.id,
    email: data.email,
    role: data.role,
    employeeId: data.employeeId,
    createdAt: data.createdAt?.toDate() || new Date(),
  };
};

// Create user account (Admin only)
export const createUserAccount = async (
  email: string,
  password: string,
  role: UserRole,
  employeeId?: string
): Promise<User> => {
  // Create Firebase auth user
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);

  // Create user document in Firestore
  const userData = {
    email,
    role,
    employeeId: employeeId || null,
    createdAt: serverTimestamp(),
  };

  await setDoc(doc(db, COLLECTIONS.USERS, userCredential.user.uid), userData);

  return {
    id: userCredential.user.uid,
    email,
    role,
    employeeId,
    createdAt: new Date(),
  };
};

// Listen to auth state changes
export const onAuthStateChange = (callback: (user: FirebaseUser | null) => void) => {
  return onAuthStateChanged(auth, callback);
};

// Check if user is admin
export const isAdmin = async (userId: string): Promise<boolean> => {
  const user = await getUserData(userId);
  return user?.role === 'admin';
};

// Check if user is employee
export const isEmployee = async (userId: string): Promise<boolean> => {
  const user = await getUserData(userId);
  return user?.role === 'employee';
};
