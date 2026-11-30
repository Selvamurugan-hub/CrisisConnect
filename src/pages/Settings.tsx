import { useLang } from '../i18n'; import { useCloudOptIn } from '../hooks'; import { useAuth } from '../auth';
export default function Settings() {
  const { lang, setLang, t } = useLang(); const [cloud, setCloud] = useCloudOptIn(); const { user } = useAuth();
  return (<div className="card mx-auto max-w-xl space-y-5"><h1 className="text-2xl font-bold">{t('settings')}</h1><p className="text-sm text-slate-500">{user?.email}</p>
    <div><label className="label">{t('language')}</label><select className="input" value={lang} onChange={e => setLang(e.target.value as 'en' | 'ta')}><option value="en">English</option><option value="ta">தமிழ்</option></select></div>
    <label className="flex items-start gap-3 text-sm"><input type="checkbox" className="mt-1" checked={cloud} onChange={e => setCloud(e.target.checked)} />
      <span><b>Allow cloud AI fallback</b><br />If on-device AI is unavailable, report text may be sent to Gemini via Firebase. Off by default.</span></label></div>);
}
