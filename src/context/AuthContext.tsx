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
        try {
          const userDocRef = doc(db, 'users', currentUser.uid);
          const snap = await getDoc(userDocRef);
          if (snap.exists()) {
            setUserProfile(snap.data() as UserProfile);
          } else {
            const newProfile: UserProfile = {
              userId: currentUser.uid,
              fullName: currentUser.displayName || currentUser.email?.split('@')[0] || 'Traffic Analyst',
              email: currentUser.email || '',
              registrationDate: new Date().toISOString(),
              createdAt: new Date().toISOString()
            };
            await setDoc(userDocRef, newProfile);
            setUserProfile(newProfile);
          }
        } catch (err) {
          console.warn('Profile fetch note:', err);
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

  const registerWithEmail = async (fullName: string, email: string, pass: string, confirmPass: string) => {
    setError(null);
    if (!fullName.trim()) {
      throw new Error('Please enter your full name.');
    }
    if (!email.trim() || !email.includes('@')) {
      throw new Error('Please provide a valid email address.');
    }
    if (pass.length < 6) {
      throw new Error('Password must be at least 6 characters.');
    }
    if (pass !== confirmPass) {
      throw new Error('Passwords do not match.');
    }

    try {
      const cred = await createUserWithEmailAndPassword(auth, email, pass);
      await updateProfile(cred.user, { displayName: fullName });
      
      const newProfile: UserProfile = {
        userId: cred.user.uid,
        fullName: fullName.trim(),
        email: email.trim(),
        registrationDate: new Date().toISOString(),
        createdAt: new Date().toISOString()
      };
      
      const userDocRef = doc(db, 'users', cred.user.uid);
      await setDoc(userDocRef, newProfile);
      setUserProfile(newProfile);
    } catch (err: any) {
      let msg = err.message || 'Registration failed.';
      if (err.code === 'auth/email-already-in-use') {
        msg = 'An account with this email already exists.';
      } else if (err.code === 'auth/invalid-email') {
        msg = 'Invalid email address format.';
      } else if (err.code === 'auth/weak-password') {
        msg = 'Password is too weak. Please use at least 6 characters.';
      } else if (err.code === 'auth/unauthorized-domain') {
        msg = formatUnauthorizedDomainMessage();
      } else if (err.code === 'auth/network-request-failed') {
        msg = 'Network connection error: Unable to reach Firebase Auth. Please verify your connection or use Google Sign-In.';
      } else if (err.code === 'auth/operation-not-allowed') {
        msg = 'Email/password sign-in is initializing. Please try again or use Google Sign-In.';
      }
      setError(msg);
      throw new Error(msg);
    }
  };

  const loginWithEmail = async (email: string, pass: string) => {
    setError(null);
    if (!email.trim() || !pass) {
      throw new Error('Please enter both email and password.');
    }
    try {
      await signInWithEmailAndPassword(auth, email, pass);
    } catch (err: any) {
      let msg = 'Incorrect email address or password.';
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        msg = 'Invalid email or password. Please verify your credentials.';
      } else if (err.code === 'auth/unauthorized-domain') {
        msg = formatUnauthorizedDomainMessage();
      } else if (err.code === 'auth/too-many-requests') {
        msg = 'Too many failed login attempts. Please try again later or reset password.';
      }
      setError(msg);
      throw new Error(msg);
    }
  };

  const loginWithGoogle = async () => {
    setError(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const userDocRef = doc(db, 'users', cred.user.uid);
      const snap = await getDoc(userDocRef);
      if (!snap.exists()) {
        const newProfile: UserProfile = {
          userId: cred.user.uid,
          fullName: cred.user.displayName || 'Traffic Analyst',
          email: cred.user.email || '',
          registrationDate: new Date().toISOString(),
          createdAt: new Date().toISOString()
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
          setError(redirectMsg);
          throw new Error(redirectMsg);
        }
      }
      const msg =
        err.code === 'auth/unauthorized-domain'
          ? formatUnauthorizedDomainMessage()
          : err.message || 'Google sign in failed.';
      setError(msg);
      throw new Error(msg);
    }
  };

  const resetPassword = async (email: string) => {
    setError(null);
    if (!email.trim() || !email.includes('@')) {
      throw new Error('Please enter a valid email to receive reset instructions.');
    }
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (err: any) {
      const msg =
        err.code === 'auth/unauthorized-domain'
          ? formatUnauthorizedDomainMessage()
          : err.message || 'Failed to send password reset email.';
      setError(msg);
      throw new Error(msg);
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
