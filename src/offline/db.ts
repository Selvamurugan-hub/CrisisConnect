import { openDB, type DBSchema } from 'idb';
import type { LocalReport } from '../types/report';

interface Schema extends DBSchema {
  reports: { key: string; value: LocalReport; indexes: { 'by-sync': string } };
}
const dbp = openDB<Schema>('crisisconnect', 1, {
  upgrade(d) { d.createObjectStore('reports', { keyPath: 'id' }).createIndex('by-sync', 'sync'); },
});

export const saveReport = async (r: LocalReport) => (await dbp).put('reports', { ...r, updatedAt: Date.now() });
export const getReports = async (uid: string) => (await (await dbp).getAll('reports')).filter(r => r.uid === uid);
export const getUnsynced = async () => {
  const d = await dbp;
  return [...await d.getAllFromIndex('reports', 'by-sync', 'pending'),
          ...await d.getAllFromIndex('reports', 'by-sync', 'failed')];
};
export const newReportId = () => crypto.randomUUID();
