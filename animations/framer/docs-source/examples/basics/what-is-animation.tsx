"use client";

import { motion } from "motion/react";
import { useState } from "react";

export default function SnapVsMove() {
  const [moved, setMoved] = useState(false);
  const x = moved ? 180 : 0;

  return (
    <div className="w-72 space-y-5">
      <p className="text-sm text-slate-500">No animation: the box jumps</p>
      <div className="size-14 rounded-xl bg-slate-400" style={{ transform: `translateX(${x}px)` }} />

      <p className="text-sm text-slate-500">With Motion: the box travels</p>
      <motion.div className="size-14 rounded-xl bg-emerald-600" animate={{ x }} />

      <button
        onClick={() => setMoved(!moved)}
        className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white"
      >
        Move both boxes
      </button>
    </div>
  );
}
