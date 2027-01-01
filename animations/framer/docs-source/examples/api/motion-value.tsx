"use client";

import { motion, useMotionValue, useTransform } from "motion/react";

export default function DragToColor() {
  const x = useMotionValue(0);

  // Read x, give back something else.
  const backgroundColor = useTransform(x, [-120, 0, 120], ["#e11d48", "#475569", "#059669"]);
  const rotate = useTransform(x, [-120, 120], [-25, 25]);
  const label = useTransform(() => `x is ${Math.round(x.get())}`);

  return (
    <div className="flex flex-col items-center gap-6">
      <motion.div
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.6}
        style={{ x, rotate, backgroundColor }}
        className="grid h-36 w-28 cursor-grab touch-pan-y place-items-center rounded-2xl text-white active:cursor-grabbing"
      >
        Drag me
      </motion.div>
      <motion.p className="text-sm text-slate-500">{label}</motion.p>
    </div>
  );
}
