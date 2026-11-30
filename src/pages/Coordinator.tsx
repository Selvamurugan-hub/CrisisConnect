import { useState } from 'react';
import { Cloud } from 'lucide-react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../services/firebase'; import { summarizeRegion } from '../services/hybridAI';
import { useRole, isCoord, patchItem } from '../services/store'; import type { ReportStatus } from '../types/report';
interface R { id: string; category: string; description: string; location: string; status: ReportStatus }
const STAT: ReportStatus[] = ['submitted', 'under_review', 'assigned', 'resolved'];
export default function Coordinator() {
  const role = useRole(); const [rows, setRows] = useState<R[]>([]); const [err, setErr] = useState(''); const [sum, setSum] = useState(''); const [busy, setBusy] = useState(false);
  if (!isCoord(role)) return <div className="card">This area is for coordinators. Roles are assigned in the Firebase console (users/&lt;uid&gt;.role).</div>;
  const load = async () => { setErr(''); try { setRows((await getDocs(collection(db, 'reports'))).docs.map(d => ({ ...d.data(), id: d.id }) as R)); } catch (x) { setErr((x as Error).message); } };
  const setStatus = async (id: string, status: ReportStatus) => { try { await patchItem('reports', id, { status }); setRows(p => p.map(r => r.id === id ? { ...r, status } : r)); } catch (x) { setErr((x as Error).message); } };
  const summarize = async () => { setBusy(true); setErr(''); setSum(''); try { setSum((await summarizeRegion(rows)).text); } catch (x) { setErr(`Cloud AI failed: ${(x as Error).message}`); } finally { setBusy(false); } };
  return (<div className="space-y-4"><div className="flex gap-3"><h1 className="text-2xl font-bold">Coordinator</h1><button className="btn-navy ml-auto" onClick={() => void load()}>Load all reports</button>
    <button className="btn-red" disabled={busy || !rows.length} onClick={() => void summarize()}><Cloud size={16} />Cloud regional summary</button></div>
    {err && <p className="text-sm text-red-600">{err}</p>}
    {sum && <div className="card"><span className="rounded-full bg-sky-100 px-2 py-0.5 text-xs font-bold text-sky-800">Ran in the cloud · AI-generated, unverified</span><p className="mt-2 whitespace-pre-wrap text-sm">{sum}</p></div>}
    {rows.map(r => <div key={r.id} className="card flex flex-wrap items-center gap-3"><div className="flex-1"><b className="capitalize">{r.category}</b> — {r.location}<p className="text-sm">{r.description}</p></div>
      <select className="input w-auto" value={r.status} onChange={x => void setStatus(r.id, x.target.value as ReportStatus)}>{STAT.map(s => <option key={s}>{s}</option>)}</select></div>)}</div>);
}
