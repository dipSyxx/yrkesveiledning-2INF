import { ArrowRight, Menu, X } from 'lucide-react';
import type { Variants } from 'motion/react';
import * as m from 'motion/react-m';
import { useEffect, useEffectEvent, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { easing } from './motion';

const links = [
  { to: '/', label: 'Forside' },
  { to: '/ressurser', label: 'Ressurser' },
  { to: '/veiledning', label: 'Be om veiledning' },
];

const mobileQuery = '(width < 691px)';
const reducedMotionQuery = '(prefers-reduced-motion: reduce)';
const entering = { duration: 0.24, ease: easing };
const exiting = { duration: 0.18, ease: easing };
const panel: Variants = {
  open: { x: '0%', transition: entering },
  closed: { x: '100%', transition: exiting },
};
const shade: Variants = {
  open: { opacity: 1, transition: entering },
  closed: { opacity: 0, transition: exiting },
};
const item: Variants = {
  open: (index: number) => ({
    opacity: 1,
    x: 0,
    transition: { duration: 0.18, delay: 0.04 + index * 0.025, ease: easing },
  }),
  closed: { opacity: 0.78, x: 7, transition: { duration: 0.12, ease: easing } },
};

type CloseAction = 'trigger' | 'main' | 'desktop' | { to: string };

export function PrimaryNavigation() {
  const id = useId();
  const desktop = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const lastLink = useRef<HTMLAnchorElement>(null);
  const pendingClose = useRef<CloseAction | null>(null);
  const [phase, setPhase] = useState<'closed' | 'open' | 'closing'>('closed');
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia(reducedMotionQuery).matches);
  const location = useLocation();
  const navigate = useNavigate();
  const animation = reducedMotion ? undefined : phase === 'open' ? 'open' : 'closed';

  function finishClose() {
    const action = pendingClose.current;
    if (!action || !dialog.current?.open) return;

    pendingClose.current = null;
    dialog.current.close();
    setPhase('closed');

    if (action === 'trigger') {
      trigger.current?.focus({ preventScroll: true });
    } else if (action === 'desktop') {
      const activeLink = desktop.current?.querySelector<HTMLElement>('[aria-current="page"]');
      (activeLink ?? desktop.current?.querySelector('a'))?.focus({ preventScroll: true });
    } else {
      document.getElementById('main')?.focus({ preventScroll: true });
      if (typeof action === 'object') {
        navigate(action.to, { replace: action.to === location.pathname + location.search + location.hash });
      }
    }
  }

  function startClose(action: CloseAction) {
    if (!dialog.current?.open || pendingClose.current) return;
    pendingClose.current = action;
    if (reducedMotion || window.matchMedia(reducedMotionQuery).matches) finishClose();
    else setPhase('closing');
  }

  const closeAfterNavigation = useEffectEvent(() => {
    if (pendingClose.current) pendingClose.current = 'main';
    else startClose('main');
  });

  useLayoutEffect(() => {
    closeAfterNavigation();
  }, [location.key]);

  const closeAtDesktop = useEffectEvent(() => {
    if (!dialog.current?.open) return;
    pendingClose.current = 'desktop';
    finishClose();
  });

  const updateMotionPreference = useEffectEvent((reduce: boolean) => {
    setReducedMotion(reduce);
    if (reduce) finishClose();
  });

  useEffect(() => {
    const media = window.matchMedia(mobileQuery);
    const motionPreference = window.matchMedia(reducedMotionQuery);
    function onBreakpointChange(event: MediaQueryListEvent) {
      if (!event.matches) closeAtDesktop();
    }
    function onMotionChange(event: MediaQueryListEvent) {
      updateMotionPreference(event.matches);
    }
    media.addEventListener('change', onBreakpointChange);
    motionPreference.addEventListener('change', onMotionChange);
    return () => {
      media.removeEventListener('change', onBreakpointChange);
      motionPreference.removeEventListener('change', onMotionChange);
    };
  }, []);

  function openMenu() {
    if (!dialog.current || dialog.current.open) return;
    dialog.current.showModal();
    setPhase('open');
  }

  function followLink(event: MouseEvent<HTMLAnchorElement>, to: string) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    startClose({ to });
  }

  function wrapTab(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== 'Tab' || event.altKey || event.ctrlKey || event.metaKey) return;
    const edge = event.shiftKey ? closeButton.current : lastLink.current;
    if (document.activeElement !== edge) return;
    event.preventDefault();
    (event.shiftKey ? lastLink.current : closeButton.current)?.focus();
  }

  return (
    <>
      <nav ref={desktop} className="desktop-nav" aria-label="Hovedmeny">
        {links.map(({ to, label }) => (
          <NavLink key={to} to={to} end={to === '/'} className={to === '/veiledning' ? 'button secondary nav-action' : undefined}>
            {label}
          </NavLink>
        ))}
      </nav>
      <button
        ref={trigger}
        className="button secondary mobile-menu-toggle"
        type="button"
        aria-label="Åpne meny"
        aria-haspopup="dialog"
        aria-expanded={phase !== 'closed'}
        aria-controls={id}
        onClick={openMenu}
      >
        <Menu size={20} aria-hidden="true" /> Meny
      </button>
      <dialog
        ref={dialog}
        id={id}
        className="mobile-menu-dialog"
        aria-labelledby={`${id}-title`}
        onKeyDown={wrapTab}
        onCancel={(event) => {
          event.preventDefault();
          startClose('trigger');
        }}
      >
        <m.div className="mobile-menu-shade" aria-hidden="true" initial={false} animate={animation} variants={shade} onClick={() => startClose('trigger')} />
        <m.div
          className="mobile-menu-panel"
          initial={false}
          animate={animation}
          variants={panel}
          onAnimationComplete={(target) => { if (target === 'closed') finishClose(); }}
        >
          <div className="mobile-menu-heading">
            <h2 id={`${id}-title`}>Meny</h2>
            <button ref={closeButton} className="button secondary mobile-menu-close" type="button" aria-label="Lukk meny" onClick={() => startClose('trigger')}>
              <X size={22} aria-hidden="true" />
            </button>
          </div>
          <nav aria-label="Hovedmeny">
            <ul className="mobile-menu-list">
              {links.map(({ to, label }, index) => (
                <m.li key={to} variants={item} custom={index}>
                  <NavLink
                    ref={index === links.length - 1 ? lastLink : undefined}
                    className="mobile-menu-link"
                    to={to}
                    end={to === '/'}
                    onClick={(event) => followLink(event, to)}
                  >
                    {label} <ArrowRight size={19} aria-hidden="true" />
                  </NavLink>
                </m.li>
              ))}
            </ul>
          </nav>
        </m.div>
      </dialog>
    </>
  );
}
