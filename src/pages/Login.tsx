import { useState, type FormEvent } from 'react';
import { Siren } from 'lucide-react';
import { useAuth } from '../auth'; import { useLang } from '../i18n';
export default function Login() {
  const { login, register } = useAuth(); const { t } = useLang();
  const [mode, setMode] = useState<'login' | 'register'>('login'); const [email, setEmail] = useState(''); const [pw, setPw] = useState('');
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const go = async (e: FormEvent) => {
    e.preventDefault(); setErr('');
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErr('Enter a valid email.');
    if (pw.length < 6) return setErr('Password must be at least 6 characters.');
    setBusy(true);
    try { await (mode === 'login' ? login(email, pw) : register(email, pw)); } catch (x) { setErr((x as Error).message); } finally { setBusy(false); }
  };
  return (<div className="grid min-h-screen place-items-center bg-gradient-to-br from-navy-900 to-navy-800 p-4">
    <form onSubmit={go} className="card w-full max-w-sm space-y-4">
      <div className="flex items-center gap-2 text-xl font-bold"><Siren className="text-red-600" /> CrisisConnect</div>
      <p className="text-sm text-slate-500">{t('tagline')}</p>
      <div><label className="label">Email</label><input className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} /></div>
      <div><label className="label">Password</label><input className="input" type="password" value={pw} onChange={e => setPw(e.target.value)} /></div>
      {err && <p className="text-sm text-red-600">{err}</p>}
      <button className="btn-red w-full" disabled={busy}>{mode === 'login' ? t('login') : t('register')}</button>
      <button type="button" className="w-full text-sm text-blue-600" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
        {mode === 'login' ? t('register') : t('login')}</button></form></div>);
}
