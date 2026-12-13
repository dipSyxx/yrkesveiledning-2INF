import { useReducedMotion, type Variants } from 'motion/react';

export const easing = [0.25, 0.5, 0.4, 1] as const;

const rise: Variants = {
  before: { opacity: 0.55, transform: 'translateY(10px)' },
  shown: (delay = 0) => ({
    opacity: 1,
    transform: 'translateY(0px)',
    transition: { duration: 0.5, ease: [0.32, 0.12, 0.2, 1], delay },
  }),
};

const fade: Variants = {
  before: { opacity: 0.74 },
  shown: (delay = 0) => ({
    opacity: 1,
    transition: { duration: 0.32, ease: easing, delay },
  }),
};

export function useEntrances() {
  const reducedMotion = useReducedMotion();
  const initial = reducedMotion ? false : 'before';

  return {
    reducedMotion,
    entrance: {
      'data-entrance': '',
      variants: rise,
      initial,
      animate: 'shown',
    },
    inView: {
      'data-entrance': '',
      variants: fade,
      initial,
      whileInView: 'shown',
      viewport: { once: true, amount: 0.15 },
    },
  } as const;
}
