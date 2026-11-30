import { useEffect, useState } from 'react';
import { getAiStatus, type AiStatus } from './services/hybridAI';
import { getReports } from './offline/db';
import type { LocalReport } from './types/report';
export function useOnline() {
  const [on, set] = useState(navigator.onLine);
  useEffect(() => { const a = () => set(true), b = () => set(false);
    window.addEventListener('online', a); window.addEventListener('offline', b);
    return () => { window.removeEventListener('online', a); window.removeEventListener('offline', b); }; }, []);
  return on;
}
export function useAiStatus() {
  const online = useOnline(); const [s, set] = useState<AiStatus>('unavailable');
  useEffect(() => { void getAiStatus().then(set); const t = setInterval(() => void getAiStatus().then(set), 10000); return () => clearInterval(t); }, [online]);
  return s;
}
export function useReports(uid?: string) {
  const [r, set] = useState<LocalReport[]>([]);
  const load = async () => { if (uid) set((await getReports(uid)).sort((a, b) => b.createdAt - a.createdAt)); };
  useEffect(() => { void load(); const t = setInterval(() => void load(), 3000); return () => clearInterval(t); }, [uid]);
  return { reports: r, reload: load };
}
export const useCloudOptIn = () => {
  const [v, set] = useState(localStorage.getItem('cc-cloud') === '1');
  return [v, (x: boolean) => { localStorage.setItem('cc-cloud', x ? '1' : '0'); set(x); }] as const;
};
