/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * DairyGuard AI - Firebase SDK Initialization, Email/Password Auth Gate & Error Handling
 */

import { useState, useEffect } from 'react';
import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile,
  setPersistence,
  browserLocalPersistence,
  User
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDocFromServer
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

// Ensure persistent session across browser reloads
if (typeof window !== 'undefined') {
  setPersistence(auth, browserLocalPersistence).catch((err) => {
    console.warn('Firebase Auth persistence notice:', err?.message || err);
  });
}

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Validate connection to Firestore on startup
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration: client is offline.');
    }
  }
}
if (typeof window !== 'undefined') {
  testConnection();
}

export type AuthErrorTranslationKey =
  | 'authErrorInvalidCredential'
  | 'authErrorWrongPassword'
  | 'authErrorUserNotFound'
  | 'authErrorEmailInUse'
  | 'authErrorWeakPassword'
  | 'authErrorInvalidEmail'
  | 'authErrorTooManyRequests'
  | 'authErrorOperationNotAllowed'
  | 'authErrorNetwork'
  | 'authErrorGeneric';

export function mapFirebaseAuthErrorToKey(error: unknown): AuthErrorTranslationKey {
  const code = typeof error === 'object' && error !== null && 'code' in error
    ? String((error as { code?: unknown }).code || '')
    : '';

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/invalid-login-credentials':
      return 'authErrorInvalidCredential';
    case 'auth/wrong-password':
      return 'authErrorWrongPassword';
    case 'auth/user-not-found':
      return 'authErrorUserNotFound';
    case 'auth/email-already-in-use':
      return 'authErrorEmailInUse';
    case 'auth/weak-password':
      return 'authErrorWeakPassword';
    case 'auth/invalid-email':
      return 'authErrorInvalidEmail';
    case 'auth/too-many-requests':
      return 'authErrorTooManyRequests';
    case 'auth/operation-not-allowed':
      return 'authErrorOperationNotAllowed';
    case 'auth/network-request-failed':
      return 'authErrorNetwork';
    default:
      return 'authErrorGeneric';
  }
}

export async function registerFarmerWithEmail(params: {
  fullName: string;
  email: string;
  password: string;
}): Promise<User> {
  const cleanEmail = params.email.trim();
  const cleanName = params.fullName.trim().slice(0, 120);
  const credential = await createUserWithEmailAndPassword(auth, cleanEmail, params.password);
  if (cleanName) {
    await updateProfile(credential.user, { displayName: cleanName });
  }
  return credential.user;
}

export async function loginFarmerWithEmail(email: string, password: string): Promise<User> {
  const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
  return credential.user;
}

export async function sendFarmerPasswordReset(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim());
}

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutFirebase(): Promise<void> {
  await signOut(auth);
}

export function useFirebaseAuth() {
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [authReady, setAuthReady] = useState<boolean>(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  return { user, authReady };
}
