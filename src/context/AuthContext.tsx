import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db, firebaseProjectId, googleProvider, handleFirestoreError, OperationType } from '../firebase';

function formatUnauthorizedDomainMessage(): string {
  const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
  return `This domain (${host}) is not authorized for Firebase Authentication in project "${firebaseProjectId}". Add "${host}" in Firebase Console → Authentication → Settings → Authorized domains, then hard-refresh this page.`;
}

export interface UserProfile {
  userId: string;
  fullName: string;
  email: string;
  registrationDate: string;
  createdAt?: string;
  updatedAt?: string;
}

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  error: string | null;
  setError: (err: string | null) => void;
  registerWithEmail: (fullName: string, email: string, pass: string, confirmPass: string) => Promise<void>;
  loginWithEmail: (email: string, pass: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const isRegisteringRef = React.useRef<boolean>(false);

  useEffect(() => {
    let mounted = true;

    getRedirectResult(auth).catch((err: any) => {
      if (!mounted) return;
      if (err?.code === 'auth/unauthorized-domain') {
        setError(formatUnauthorizedDomainMessage());
      } else if (err?.code && err.code !== 'auth/popup-closed-by-user') {
        setError(err.message || 'Google sign-in redirect failed.');
      }
    });

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        // Avoid racing with registerWithEmail creating the initial Firestore profile doc
        if (!isRegisteringRef.current) {
          try {
            const userDocRef = doc(db, 'users', currentUser.uid);
            const snap = await getDoc(userDocRef);
            if (snap.exists()) {
              setUserProfile(snap.data() as UserProfile);
            } else {
              const safeEmail = (currentUser.email || '').trim().toLowerCase();
              const safeName = (currentUser.displayName || safeEmail.split('@')[0] || 'Traffic Analyst')
                .trim()
                .slice(0, 100);
              const nowIso = new Date().toISOString();
              const newProfile: UserProfile = {
                userId: currentUser.uid,
                fullName: safeName,
                email: safeEmail,
                registrationDate: nowIso,
                createdAt: nowIso
              };
              await setDoc(userDocRef, newProfile);
              setUserProfile(newProfile);
            }
          } catch (err) {
            console.warn('Profile fetch note:', err);
          }
        }
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  const failAuth = (msg: string): never => {
    setError(msg);
    throw new Error(msg);
  };

  const registerWithEmail = async (fullName: string, email: string, pass: string, confirmPass: string) => {
    setError(null);
    const cleanName = fullName.trim().slice(0, 100);
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName) {
      failAuth('Please enter your full name.');
    }
    if (!cleanEmail || !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(cleanEmail)) {
      failAuth('Please provide a valid email address (e.g. name@example.com).');
    }
    if (pass.length < 6) {
      failAuth('Password must be at least 6 characters.');
    }
    if (pass !== confirmPass) {
      failAuth('Passwords do not match. Please re-enter both passwords identically.');
    }

    isRegisteringRef.current = true;
    try {
      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, pass);
      try {
        await updateProfile(cred.user, { displayName: cleanName });
      } catch (profileErr) {
        console.warn('Display name update note:', profileErr);
      }

      const authEmail = (cred.user.email || cleanEmail).trim().toLowerCase();
      const nowIso = new Date().toISOString();
      const userDocRef = doc(db, 'users', cred.user.uid);
      const newProfile: UserProfile = {
        userId: cred.user.uid,
        fullName: cleanName,
        email: authEmail,
        registrationDate: nowIso,
        createdAt: nowIso
      };

      try {
        const snap = await getDoc(userDocRef);
        if (snap.exists()) {
          const existing = snap.data() as UserProfile;
          const updated: UserProfile = {
            ...existing,
            fullName: cleanName,
            updatedAt: nowIso
          };
          await setDoc(userDocRef, updated);
          setUserProfile(updated);
        } else {
          await setDoc(userDocRef, newProfile);
          setUserProfile(newProfile);
        }
      } catch (dbErr) {
        // Keep the user signed in cleanly even if Firestore profile sync retries later
        console.warn('Firestore profile create note:', dbErr);
        setUserProfile(newProfile);
      }
    } catch (err: any) {
      let msg = err.message || 'Registration failed. Please try again.';
      if (err.code === 'auth/email-already-in-use') {
        msg = 'An account with this email already exists. Please switch to Login or reset your password.';
      } else if (err.code === 'auth/invalid-email') {
        msg = 'Invalid email address format.';
      } else if (err.code === 'auth/weak-password') {
        msg = 'Password is too weak. Please use at least 6 characters.';
      } else if (err.code === 'auth/unauthorized-domain') {
        msg = formatUnauthorizedDomainMessage();
      } else if (err.code === 'auth/network-request-failed') {
        msg = 'Network connection error: Unable to reach Firebase Auth. Please check your internet connection and try again.';
      } else if (err.code === 'auth/operation-not-allowed') {
        msg = 'Email/password sign-up is currently disabled in Firebase Console. Please enable Email/Password provider or use Google Sign-In.';
      } else if (err.code === 'auth/too-many-requests') {
        msg = 'Too many attempts. Please wait a minute and try again.';
      }
      failAuth(msg);
    } finally {
      isRegisteringRef.current = false;
    }
  };

  const loginWithEmail = async (email: string, pass: string) => {
    setError(null);
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !pass) {
      failAuth('Please enter both email address and password.');
    }
    try {
      await signInWithEmailAndPassword(auth, cleanEmail, pass);
    } catch (err: any) {
      let msg = 'Incorrect email address or password.';
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        msg = 'Invalid email or password. Please verify your credentials or click "Register" to create an account.';
      } else if (err.code === 'auth/invalid-email') {
        msg = 'Invalid email address format.';
      } else if (err.code === 'auth/unauthorized-domain') {
        msg = formatUnauthorizedDomainMessage();
      } else if (err.code === 'auth/too-many-requests') {
        msg = 'Too many failed login attempts. Please try again later or reset password.';
      } else if (err.code === 'auth/network-request-failed') {
        msg = 'Network error: Unable to reach Firebase Auth. Check your connection and retry.';
      }
      failAuth(msg);
    }
  };

  const loginWithGoogle = async () => {
    setError(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const userDocRef = doc(db, 'users', cred.user.uid);
      const snap = await getDoc(userDocRef);
      if (!snap.exists()) {
        const nowIso = new Date().toISOString();
        const newProfile: UserProfile = {
          userId: cred.user.uid,
          fullName: (cred.user.displayName || 'Traffic Analyst').trim().slice(0, 100),
          email: (cred.user.email || '').trim().toLowerCase(),
          registrationDate: nowIso,
          createdAt: nowIso
        };
        await setDoc(userDocRef, newProfile);
        setUserProfile(newProfile);
      }
    } catch (err: any) {
      if (err.code === 'auth/popup-closed-by-user' || err.code === 'auth/cancelled-popup-request') {
        return;
      }
      if (
        err.code === 'auth/popup-blocked' ||
        err.code === 'auth/operation-not-supported-in-this-environment'
      ) {
        try {
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirectErr: any) {
          const redirectMsg =
            redirectErr?.code === 'auth/unauthorized-domain'
              ? formatUnauthorizedDomainMessage()
              : redirectErr?.message || 'Google sign-in redirect failed.';
          failAuth(redirectMsg);
        }
      }
      const msg =
        err.code === 'auth/unauthorized-domain'
          ? formatUnauthorizedDomainMessage()
          : err.message || 'Google sign in failed.';
      failAuth(msg);
    }
  };

  const resetPassword = async (email: string) => {
    setError(null);
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      failAuth('Please enter a valid email address to receive reset instructions.');
    }
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
    } catch (err: any) {
      const msg =
        err.code === 'auth/unauthorized-domain'
          ? formatUnauthorizedDomainMessage()
          : err.message || 'Failed to send password reset email.';
      failAuth(msg);
    }
  };

  const logout = async () => {
    setError(null);
    await signOut(auth);
    setUser(null);
    setUserProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userProfile,
        loading,
        error,
        setError,
        registerWithEmail,
        loginWithEmail,
        loginWithGoogle,
        resetPassword,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
