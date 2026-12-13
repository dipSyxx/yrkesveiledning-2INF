import { useEffectEvent, useLayoutEffect } from 'react';
import { Route, Routes, useLocation, useNavigationType } from 'react-router-dom';
import { Toaster } from 'sonner';
import { SiteFooter } from '../layout/SiteFooter';
import { SiteHeader } from '../layout/SiteHeader';
import { AdvisorOfficePage } from '../pages/AdvisorOfficePage';
import { HomePage } from '../pages/HomePage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { RequestPage } from '../pages/RequestPage';
import { ResourcesPage } from '../pages/ResourcesPage';

const pages = [
  { path: '/', title: 'Karriereveiledning', Component: HomePage },
  { path: '/ressurser', title: 'Ressurser', Component: ResourcesPage },
  { path: '/veiledning', title: 'Be om veiledning', Component: RequestPage },
  { path: '/admin/foresporsler', title: 'Rådgiveroversikt', Component: AdvisorOfficePage },
];

export function App() {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();
  const isPushNavigation = useEffectEvent(() => navigationType === 'PUSH');

  useLayoutEffect(() => {
    const page = pages.find((page) => page.path === pathname);
    document.title = `${page?.title ?? 'Siden finnes ikke'} | Katta`;
    const anchor = hash.slice(1);
    if (anchor) {
      const target = document.getElementById(anchor);
      const openAdvisorDirectory = anchor === 'radgivere' && isPushNavigation();
      const smooth =
        openAdvisorDirectory && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (openAdvisorDirectory) target?.focus({ preventScroll: true });
      target?.scrollIntoView({ behavior: smooth ? 'smooth' : 'instant' });
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return (
    <>
      <SiteHeader />
      <main id="main" tabIndex={-1}>
        <Routes key={pathname}>
          {pages.map(({ path, Component }) => (
            <Route key={path} path={path} Component={Component} />
          ))}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <SiteFooter />
      <Toaster
        className="notifications"
        containerAriaLabel="Varsler"
        position="bottom-right"
        offset={{ top: 'calc(var(--header-height) + 16px)' }}
        mobileOffset={{ top: 'calc(var(--header-height) + 12px)' }}
        closeButton
        richColors
        toastOptions={{ closeButtonAriaLabel: 'Lukk varsel' }}
      />
    </>
  );
}
