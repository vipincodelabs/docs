"use client";

import { motion, useScroll, useSpring, useTransform, useVelocity } from "motion/react";

export default function SkewOnScroll() {
  const { scrollY } = useScroll();
  const speed = useVelocity(scrollY); // pixels per second
  const smoothSpeed = useSpring(speed, { stiffness: 300, damping: 50 });
  const skewY = useTransform(smoothSpeed, [-2500, 2500], [-8, 8]); // clamped by default

  return (
    <main className="mx-auto max-w-sm space-y-6 px-6 py-10">
      <p className="text-center text-slate-500">Scroll slowly, then fast</p>
      {Array.from({ length: 10 }, (_, i) => (
        <motion.div
          key={i}
          style={{ skewY }}
          className="grid h-32 place-items-center rounded-2xl bg-emerald-700 text-3xl text-white"
        >
          {i + 1}
        </motion.div>
      ))}
    </main>
  );
}
