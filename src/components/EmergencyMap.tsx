import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { demoPoints, DEMO_LABEL } from '../data/demo';
const COLORS: Record<string, string> = { medical: '#dc2626', food: '#f59e0b', water: '#0ea5e9', shelter: '#16a34a', rescue: '#7c3aed' };
export default function EmergencyMap() {
  const el = useRef<HTMLDivElement>(null); const layer = useRef<L.LayerGroup>(); const [f, setF] = useState('all');
  useEffect(() => {
    const m = L.map(el.current!).setView([11.745, 79.775], 12);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap contributors' }).addTo(m);
    layer.current = L.layerGroup().addTo(m); (el.current as any)._m = m; return () => { m.remove(); };
  }, []);
  useEffect(() => {
    layer.current?.clearLayers();
    demoPoints.filter(p => f === 'all' || p.kind === f).forEach(p =>
      L.circleMarker([p.lat, p.lng], { radius: 9, color: '#fff', weight: 2, fillColor: COLORS[p.kind], fillOpacity: 1 })
        .bindPopup(`<b>${p.label}</b><br/>${DEMO_LABEL}`).addTo(layer.current!));
  }, [f]);
  return (<div>
    <div className="mb-2 flex flex-wrap gap-2">{['all', ...Object.keys(COLORS)].map(k =>
      <button key={k} onClick={() => setF(k)} className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${f === k ? 'bg-navy-800 text-white' : 'bg-slate-100'}`}>{k}</button>)}</div>
    <div className="relative"><div ref={el} className="z-0 h-72 rounded-xl" />
      <span className="absolute left-2 top-2 z-[400] rounded bg-amber-400 px-2 py-0.5 text-xs font-bold">DEMO DATA</span></div>
  </div>);
}
