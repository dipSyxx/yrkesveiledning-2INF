import { ArrowRight, Menu, X } from 'lucide-react';
import type { Variants } from 'motion/react';
import * as m from 'motion/react-m';
import { NavLink } from 'react-router-dom';
import { easing } from '../shared/motion';
import { useMobileMenu } from './useMobileMenu';

const links = [
  { to: '/', label: 'Forside' },
  { to: '/ressurser', label: 'Ressurser' },
  { to: '/veiledning', label: 'Be om veiledning' },
];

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

export function PrimaryNavigation() {
  const menu = useMobileMenu();

  return (
    <>
      <nav ref={menu.desktop} className="desktop-nav" aria-label="Hovedmeny">
        {links.map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={to === '/veiledning' ? 'button secondary nav-action' : undefined}
          >
            {label}
          </NavLink>
        ))}
      </nav>
      <button
        {...menu.triggerProps}
        className="button secondary mobile-menu-toggle"
        type="button"
        aria-label="Åpne meny"
      >
        <Menu size={20} aria-hidden="true" /> Meny
      </button>
      <dialog {...menu.dialogProps} className="mobile-menu-dialog">
        <m.div
          className="mobile-menu-shade"
          aria-hidden="true"
          initial={false}
          animate={menu.animation}
          variants={shade}
          onClick={menu.dismiss}
        />
        <m.div
          className="mobile-menu-panel"
          initial={false}
          animate={menu.animation}
          variants={panel}
          onAnimationComplete={(target) => {
            if (target === 'closed') menu.finishClose();
          }}
        >
          <div className="mobile-menu-heading">
            <h2 id={menu.titleId}>Meny</h2>
            <button
              {...menu.closeButtonProps}
              className="button secondary mobile-menu-close"
              type="button"
              aria-label="Lukk meny"
            >
              <X size={22} aria-hidden="true" />
            </button>
          </div>
          <nav aria-label="Hovedmeny">
            <ul className="mobile-menu-list">
              {links.map(({ to, label }, index) => (
                <m.li key={to} variants={item} custom={index}>
                  <NavLink
                    {...menu.linkProps(to, index === links.length - 1)}
                    className="mobile-menu-link"
                    to={to}
                    end={to === '/'}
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
