"use client";

import { motion, type Transition } from "motion/react";
import { useState } from "react";

const lanes: { name: string; transition: Transition }[] = [
  { name: "linear", transition: { duration: 1.2, ease: "linear" } },
  { name: "easeIn", transition: { duration: 1.2, ease: "easeIn" } },
  { name: "easeOut", transition: { duration: 1.2, ease: "easeOut" } },
  { name: "easeInOut", transition: { duration: 1.2, ease: "easeInOut" } },
  { name: "custom curve", transition: { duration: 1.2, ease: [0.22, 1, 0.36, 1] } },
];

export default function EasingRace() {
  const [go, setGo] = useState(false);

  return (
    <div className="w-full max-w-md space-y-3">
      {lanes.map((lane) => (
        <div key={lane.name} className="flex items-center gap-4">
          <span className="w-28 text-right text-sm text-slate-500">{lane.name}</span>
          {/* justify-end moves the dot to the other side; layout animates the change */}
          <div className={`flex flex-1 rounded-full bg-slate-200 p-1 ${go ? "justify-end" : ""}`}>
            <motion.div layout transition={lane.transition} className="size-7 rounded-full bg-emerald-600" />
          </div>
        </div>
      ))}
      <button
        onClick={() => setGo(!go)}
        className="ml-32 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white"
      >
        Start race
      </button>
    </div>
  );
}
