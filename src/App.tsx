import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './auth'; import { startAutoSync } from './sync/sync';
import { useEffect } from 'react';
import Layout from './components/Layout'; import Login from './pages/Login'; import Dashboard from './pages/Dashboard';
import Resources from './pages/Resources'; import Volunteers from './pages/Volunteers'; import Updates from './pages/Updates'; import Coordinator from './pages/Coordinator';
import Report from './pages/Report'; import MyReports from './pages/MyReports'; import Settings from './pages/Settings';
export default function App() {
  const { user, ready } = useAuth();
  useEffect(() => (user ? startAutoSync() : undefined), [user]);
  if (!ready) return <div className="p-8">Loading…</div>;
  if (!user) return <Login />;
  return (<BrowserRouter><Routes><Route element={<Layout />}><Route index element={<Dashboard />} /><Route path="report" element={<Report />} />
    <Route path="my-reports" element={<MyReports />} /><Route path="resources" element={<Resources />} /><Route path="volunteers" element={<Volunteers />} /><Route path="updates" element={<Updates />} /><Route path="coordinator" element={<Coordinator />} /><Route path="settings" element={<Settings />} /><Route path="*" element={<Navigate to="/" />} /></Route></Routes></BrowserRouter>);
}
