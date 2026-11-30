import { Link } from 'react-router-dom';
import { Siren, AlertTriangle, Waves } from 'lucide-react';
import { motion } from 'framer-motion';
import EmergencyMap from '../components/EmergencyMap'; import { useAuth } from '../auth'; import { useReports, useOnline, useAiStatus } from '../hooks';
import { demoResources, demoUpdates, DEMO_LABEL } from '../data/demo'; import { useLang } from '../i18n';
const Demo = () => <span className="ml-2 rounded bg-amber-300 px-1.5 text-[10px] font-bold">DEMO</span>;
export default function Dashboard() {
  const { user } = useAuth(); const { t } = useLang(); const { reports } = useReports(user?.uid); const online = useOnline(); const ai = useAiStatus();
  const pending = reports.filter(r => r.sync !== 'synced').length;
  return (<div className="space-y-5">
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-900 via-blue-900 to-sky-700 p-8 text-white">
      <Waves className="absolute -right-4 -top-4 h-48 w-48 opacity-10" /><h1 className="text-3xl font-bold">CrisisConnect</h1><p className="mt-1 text-sky-100">{t('tagline')}</p>
      <Link to="/report" className="btn-red mt-5"><Siren size={18} />{t('report')}</Link></motion.div>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {[['My reports', reports.length], ['Pending sync', pending], ['Connection', online ? t('online') : t('offline')], ['AI', ai.replace(/-/g, ' ')]].map(([k, v]) =>
        <div key={k} className="card"><p className="label">{k}</p><p className="text-2xl font-bold capitalize">{v}</p></div>)}</div>
    <div className="grid gap-5 lg:grid-cols-3">
      <div className="card lg:col-span-2"><h2 className="mb-3 font-bold">Emergency map</h2><EmergencyMap /></div>
      <div className="space-y-5"><div className="card border-l-4 border-red-600"><h2 className="flex items-center gap-2 font-bold text-red-700"><AlertTriangle size={18} />Alert<Demo /></h2>
        <p className="mt-2 text-sm">Sample flood alert for layout preview only. {DEMO_LABEL}.</p></div>
        <div className="card"><h2 className="font-bold">Resources<Demo /></h2>{demoResources.map(r => <p key={r.name} className="mt-2 text-sm"><b>{r.qty}</b> {r.name}<br /><span className="text-xs text-slate-500">{r.where}</span></p>)}</div></div></div>
    <div className="grid gap-5 md:grid-cols-2">
      <div className="card"><h2 className="font-bold">Recent reports</h2>{reports.slice(0, 4).map(r => <p key={r.id} className="mt-2 text-sm capitalize">{r.category} — {r.location} <span className="text-xs text-slate-500">({r.sync})</span></p>)}{!reports.length && <p className="mt-2 text-sm text-slate-500">None yet.</p>}</div>
      <div className="card"><h2 className="font-bold">Community updates<Demo /></h2>{demoUpdates.map(u => <p key={u.title} className="mt-2 text-sm">{u.title}</p>)}</div></div></div>);
}
