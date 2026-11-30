import { collection, getDocs, addDoc, setDoc, updateDoc, deleteDoc, doc, getDoc, serverTimestamp, orderBy, query } from 'firebase/firestore';
import { useCallback, useEffect, useState } from 'react';
import { db } from './firebase';
import { useAuth } from '../auth';

export type Role = 'citizen' | 'volunteer' | 'coordinator' | 'administrator';
export function useRole(): Role {
  const { user } = useAuth(); const [r, set] = useState<Role>('citizen');
  useEffect(() => { if (user) getDoc(doc(db, 'users', user.uid)).then(s => set((s.data()?.role as Role) ?? 'citizen')).catch(() => set('citizen')); }, [user]);
  return r;
}
export const isCoord = (r: Role) => r === 'coordinator' || r === 'administrator';

/** Reads a Firestore collection. Errors are surfaced, never hidden. */
export function useCol<T extends { id: string }>(name: string, enabled = true) {
  const [rows, setRows] = useState<T[]>([]); const [err, setErr] = useState(''); const [loading, setLoading] = useState(true);
  const reload = useCallback(async () => {
    if (!enabled) { setRows([]); setLoading(false); return; }
    setLoading(true); setErr('');
    try { const s = await getDocs(query(collection(db, name), orderBy('updatedAt', 'desc'))); setRows(s.docs.map(d => ({ id: d.id, ...d.data() }) as unknown as T)); }
    catch (e) { setErr((e as Error).message); } finally { setLoading(false); }
  }, [name, enabled]);
  useEffect(() => { void reload(); }, [reload]);
  return { rows, err, loading, reload };
}
export const addItem = (c: string, d: object) => addDoc(collection(db, c), { ...d, updatedAt: serverTimestamp() });
export const putItem = (c: string, id: string, d: object) => setDoc(doc(db, c, id), { ...d, updatedAt: serverTimestamp() });
export const patchItem = (c: string, id: string, d: object) => updateDoc(doc(db, c, id), { ...d, updatedAt: serverTimestamp() });
export const delItem = (c: string, id: string) => deleteDoc(doc(db, c, id));
