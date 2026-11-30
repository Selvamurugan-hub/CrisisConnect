import { useMemo, useState } from 'react';
import { RefreshCw, Search } from 'lucide-react';
import { useAuth } from '../auth'; import { useReports, useOnline } from '../hooks'; import { syncPending } from '../sync/sync';
const BADGE: Record<string, string> = { pending: 'bg-amber-100 text-amber-800', syncing: 'bg-sky-100 text-sky-800', synced: 'bg-green-100 text-green-800', failed: 'bg-red-100 text-red-800' };
const LABEL: Record<string, string> = { pending: 'Pending Sync', syncing: 'Syncing…', synced: 'Submitted', failed: 'Sync failed' };
export default function MyReports() {
  const { user } = useAuth(); const { reports, reload } = useReports(user?.uid); const online = useOnline();
  const [q, setQ] = useState(''); const [flt, setFlt] = useState('all'); const [note, setNote] = useState('');
  const rows = useMemo(() => reports.filter(r => (flt === 'all' || r.sync === flt) && `${r.id} ${r.category} ${r.location} ${r.description}`.toLowerCase().includes(q.toLowerCase())), [reports, q, flt]);
  const retry = async () => { const r = await syncPending(); await reload(); setNote(`Synced ${r.synced}, failed ${r.failed}.`); };
  return (<div className="space-y-4"><div className="flex flex-wrap items-center gap-3"><h1 className="text-2xl font-bold">My Reports</h1>
    <div className="relative ml-auto"><Search size={14} className="absolute left-3 top-3 text-slate-400" /><input className="input pl-8" placeholder="Search" value={q} onChange={e => setQ(e.target.value)} /></div>
    <select className="input w-auto" value={flt} onChange={e => setFlt(e.target.value)}><option value="all">All</option>{Object.entries(LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
    <button className="btn-navy" disabled={!online} onClick={() => void retry()}><RefreshCw size={16} />Sync now</button></div>
    {note && <p className="text-sm text-slate-600">{note}</p>}
    {rows.length === 0 && <div className="card text-slate-500">No reports yet.</div>}
    <div className="grid gap-3 md:grid-cols-2">{rows.map(r => <div key={r.id} className="card space-y-1">
      <div className="flex justify-between"><b className="capitalize">{r.category}</b><span className={`rounded-full px-2 py-0.5 text-xs font-bold ${BADGE[r.sync]}`}>{LABEL[r.sync]}</span></div>
      <p className="text-sm">{r.description}</p><p className="text-xs text-slate-500">{r.location} · {new Date(r.createdAt).toLocaleString()} · ID {r.id.slice(0, 8)}</p>
      {r.ai && <p className="text-xs">AI-suggested priority: <b>{r.ai.priority}</b> ({r.ai.source === 'ON_DEVICE' ? 'on-device' : 'cloud'}, unverified)</p>}
      {r.sync === 'synced' && <p className="text-xs text-green-700">Status: {r.status ?? 'submitted'}</p>}</div>)}</div></div>);
}
