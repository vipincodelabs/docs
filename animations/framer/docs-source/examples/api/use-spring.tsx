"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import type { PointerEvent } from "react";

export default function SpringFollower() {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const smoothX = useSpring(x, { stiffness: 180, damping: 18 });
  const smoothY = useSpring(y, { stiffness: 180, damping: 18 });

  function handleMove(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    x.set(event.clientX - box.left);
    y.set(event.clientY - box.top);
  }

  return (
    <div onPointerMove={handleMove} className="relative h-64 w-full max-w-md overflow-hidden rounded-2xl bg-slate-100">
      <p className="absolute inset-0 grid place-items-center text-sm text-slate-500">Move your pointer here</p>
      <motion.div style={{ x, y }} className="absolute -left-1.5 -top-1.5 size-3 rounded-full bg-slate-900" />
      <motion.div
        style={{ x: smoothX, y: smoothY }}
        className="absolute -left-6 -top-6 size-12 rounded-full border-2 border-emerald-600"
      />
    </div>
  );
}
