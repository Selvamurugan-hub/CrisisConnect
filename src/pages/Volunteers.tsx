import { useState, type FormEvent } from 'react';
import { useAuth } from '../auth';
import { useCol, useRole, isCoord, putItem, delItem } from '../services/store';
interface Vol { id: string; uid: string; name: string; skills: string; area: string; available: boolean }
export default function Volunteers() {
  const { user } = useAuth(); const can = isCoord(useRole()); const { rows, err, reload } = useCol<Vol>('volunteers', can);
  const [f, setF] = useState({ name: '', skills: '', area: '', available: true }); const [e, setE] = useState(''); const [ok, setOk] = useState('');
  const save = async (ev: FormEvent) => { ev.preventDefault(); setE(''); setOk('');
    if (!user || !f.name.trim() || !f.skills.trim()) return setE('Name and skills are required.');
    try { await putItem('volunteers', user.uid, { ...f, uid: user.uid }); setOk('Registration saved to the cloud.'); await reload(); } catch (x) { setE((x as Error).message); } };
  return (<div className="space-y-4"><h1 className="text-2xl font-bold">Volunteer Coordination</h1>
    <form onSubmit={save} className="card grid gap-3 sm:grid-cols-4"><input className="input" placeholder="Name" value={f.name} onChange={x => setF({ ...f, name: x.target.value })} />
      <input className="input" placeholder="Skills" value={f.skills} onChange={x => setF({ ...f, skills: x.target.value })} />
      <input className="input" placeholder="Area" value={f.area} onChange={x => setF({ ...f, area: x.target.value })} />
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.available} onChange={x => setF({ ...f, available: x.target.checked })} />Available</label>
      <button className="btn-red sm:col-span-4">Register / update my profile</button></form>
    {(e || err) && <p className="text-sm text-red-600">{e || err}</p>}{ok && <p className="text-sm text-green-700">{ok}</p>}
    {!can && <p className="text-sm text-slate-500">The volunteer list is visible to coordinators only.</p>}
    <div className="grid gap-3 md:grid-cols-2">{rows.map(v => <div key={v.id} className="card"><b>{v.name}</b> <span className={`text-xs font-bold ${v.available ? 'text-green-700' : 'text-slate-500'}`}>{v.available ? 'Available' : 'Unavailable'}</span>
      <p className="text-sm">{v.skills} · {v.area}</p>{can && <button className="btn-ghost mt-2 text-red-600" onClick={() => void delItem('volunteers', v.id).then(reload)}>Remove</button>}</div>)}</div></div>);
}
