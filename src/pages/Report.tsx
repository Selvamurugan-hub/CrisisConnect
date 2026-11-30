import { useState, type FormEvent } from 'react';
import { Sparkles, Save, Cpu, Cloud } from 'lucide-react';
import { useAuth } from '../auth'; import { useLang } from '../i18n'; import { useCloudOptIn, useOnline } from '../hooks';
import { classifyReport } from '../services/hybridAI'; import { saveReport, newReportId } from '../offline/db'; import { syncPending } from '../sync/sync';
import type { AiSuggestion, Category } from '../types/report';
const CATS: [Category, string][] = [['medical', 'Medical Assistance'], ['food', 'Food Required'], ['water', 'Drinking Water'], ['shelter', 'Shelter Required'], ['rescue', 'Rescue Required'], ['other', 'Other Emergency']];
export default function Report() {
  const { user } = useAuth(); const { t } = useLang(); const online = useOnline(); const [cloud] = useCloudOptIn();
  const [f, setF] = useState({ category: 'medical' as Category, description: '', location: '', affectedPeople: 1, assistance: '', contact: '' });
  const [ai, setAi] = useState<AiSuggestion | null>(null); const [aiErr, setAiErr] = useState(''); const [busy, setBusy] = useState(false);
  const [errs, setErrs] = useState<Record<string, string>>({}); const [msg, setMsg] = useState('');
  const set = (k: string, v: string | number) => setF(p => ({ ...p, [k]: v }));
  const suggest = async () => {
    setAiErr(''); setAi(null);
    if (f.description.trim().length < 10) return setAiErr('Write at least 10 characters first.');
    setBusy(true);
    try { const s = await classifyReport(f.description, cloud); setAi(s); setF(p => ({ ...p, category: s.category })); }
    catch (e) { setAiErr(`AI unavailable: ${(e as Error).message}. You can still save the report.`); } finally { setBusy(false); }
  };
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setMsg('');
    const x: Record<string, string> = {};
    if (f.description.trim().length < 10) x.description = 'Describe the emergency (min 10 characters).';
    if (!f.location.trim()) x.location = 'Location is required.';
    if (!(f.affectedPeople >= 1)) x.affectedPeople = 'At least 1 person.';
    setErrs(x); if (Object.keys(x).length || !user) return;
    const now = Date.now();
    await saveReport({ id: newReportId(), uid: user.uid, ...f, contact: f.contact || undefined, ai: ai ?? undefined, createdAt: now, updatedAt: now, sync: 'pending', retries: 0 });
    setMsg('Saved on this device (Pending Sync). It has NOT reached rescue teams yet.');
    if (online) { const r = await syncPending(); if (r.synced) setMsg('Saved and confirmed by the cloud (Submitted).'); else if (r.failed) setMsg('Saved on device. Cloud submission failed; it will retry automatically.'); }
    setF({ category: 'medical', description: '', location: '', affectedPeople: 1, assistance: '', contact: '' }); setAi(null);
  };
  const Err = ({ k }: { k: string }) => errs[k] ? <p className="mt-1 text-xs text-red-600">{errs[k]}</p> : null;
  return (<form onSubmit={submit} className="card mx-auto max-w-2xl space-y-4">
    <h1 className="text-2xl font-bold">{t('report')}</h1>
    <div><label className="label">Category</label><select className="input" value={f.category} onChange={e => set('category', e.target.value)}>{CATS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
    <div><label className="label">Description</label><textarea className="input h-28" value={f.description} onChange={e => set('description', e.target.value)} /><Err k="description" /></div>
    <div className="grid gap-4 sm:grid-cols-2">
      <div><label className="label">Location</label><input className="input" value={f.location} onChange={e => set('location', e.target.value)} /><Err k="location" /></div>
      <div><label className="label">People affected</label><input className="input" type="number" min={1} value={f.affectedPeople} onChange={e => set('affectedPeople', Number(e.target.value))} /><Err k="affectedPeople" /></div></div>
    <div><label className="label">Required assistance</label><input className="input" value={f.assistance} onChange={e => set('assistance', e.target.value)} /></div>
    <div><label className="label">Contact (optional)</label><input className="input" value={f.contact} onChange={e => set('contact', e.target.value)} /></div>
    <div className="rounded-xl bg-blue-50 p-3 text-sm">
      <button type="button" className="btn-navy" onClick={() => void suggest()} disabled={busy}><Sparkles size={16} />{busy ? '…' : t('classify')}</button>
      {ai && <div className="mt-3 space-y-1"><span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold ${ai.source === 'ON_DEVICE' ? 'bg-green-100 text-green-800' : 'bg-sky-100 text-sky-800'}`}>
        {ai.source === 'ON_DEVICE' ? <Cpu size={12} /> : <Cloud size={12} />}{ai.source === 'ON_DEVICE' ? 'Ran on this device' : 'Ran in the cloud'}</span>
        <p>Suggested priority: <b className="uppercase">{ai.priority}</b> — {ai.summary}</p><p className="text-xs text-slate-500">{ai.disclaimer}</p></div>}
      {aiErr && <p className="mt-2 text-red-700">{aiErr}</p>}
      {!cloud && <p className="mt-2 text-xs text-slate-500">Cloud fallback is off: report text never leaves your device (change in Settings).</p>}</div>
    {msg && <p className="rounded-xl bg-slate-100 p-3 text-sm">{msg}</p>}
    <button className="btn-red w-full"><Save size={16} />{t('submit')}</button></form>);
}
