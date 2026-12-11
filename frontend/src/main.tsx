import '@fontsource-variable/dm-sans';
import '@fontsource-variable/newsreader';
import '@fontsource-variable/newsreader/wght-italic.css';
import { LockKeyhole } from 'lucide-react';
import { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { AdvisorOffice } from './AdvisorOffice';
import { Home, Resources } from './Home';
import { RequestForm } from './RequestForm';
import { schoolPage } from './content';
import './style.css';

const titles: Record<string, string> = {
  '/': 'Karriereveiledning', '/ressurser': 'Ressurser',
  '/veiledning': 'Be om veiledning', '/admin/foresporsler': 'Rådgiveroversikt',
};

function App() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    document.title = `${titles[pathname] || 'Siden finnes ikke'} | Katta`;
    const anchor = hash.slice(1);
    if (anchor) {
      document.getElementById(anchor)?.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return (
    <>
      <a className="skip-link" href="#main">Hopp til innhold</a>
      <header className="site-header">
        <div className="wrap header-inner">
          <Link className="brand" to="/">
            <img src="/brand/hamar-katedralskole.svg" alt="Hamar katedralskole" width="176" height="62" />
            <span className="brand-title">Karriereveiledning</span>
          </Link>
          <nav aria-label="Hovedmeny">
            <NavLink to="/" end>Forside</NavLink>
            <NavLink to="/ressurser">Ressurser</NavLink>
            <NavLink to="/veiledning">Be om veiledning</NavLink>
          </nav>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/ressurser" element={<Resources />} />
          <Route path="/veiledning" element={<RequestForm />} />
          <Route path="/admin/foresporsler" element={<AdvisorOffice />} />
          <Route path="*" element={<section className="page wrap"><h1>Siden finnes ikke</h1><Link className="text-link" to="/">Gå til forsiden</Link></section>} />
        </Routes>
      </main>
      <footer className="site-footer">
        <div className="wrap footer-inner">
          <span>Skoleprosjekt av Yurii Linetskyi</span>
          <div>
            <a href={schoolPage}>Skolens rådgivningsside</a>
            <Link to="/admin/foresporsler"><LockKeyhole size={16} /> Rådgiverinnlogging</Link>
          </div>
        </div>
      </footer>
    </>
  );
}

createRoot(document.getElementById('root')!).render(<BrowserRouter><App /></BrowserRouter>);
