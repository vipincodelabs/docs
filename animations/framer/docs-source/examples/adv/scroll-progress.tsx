"use client";

import { motion, useScroll, useSpring } from "motion/react";

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });

  return (
    <motion.div
      aria-hidden
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-50 h-1.5 origin-left bg-emerald-600"
    />
  );
}

export default function Article() {
  return (
    <main className="mx-auto max-w-md space-y-6 px-6 py-16 text-slate-600">
      <ScrollProgress />
      <h1 className="text-3xl font-semibold text-slate-900">A long article</h1>
      {Array.from({ length: 12 }, (_, i) => (
        <p key={i}>
          Reading gets easier when you know how much is left. The bar at the top gives that answer without any words.
        </p>
      ))}
    </main>
  );
}
