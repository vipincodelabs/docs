"use client";

import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useEffect, useRef } from "react";

type CounterProps = { to: number; suffix?: string; duration?: number };

export function Counter({ to, suffix = "", duration = 1.6 }: CounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const count = useMotionValue(0);
  const text = useTransform(() => Math.round(count.get()).toLocaleString("en-US") + suffix);

  useEffect(() => {
    if (!isInView) return;
    const controls = animate(count, to, { duration: reduce ? 0 : duration, ease: "easeOut" });
    return () => controls.stop();
  }, [isInView, count, to, duration, reduce]);

  return (
    <span ref={ref}>
      <span className="sr-only">{to.toLocaleString("en-US") + suffix}</span>
      <motion.span aria-hidden className="tabular-nums">{text}</motion.span>
    </span>
  );
}

export default function Stats() {
  return (
    <dl className="flex gap-12 text-center">
      <div>
        <dd className="text-4xl font-semibold"><Counter to={12500} suffix="+" /></dd>
        <dt className="text-sm text-slate-500">teams</dt>
      </div>
      <div>
        <dd className="text-4xl font-semibold"><Counter to={99} suffix="%" /></dd>
        <dt className="text-sm text-slate-500">uptime</dt>
      </div>
    </dl>
  );
}
