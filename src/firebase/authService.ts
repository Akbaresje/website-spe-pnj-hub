// Authentication & User Profile Service
// Handles login, register, logout, and user role management

import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
  Unsubscribe,
} from 'firebase/auth';
import {
  doc,
  setDoc,
  getDoc,
  collection,
  onSnapshot,
  updateDoc,
} from 'firebase/firestore';
import { auth, db } from './config';

export type UserRole = 'admin' | 'director' | 'member' | 'pending';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  divisionId: string; // empty for admin
  approved: boolean;
  createdAt: string;
}

const USERS_COLLECTION = 'users';

// =====================
// REGISTER
// =====================
export const registerUser = async (
  email: string,
  password: string,
  displayName: string,
): Promise<UserProfile> => {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  const user = userCredential.user;

  // Check if this is the FIRST user → auto-make them admin
  const usersSnapshot = await getDoc(doc(db, 'system', 'meta'));
  const isFirstUser = !usersSnapshot.exists() || !usersSnapshot.data()?.firstUserCreated;

  const newProfile: UserProfile = {
    uid: user.uid,
    email: user.email || email,
    displayName,
    role: isFirstUser ? 'admin' : 'pending',
    divisionId: '',
    approved: isFirstUser, // first user auto-approved
    createdAt: new Date().toISOString(),
  };

  // Save profile to Firestore
  await setDoc(doc(db, USERS_COLLECTION, user.uid), newProfile);

  // Mark that the first user has been created
  if (isFirstUser) {
    await setDoc(doc(db, 'system', 'meta'), { firstUserCreated: true });
  }

  return newProfile;
};

// =====================
// LOGIN
// =====================
export const loginUser = async (email: string, password: string): Promise<UserProfile> => {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  const user = userCredential.user;

  const profileDoc = await getDoc(doc(db, USERS_COLLECTION, user.uid));
  if (!profileDoc.exists()) {
    throw new Error('Profil user tidak ditemukan. Hubungi Admin.');
  }
  return profileDoc.data() as UserProfile;
};

// =====================
// LOGOUT
// =====================
export const logoutUser = async (): Promise<void> => {
  await signOut(auth);
};

// =====================
// AUTH STATE LISTENER
// =====================
export const subscribeAuthState = (
  callback: (user: FirebaseUser | null, profile: UserProfile | null) => void,
): Unsubscribe => {
  return onAuthStateChanged(auth, async (user) => {
    if (user) {
      const profileDoc = await getDoc(doc(db, USERS_COLLECTION, user.uid));
      const profile = profileDoc.exists() ? (profileDoc.data() as UserProfile) : null;
      callback(user, profile);
    } else {
      callback(null, null);
    }
  });
};

// =====================
// USER MANAGEMENT (Admin only)
// =====================
export const subscribeAllUsers = (callback: (users: UserProfile[]) => void): Unsubscribe => {
  return onSnapshot(collection(db, USERS_COLLECTION), (snapshot) => {
    const users: UserProfile[] = [];
    snapshot.forEach((docSnap) => {
      users.push(docSnap.data() as UserProfile);
    });
    callback(users);
  });
};

export const updateUserRole = async (
  uid: string,
  role: UserRole,
  divisionId: string,
  approved: boolean,
): Promise<void> => {
  await updateDoc(doc(db, USERS_COLLECTION, uid), { role, divisionId, approved });
};
