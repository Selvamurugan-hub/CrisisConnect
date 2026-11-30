import { NavLink, Outlet } from 'react-router-dom';
import { useState } from 'react';
import { LayoutDashboard, Siren, FileText, Settings, Package, Users, Megaphone, ShieldCheck, LogOut, Menu, X, Wifi, WifiOff, Phone, Bot } from 'lucide-react';
import { useLang } from '../i18n'; import { useAuth } from '../auth'; import { useOnline, useAiStatus, useReports } from '../hooks';
const AI_LABEL: Record<string, string> = { 'on-device-available': 'On-device AI available', 'on-device-loading': 'Local model loading',
  'cloud-available': 'Cloud AI available', offline: 'Offline mode', unavailable: 'AI unavailable' };
export default function Layout() {
  const { t } = useLang(); const { user, logout } = useAuth(); const online = useOnline(); const ai = useAiStatus();
  const { reports } = useReports(user?.uid); const pending = reports.filter(r => r.sync !== 'synced').length; const [open, setOpen] = useState(false);
  const nav = [['/', 'dashboard', LayoutDashboard], ['/report', 'report', Siren], ['/my-reports', 'myReports', FileText], ['/resources', 'Resources', Package], ['/volunteers', 'Volunteers', Users], ['/updates', 'Community Updates', Megaphone], ['/coordinator', 'Coordinator', ShieldCheck], ['/settings', 'settings', Settings]] as const;
  const side = (<div className="flex h-full flex-col bg-navy-900 p-5 text-slate-200">
    <div className="mb-8 flex items-center gap-2 text-xl font-bold text-white"><Siren className="text-red-500" /> CrisisConnect</div>
    <nav className="flex-1 space-y-1">{nav.map(([to, k, Icon]) => <NavLink key={to} to={to} end={to === '/'} onClick={() => setOpen(false)}
      className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${isActive ? 'bg-red-600 text-white' : 'hover:bg-navy-800'}`}><Icon size={18} />{t(k)}</NavLink>)}</nav>
    <div className="space-y-2 rounded-xl bg-navy-800 p-3 text-xs">
      <div className={`flex items-center gap-2 font-semibold ${online ? 'text-green-400' : 'text-amber-400'}`}>{online ? <Wifi size={14} /> : <WifiOff size={14} />}{online ? t('online') : t('offline')}</div>
      <div>{pending} {t('pending')}</div><div className="flex items-center gap-2"><Bot size={14} />{AI_LABEL[ai]}</div>
      <div className="flex items-center gap-2 text-red-300"><Phone size={14} />{t('hotline')}</div></div>
    <button onClick={() => void logout()} className="mt-3 flex items-center gap-2 text-sm hover:text-white"><LogOut size={16} />{t('logout')}</button></div>);
  return (<div className="min-h-screen lg:flex">
    <aside className="fixed inset-y-0 hidden w-64 lg:block">{side}</aside>
    <div className="flex items-center justify-between bg-navy-900 p-3 text-white lg:hidden"><b>CrisisConnect</b><button aria-label="Menu" onClick={() => setOpen(true)}><Menu /></button></div>
    {open && <div className="fixed inset-0 z-50 flex"><div className="w-64">{side}</div><div className="flex-1 bg-black/50" onClick={() => setOpen(false)}><X className="m-3 text-white" /></div></div>}
    <main className="w-full p-4 sm:p-6 lg:ml-64"><Outlet /></main></div>);
}
