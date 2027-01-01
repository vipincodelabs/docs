"use client";

import { motion } from "motion/react";
import { useRef } from "react";

export default function DragBox() {
  const area = useRef<HTMLDivElement>(null);

  return (
    <div ref={area} className="grid h-72 w-full max-w-md place-items-center rounded-2xl border-2 border-dashed border-slate-300">
      <motion.div
        drag
        dragConstraints={area}
        dragElastic={0.15}
        whileDrag={{ scale: 1.1 }}
        className="grid size-24 cursor-grab touch-none place-items-center rounded-2xl bg-emerald-600 text-white active:cursor-grabbing"
      >
        Throw me
      </motion.div>
    </div>
  );
}
