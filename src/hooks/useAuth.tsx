import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, logOut, signInWithGoogle } from '../lib/firebase';
import { syncAuthProfile } from '../services/api';
import type { Profile } from '../types';

interface AuthContextValue {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  error: string | null;
  signIn: () => Promise<Profile | null>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  setProfile: (p: Profile) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProfile = async () => {
    try {
      setError(null);
      const synced = await syncAuthProfile();
      setProfile(synced);
      return synced;
    } catch (err) {
      setProfile(null);
      setError(err instanceof Error ? err.message : 'Akses admin tidak diizinkan.');
      return null;
    }
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        await loadProfile();
      } else {
        setProfile(null);
        setError(null);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const signIn = async () => {
    setError(null);
    setLoading(true);
    try {
      await signInWithGoogle();
      return await loadProfile();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Proses masuk dengan Google dibatalkan atau gagal.';
      setError(msg);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    await logOut();
    setUser(null);
    setProfile(null);
    setError(null);
  };

  const refreshProfile = async () => {
    if (auth.currentUser) {
      await loadProfile();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        error,
        signIn,
        signOut,
        refreshProfile,
        setProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
