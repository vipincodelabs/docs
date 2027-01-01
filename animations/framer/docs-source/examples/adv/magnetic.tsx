"use client";

import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import type { PointerEvent, ReactNode } from "react";

const spring = { stiffness: 220, damping: 16, mass: 0.4 };

export function Magnetic({ children, strength = 0.35 }: { children: ReactNode; strength?: number }) {
  const pullX = useMotionValue(0);
  const pullY = useMotionValue(0);
  const x = useSpring(pullX, spring);
  const y = useSpring(pullY, spring);
  const labelX = useTransform(x, (v) => v * 0.4); // the label moves a little more
  const labelY = useTransform(y, (v) => v * 0.4);

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return;
    // Measure the outer box. It does not move, so there is no shaking.
    const box = event.currentTarget.getBoundingClientRect();
    pullX.set((event.clientX - box.left - box.width / 2) * strength);
    pullY.set((event.clientY - box.top - box.height / 2) * strength);
  }

  function reset() {
    pullX.set(0);
    pullY.set(0);
  }

  return (
    <div onPointerMove={onPointerMove} onPointerLeave={reset} className="inline-block p-6">
      <motion.button style={{ x, y }} className="rounded-full bg-slate-900 px-9 py-5 text-white">
        <motion.span style={{ x: labelX, y: labelY }} className="block">{children}</motion.span>
      </motion.button>
    </div>
  );
}

export default function MagneticExample() {
  return <Magnetic>Let’s talk</Magnetic>;
}
