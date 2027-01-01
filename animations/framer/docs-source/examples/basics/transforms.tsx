"use client";

import { motion, type TargetAndTransition } from "motion/react";
import { useState } from "react";

const rest = { x: 0, y: 0, scale: 1, rotate: 0, skewX: 0, opacity: 1 };

const moves: Record<string, TargetAndTransition> = {
  rest,
  "x: 60": { ...rest, x: 60 },
  "y: -30": { ...rest, y: -30 },
  "scale: 1.4": { ...rest, scale: 1.4 },
  "rotate: 45": { ...rest, rotate: 45 },
  "skewX: 20": { ...rest, skewX: 20 },
  "opacity: 0.2": { ...rest, opacity: 0.2 },
};

export default function TransformPlayground() {
  const [active, setActive] = useState("rest");

  return (
    <div className="flex w-80 flex-col items-center gap-12">
      {/* The dashed line shows the real layout space. It never moves. */}
      <div className="mt-8 rounded-2xl outline-2 outline-dashed outline-slate-300">
        <motion.div animate={moves[active]} className="size-24 rounded-2xl bg-emerald-600" />
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        {Object.keys(moves).map((name) => (
          <button
            key={name}
            aria-pressed={name === active}
            onClick={() => setActive(name)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm aria-pressed:bg-slate-900 aria-pressed:text-white"
          >
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}
