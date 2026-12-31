"use client";

import { motion } from "motion/react";
import { useState } from "react";

export default function TweenVsSpring() {
  const [stiffness, setStiffness] = useState(200);
  const [damping, setDamping] = useState(12);
  const [on, setOn] = useState(false);
  const x = on ? 220 : 0;

  return (
    <div className="w-80 space-y-4 text-sm text-slate-600">
      <p>Tween (0.5 seconds, easeOut)</p>
      <motion.div
        className="size-12 rounded-xl bg-slate-500"
        animate={{ x }}
        transition={{ type: "tween", duration: 0.5, ease: "easeOut" }}
      />

      <p>Spring (stiffness {stiffness}, damping {damping})</p>
      <motion.div
        className="size-12 rounded-xl bg-emerald-600"
        animate={{ x }}
        transition={{ type: "spring", stiffness, damping }}
      />

      <label className="flex items-center gap-3">
        <span className="w-20">Stiffness</span>
        <input type="range" min={50} max={600} value={stiffness} onChange={(e) => setStiffness(+e.target.value)} />
      </label>
      <label className="flex items-center gap-3">
        <span className="w-20">Damping</span>
        <input type="range" min={5} max={50} value={damping} onChange={(e) => setDamping(+e.target.value)} />
      </label>

      <button onClick={() => setOn(!on)} className="rounded-lg bg-slate-900 px-4 py-2 text-white">
        Move
      </button>
    </div>
  );
}
