import { useEffect, useState } from 'react';
import { LangProvider, useLang } from './i18n.jsx';
import StudentPage from './pages/StudentPage.jsx';
import StaffPage from './pages/StaffPage.jsx';
import Logo from './Logo.jsx';

// Five themes; the first visit opens on Glass, then the choice is remembered.
const THEMES = ['glass', 'ink', 'graphite', 'nile', 'marker'];
function useTheme() {
  const [theme, setTheme] = useState(() => {
    try { const s = localStorage.getItem('theme'); if (THEMES.includes(s)) return s; } catch { /* ignore */ }
    return 'glass';
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('theme', theme); } catch { /* private mode: ignore */ }
  }, [theme]);
  return [theme, setTheme];
}

// Two areas in one app: the public student page (#/) and the staff console (#/staff). The language switch is always visible.
function useHash() {
  const [hash, setHash] = useState(window.location.hash);
  useEffect(() => {
    const on = () => setHash(window.location.hash);
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return hash;
}
function Shell() {
  const { t, lang, setLang } = useLang();
  const staff = useHash().startsWith('#/staff');
  const [theme, setTheme] = useTheme();
  return (
    <>
      <header>
        <a className="brand" href="#/">
          <Logo />
          <span className="brand-text"><b>Natiga <span lang="ar">نتيجة</span></b><small>{t('tagline')}</small></span>
        </a>
        <nav>
          <label className="theme-pick"><span>{t('themeLabel')}</span>
            <select value={theme} onChange={(e) => setTheme(e.target.value)}>
              {THEMES.map((id) => <option key={id} value={id}>{t(`theme_${id}`)}</option>)}
            </select>
          </label>
          <a href={staff ? '#/' : '#/staff'}>{staff ? t('studentLink') : t('staffLink')}</a>
          <button type="button" className="ghost" onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}>{t('otherLanguage')}</button>
        </nav>
      </header>
      {staff ? <StaffPage /> : <StudentPage />}
    </>
  );
}
export default function App() { return <LangProvider><Shell /></LangProvider>; }
