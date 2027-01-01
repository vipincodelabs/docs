import { stagger, type Variants } from "motion/react";

export const ease = {
  out: [0.22, 1, 0.36, 1],
  inOut: [0.76, 0, 0.24, 1],
} as const;

export const time = { fast: 0.2, base: 0.45, slow: 0.8 } as const;

export const list: Variants = {
  hidden: {},
  show: { transition: { delayChildren: stagger(0.08) } },
};

export const rise: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: time.slow, ease: ease.out } },
};
