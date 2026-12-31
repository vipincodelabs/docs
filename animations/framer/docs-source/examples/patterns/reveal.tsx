"use client";

import { motion, type HTMLMotionProps } from "motion/react";

type Direction = "up" | "down" | "left" | "right" | "none";

const offset: Record<Direction, { x?: number; y?: number }> = {
  up: { y: 28 },
  down: { y: -28 },
  left: { x: 28 },
  right: { x: -28 },
  none: {},
};

type RevealProps = HTMLMotionProps<"div"> & { from?: Direction; delay?: number };

export function Reveal({ from = "up", delay = 0, ...props }: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, ...offset[from] }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
      {...props} // children, className, and any override
    />
  );
}

export default function RevealExample() {
  return (
    <div className="grid w-full max-w-md gap-3 text-emerald-950">
      <Reveal className="rounded-xl bg-emerald-100 p-6">Default: from below</Reveal>
      <Reveal from="left" delay={0.1} className="rounded-xl bg-emerald-200 p-6">Slides to the left</Reveal>
      <Reveal from="none" delay={0.2} className="rounded-xl bg-emerald-300 p-6">Only a fade</Reveal>
    </div>
  );
}
