import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, logOut, signInWithGoogle } from '../lib/firebase';
import { syncVisitorProfile } from '../services/api';
import type { VisitorUser } from '../types';

interface VisitorAuthContextValue {
  firebaseUser: User | null;
  visitor: VisitorUser | null;
  loading: boolean;
  error: string | null;
  signIn: () => Promise<VisitorUser | null>;
  signOut: () => Promise<void>;
  setVisitor: (u: VisitorUser) => void;
}

const VisitorAuthContext = createContext<VisitorAuthContextValue | null>(null);

export function VisitorAuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [visitor, setVisitor] = useState<VisitorUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadVisitor = async () => {
    try {
      setError(null);
      const synced = await syncVisitorProfile();
      setVisitor(synced);
      return synced;
    } catch (err) {
      setVisitor(null);
      setError(err instanceof Error ? err.message : 'Gagal memuat akun pengunjung.');
      return null;
    }
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        await loadVisitor();
      } else {
        setVisitor(null);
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
      return await loadVisitor();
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
    setFirebaseUser(null);
    setVisitor(null);
    setError(null);
  };

  return (
    <VisitorAuthContext.Provider
      value={{ firebaseUser, visitor, loading, error, signIn, signOut, setVisitor }}
    >
      {children}
    </VisitorAuthContext.Provider>
  );
}

export function useVisitorAuth() {
  const ctx = useContext(VisitorAuthContext);
  if (!ctx) {
    throw new Error('useVisitorAuth must be used inside VisitorAuthProvider');
  }
  return ctx;
}
