import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../services/firebase';
import { getUnsynced, saveReport } from '../offline/db';

const MAX_RETRIES = 5;
let running = false;

/** Marks 'synced' ONLY after Firestore confirms the write. */
export async function syncPending(): Promise<{ synced: number; failed: number }> {
  if (running || !navigator.onLine) return { synced: 0, failed: 0 };
  running = true;
  let synced = 0, failed = 0;
  try {
    for (const r of await getUnsynced()) {
      if (r.retries >= MAX_RETRIES) continue;
      await saveReport({ ...r, sync: 'syncing' });
      try {
        const ref = doc(db, 'reports', r.id); // client UUID => idempotent
        if (!(await getDoc(ref)).exists()) {
          const { sync, retries, status, ...payload } = r;
          const clean = Object.fromEntries(Object.entries(payload).filter(([, v]) => v !== undefined)); // Firestore rejects undefined
          await setDoc(ref, { ...clean, status: 'submitted', syncedAt: serverTimestamp() });
        }
        await saveReport({ ...r, sync: 'synced', status: 'submitted' });
        synced++;
      } catch {
        await saveReport({ ...r, sync: 'failed', retries: r.retries + 1 });
        failed++;
      }
    }
  } finally { running = false; }
  return { synced, failed };
}

export function startAutoSync() {
  const run = () => void syncPending();
  window.addEventListener('online', run);
  const t = setInterval(run, 30_000);
  run();
  return () => { window.removeEventListener('online', run); clearInterval(t); };
}
