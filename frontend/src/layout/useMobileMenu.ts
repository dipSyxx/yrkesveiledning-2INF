import {
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type SyntheticEvent,
} from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const mobileQuery = '(width < 691px)';
const reducedMotionQuery = '(prefers-reduced-motion: reduce)';

type CloseAction = 'trigger' | 'main' | 'desktop' | { to: string };

export function useMobileMenu() {
  const id = useId();
  const titleId = `${id}-title`;
  const desktop = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const lastLink = useRef<HTMLAnchorElement>(null);
  const pendingClose = useRef<CloseAction | null>(null);
  const [phase, setPhase] = useState<'closed' | 'open' | 'closing'>('closed');
  const [reducedMotion, setReducedMotion] = useState(
    () => window.matchMedia(reducedMotionQuery).matches,
  );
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
        navigate(action.to, {
          replace: action.to === location.pathname + location.search + location.hash,
        });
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
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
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

  function dismiss() {
    startClose('trigger');
  }

  return {
    desktop,
    titleId,
    triggerProps: {
      ref: trigger,
      'aria-haspopup': 'dialog' as const,
      'aria-expanded': phase !== 'closed',
      'aria-controls': id,
      onClick: openMenu,
    },
    dialogProps: {
      ref: dialog,
      id,
      'aria-labelledby': titleId,
      onKeyDown: wrapTab,
      onCancel(event: SyntheticEvent<HTMLDialogElement>) {
        event.preventDefault();
        dismiss();
      },
    },
    closeButtonProps: { ref: closeButton, onClick: dismiss },
    linkProps(to: string, last: boolean) {
      return {
        ref: last ? lastLink : undefined,
        onClick: (event: MouseEvent<HTMLAnchorElement>) => followLink(event, to),
      };
    },
    animation,
    dismiss,
    finishClose,
  };
}
