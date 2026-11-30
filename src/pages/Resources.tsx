import { useState, type FormEvent } from 'react';
import { Trash2 } from 'lucide-react';
import { useCol, useRole, isCoord, addItem, patchItem, delItem } from '../services/store';
interface Res { id: string; type: string; quantity: number; location: string; provider: string }
const TYPES = ['Food supplies', 'Drinking water', 'Medical supplies', 'Shelter availability', 'Rescue equipment'];
export default function Resources() {
  const role = useRole(); const can = isCoord(role); const { rows, err, loading, reload } = useCol<Res>('resources');
  const [f, setF] = useState({ type: TYPES[0], quantity: 1, location: '', provider: '' }); const [q, setQ] = useState(''); const [e, setE] = useState('');
  const add = async (ev: FormEvent) => { ev.preventDefault(); setE('');
    if (!f.location.trim() || !f.provider.trim() || f.quantity < 0) return setE('Location, provider and a valid quantity are required.');
    try { await addItem('resources', f); setF({ ...f, location: '', provider: '' }); await reload(); } catch (x) { setE((x as Error).message); } };
  const act = async (fn: () => Promise<unknown>) => { try { await fn(); await reload(); } catch (x) { setE((x as Error).message); } };
  return (<div className="space-y-4"><div className="flex items-center gap-3"><h1 className="text-2xl font-bold">Emergency Resources</h1>
    <input className="input ml-auto w-48" placeholder="Search" value={q} onChange={x => setQ(x.target.value)} /></div>
    {can ? <form onSubmit={add} className="card grid gap-3 sm:grid-cols-5">
      <select className="input" value={f.type} onChange={x => setF({ ...f, type: x.target.value })}>{TYPES.map(t => <option key={t}>{t}</option>)}</select>
      <input className="input" type="number" min={0} value={f.quantity} onChange={x => setF({ ...f, quantity: Number(x.target.value) })} />
      <input className="input" placeholder="Location" value={f.location} onChange={x => setF({ ...f, location: x.target.value })} />
      <input className="input" placeholder="Provider" value={f.provider} onChange={x => setF({ ...f, provider: x.target.value })} />
      <button className="btn-navy">Add</button></form> : <p className="text-sm text-slate-500">Only coordinators can edit resources.</p>}
    {(e || err) && <p className="text-sm text-red-600">{e || err}</p>}{loading && <p>Loading…</p>}
    <div className="grid gap-3 md:grid-cols-2">{rows.filter(r => `${r.type} ${r.location} ${r.provider}`.toLowerCase().includes(q.toLowerCase())).map(r => <div key={r.id} className="card">
      <b>{r.type}</b><p className="text-sm">{r.quantity} · {r.location} · {r.provider}</p>
      {can && <div className="mt-2 flex gap-2"><button className="btn-ghost" onClick={() => void act(() => patchItem('resources', r.id, { quantity: r.quantity + 1 }))}>+1</button>
        <button className="btn-ghost" disabled={r.quantity < 1} onClick={() => void act(() => patchItem('resources', r.id, { quantity: r.quantity - 1 }))}>−1</button>
        <button aria-label="Delete" className="btn-ghost text-red-600" onClick={() => void act(() => delItem('resources', r.id))}><Trash2 size={14} /></button></div>}</div>)}</div></div>);
}
