import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, type User } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from './services/firebase';
const Ctx = createContext<{ user: User | null; ready: boolean; login: (e: string, p: string) => Promise<void>;
  register: (e: string, p: string) => Promise<void>; logout: () => Promise<void> }>(null!);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null); const [ready, setReady] = useState(false);
  useEffect(() => onAuthStateChanged(auth, u => { setUser(u); setReady(true); }), []);
  const login = async (e: string, p: string) => { await signInWithEmailAndPassword(auth, e, p); };
  const register = async (e: string, p: string) => {
    const c = await createUserWithEmailAndPassword(auth, e, p);
    await setDoc(doc(db, 'users', c.user.uid), { email: e, role: 'citizen' }); // matches firestore.rules
  };
  return <Ctx.Provider value={{ user, ready, login, register, logout: () => signOut(auth) }}>{children}</Ctx.Provider>;
}
export const useAuth = () => useContext(Ctx);
