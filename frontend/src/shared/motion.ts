import { useReducedMotion, type Variants } from 'motion/react';

export const easing = [0.25, 0.5, 0.4, 1] as const;

const rise: Variants = {
  before: { opacity: 0.76, y: 8 },
  shown: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.34, ease: easing, delay },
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
