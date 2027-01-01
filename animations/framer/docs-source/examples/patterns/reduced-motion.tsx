"use client";

import { MotionConfig, motion } from "motion/react";
import { useState } from "react";

export default function ReducedMotionPreview() {
  const [reduced, setReduced] = useState(false);
  const [open, setOpen] = useState(false);

  return (
    // In a real app, use reducedMotion="user". Here a checkbox lets you test it.
    <MotionConfig reducedMotion={reduced ? "always" : "never"}>
      <div className="w-72 space-y-6">
        <label className="flex gap-2 text-sm">
          <input type="checkbox" checked={reduced} onChange={(e) => setReduced(e.target.checked)} />
          I prefer reduced motion
        </label>
        <motion.div
          animate={{ x: open ? 180 : 0, rotate: open ? 180 : 0, opacity: open ? 1 : 0.4 }}
          transition={{ duration: 0.8 }}
          className="size-20 rounded-2xl bg-emerald-600"
        />
        <button onClick={() => setOpen(!open)} className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white">Animate</button>
      </div>
    </MotionConfig>
  );
}
