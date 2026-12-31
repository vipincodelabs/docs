"use client";

import { animate, motion, stagger, useInView, useMotionValue, useReducedMotion, useTransform, type HTMLMotionProps, type MotionValue, type Variants } from "motion/react";
import { useEffect, useRef } from "react";

// #region tokens
export const ease = {
  out: [0.22, 1, 0.36, 1],
  inOut: [0.76, 0, 0.24, 1],
} as const;

export const time = { fast: 0.2, base: 0.45, slow: 0.8 } as const;

export const spring = {
  snappy: { type: "spring", stiffness: 420, damping: 34 },
  soft: { type: "spring", stiffness: 180, damping: 24 },
} as const;
// #endregion

// #region group
const group: Variants = {
  hidden: {},
  show: { transition: { delayChildren: stagger(0.08) } },
};

export const rise: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: time.slow, ease: ease.out } },
};

/** Starts its <Item> children one by one when it enters the screen. */
export function Group(props: HTMLMotionProps<"div">) {
  return <motion.div variants={group} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.25 }} {...props} />;
}

export function Item(props: HTMLMotionProps<"div">) {
  return <motion.div variants={rise} {...props} />;
}
// #endregion

// #region lines
const lineUp: Variants = {
  hidden: { y: "140%" },
  show: (delay: number) => ({ y: 0, transition: { duration: 0.9, delay, ease: ease.out } }),
};

/** Reveals each line of a heading from behind a mask. */
export function Lines({ lines, delay = 0 }: { lines: string[]; delay?: number }) {
  return (
    // Watch this parent. The hidden lines are fully clipped, so they never count as "in view".
    <motion.span className="block" initial="hidden" whileInView="show" viewport={{ once: true }}>
      {lines.map((line, i) => (
        <span key={line} className="-mx-[0.06em] -mb-[0.22em] block overflow-hidden px-[0.06em] pb-[0.22em]">
          <motion.span className="block" variants={lineUp} custom={delay + i * 0.1}>
            {line}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}
// #endregion

// #region scroll
/** Like useTransform, but it stays at `rest` for people who prefer reduced motion. */
export function useScrollMove<T extends string | number>(progress: MotionValue<number>, input: number[], output: T[], rest: T = output[0]) {
  const reduce = useReducedMotion();
  return useTransform(progress, input, reduce ? output.map(() => rest) : output);
}
// #endregion

// #region counter
export function Counter({ to, prefix = "", suffix = "" }: { to: number; prefix?: string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const value = useMotionValue(0);
  const format = (n: number) => prefix + Math.round(n).toLocaleString("en-US") + suffix;
  const text = useTransform(() => format(value.get()));

  useEffect(() => {
    if (!isInView) return;
    const controls = animate(value, to, { duration: reduce ? 0 : 1.2, ease: "easeOut" });
    return () => controls.stop();
  }, [isInView, reduce, to, value]);

  return (
    <span ref={ref}>
      <span className="sr-only">{format(to)}</span>
      <motion.span aria-hidden className="tabular-nums">{text}</motion.span>
    </span>
  );
}
// #endregion
