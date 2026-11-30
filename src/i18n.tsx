import { createContext, useContext, useState, type ReactNode } from 'react';
export type Lang = 'en' | 'ta';
const D: Record<string, { en: string; ta: string }> = {
  dashboard: { en: 'Dashboard', ta: 'முகப்பு' }, report: { en: 'Report Emergency', ta: 'அவசரநிலை புகார்' },
  myReports: { en: 'My Reports', ta: 'என் புகார்கள்' }, settings: { en: 'Settings', ta: 'அமைப்புகள்' },
  logout: { en: 'Log out', ta: 'வெளியேறு' }, online: { en: 'Online', ta: 'இணைப்பில்' }, offline: { en: 'Offline', ta: 'இணைப்பு இல்லை' },
  pending: { en: 'pending sync', ta: 'ஒத்திசைவு நிலுவை' }, hotline: { en: 'Emergency hotline: India 112', ta: 'அவசர உதவி: இந்தியா 112' },
  tagline: { en: 'When Networks Fail, Help Must Continue.', ta: 'இணையம் தடைபடும்போதும் உதவி தொடர வேண்டும்.' },
  submit: { en: 'Save report', ta: 'புகாரைச் சேமி' }, classify: { en: 'AI suggest', ta: 'AI பரிந்துரை' },
  language: { en: 'Language', ta: 'மொழி' }, login: { en: 'Log in', ta: 'உள்நுழை' }, register: { en: 'Create account', ta: 'கணக்கு உருவாக்கு' },
};
const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: (k: string) => string }>(null!);
export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, set] = useState<Lang>((localStorage.getItem('cc-lang') as Lang) || 'en');
  const setLang = (l: Lang) => { localStorage.setItem('cc-lang', l); set(l); };
  return <Ctx.Provider value={{ lang, setLang, t: k => D[k]?.[lang] ?? k }}>{children}</Ctx.Provider>;
}
export const useLang = () => useContext(Ctx);
