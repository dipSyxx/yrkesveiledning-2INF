import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { PrimaryNavigation } from './PrimaryNavigation';

export function SiteHeader() {
  const headerRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    const root = document.documentElement;
    const updateHeight = () =>
      root.style.setProperty('--header-height', `${header.offsetHeight}px`);
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(header);
    return () => {
      observer.disconnect();
      root.style.removeProperty('--header-height');
    };
  }, []);

  return (
    <>
      <a className="skip-link" href="#main">
        Hopp til innhold
      </a>
      <header className="site-header" ref={headerRef}>
        <div className="wrap header-inner">
          <Link className="brand" to="/">
            <img
              src="/brand/hamar-katedralskole.svg"
              alt="Hamar katedralskole"
              width="176"
              height="62"
            />
            <span className="brand-title">Karriereveiledning</span>
          </Link>
          <PrimaryNavigation />
        </div>
      </header>
    </>
  );
}
