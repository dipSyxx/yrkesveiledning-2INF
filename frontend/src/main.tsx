import '@fontsource-variable/dm-sans';
import '@fontsource-variable/newsreader';
import '@fontsource-variable/newsreader/wght-italic.css';
import { LockKeyhole } from 'lucide-react';
import { LazyMotion, domAnimation } from 'motion/react';
import * as m from 'motion/react-m';
import { useEffectEvent, useLayoutEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, NavLink, Route, Routes, useLocation, useNavigationType } from 'react-router-dom';
import { AdvisorOffice } from './AdvisorOffice';
import { Home, Resources } from './Home';
import { RequestForm } from './RequestForm';
import { schoolPage } from './content';
import { useEntrances } from './motion';
import './style.css';

const titles: Record<string, string> = {
  '/': 'Karriereveiledning', '/ressurser': 'Ressurser',
  '/veiledning': 'Be om veiledning', '/admin/foresporsler': 'Rådgiveroversikt',
};

function App() {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();
  const isPushNavigation = useEffectEvent(() => navigationType === 'PUSH');
  const { entrance, inView } = useEntrances();
  const headerRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    const root = document.documentElement;
    const updateHeight = () => root.style.setProperty('--header-height', `${header.offsetHeight}px`);
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(header);
    return () => {
      observer.disconnect();
      root.style.removeProperty('--header-height');
    };
  }, []);

  useLayoutEffect(() => {
    document.title = `${titles[pathname] || 'Siden finnes ikke'} | Katta`;
    const anchor = hash.slice(1);
    if (anchor) {
      const target = document.getElementById(anchor);
      const openAdvisorDirectory = anchor === 'radgivere' && isPushNavigation();
      const smooth = openAdvisorDirectory && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (openAdvisorDirectory) target?.focus({ preventScroll: true });
      target?.scrollIntoView({ behavior: smooth ? 'smooth' : 'instant' });
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return (
    <>
      <a className="skip-link" href="#main">Hopp til innhold</a>
      <header className="site-header" ref={headerRef}>
        <div className="wrap header-inner">
          <Link className="brand" to="/">
            <img src="/brand/hamar-katedralskole.svg" alt="Hamar katedralskole" width="176" height="62" />
            <span className="brand-title">Karriereveiledning</span>
          </Link>
          <nav aria-label="Hovedmeny">
            <NavLink to="/" end>Forside</NavLink>
            <NavLink to="/ressurser">Ressurser</NavLink>
            <NavLink className="button secondary nav-action" to="/veiledning">Be om veiledning</NavLink>
          </nav>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        <Routes key={pathname}>
          <Route path="/" element={<Home />} />
          <Route path="/ressurser" element={<Resources />} />
          <Route path="/veiledning" element={<RequestForm />} />
          <Route path="/admin/foresporsler" element={<AdvisorOffice />} />
          <Route path="*" element={
            <m.section {...entrance} className="page wrap">
              <h1>Siden finnes ikke</h1>
              <Link className="text-link" to="/">Gå til forsiden</Link>
            </m.section>
          } />
        </Routes>
      </main>
      <footer className="site-footer">
        <m.div {...inView} className="wrap footer-inner">
          <span>Skoleprosjekt av Yurii Linetskyi</span>
          <div>
            <a href={schoolPage}>Skolens rådgivningsside</a>
            <Link to="/admin/foresporsler"><LockKeyhole size={16} /> Rådgiverinnlogging</Link>
          </div>
        </m.div>
      </footer>
    </>
  );
}

createRoot(document.getElementById('root')!).render(
  <LazyMotion features={domAnimation} strict>
    <BrowserRouter><App /></BrowserRouter>
  </LazyMotion>,
);
