import { useState, type FormEvent } from 'react';
import { Trash2 } from 'lucide-react';
import { useCol, useRole, isCoord, addItem, delItem } from '../services/store';
interface Up { id: string; title: string; body: string; kind: string }
export default function Updates() {
  const can = isCoord(useRole()); const { rows, err, reload } = useCol<Up>('updates');
  const [f, setF] = useState({ title: '', body: '', kind: 'Official notice' }); const [e, setE] = useState('');
  const add = async (ev: FormEvent) => { ev.preventDefault(); setE('');
    if (!f.title.trim() || !f.body.trim()) return setE('Title and message are required.');
    try { await addItem('updates', f); setF({ ...f, title: '', body: '' }); await reload(); } catch (x) { setE((x as Error).message); } };
  return (<div className="space-y-4"><h1 className="text-2xl font-bold">Community Updates</h1>
    {can ? <form onSubmit={add} className="card space-y-3"><div className="grid gap-3 sm:grid-cols-2"><input className="input" placeholder="Title" value={f.title} onChange={x => setF({ ...f, title: x.target.value })} />
      <select className="input" value={f.kind} onChange={x => setF({ ...f, kind: x.target.value })}>{['Official notice', 'Shelter update', 'Safety information', 'Community assistance'].map(k => <option key={k}>{k}</option>)}</select></div>
      <textarea className="input" placeholder="Message" value={f.body} onChange={x => setF({ ...f, body: x.target.value })} /><button className="btn-navy">Publish</button></form>
      : <p className="text-sm text-slate-500">Only coordinators can publish updates.</p>}
    {(e || err) && <p className="text-sm text-red-600">{e || err}</p>}
    {rows.map(u => <div key={u.id} className="card"><span className="text-xs font-bold uppercase text-blue-700">{u.kind}</span><h3 className="font-bold">{u.title}</h3><p className="text-sm">{u.body}</p>
      {can && <button className="btn-ghost mt-2 text-red-600" onClick={() => void delItem('updates', u.id).then(reload).catch(x => setE((x as Error).message))}><Trash2 size={14} />Delete</button>}</div>)}</div>);
}
