import { createRoot } from 'react-dom/client';
import './index.css';
import { LangProvider } from './i18n';
const root = createRoot(document.getElementById('root')!);
if (!import.meta.env.VITE_FIREBASE_API_KEY) {
  root.render(<div className="mx-auto max-w-lg p-8"><h1 className="text-xl font-bold">Firebase is not configured</h1>
    <p className="mt-2">Copy <code>.env.example</code> to <code>.env</code> and fill in your Firebase values, then restart <code>npm run dev</code>.</p></div>);
} else {
  Promise.all([import('./App'), import('./auth')]).then(([{ default: App }, { AuthProvider }]) =>
    root.render(<LangProvider><AuthProvider><App /></AuthProvider></LangProvider>));
}
