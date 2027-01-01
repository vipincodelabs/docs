"use client";

import { useInView } from "motion/react";
import { useRef } from "react";

export default function InViewStatus() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { amount: 0.5 });

  return (
    <main className="h-[220vh]">
      <p className="sticky top-0 bg-slate-900 p-3 text-center text-white" role="status">
        The box is {isInView ? "visible" : "not visible"}
      </p>
      <div
        ref={ref}
        className={`mx-auto mt-[80vh] grid size-44 place-items-center rounded-2xl text-white transition-colors duration-500 ${
          isInView ? "bg-emerald-600" : "bg-slate-400"
        }`}
      >
        Watch me
      </div>
    </main>
  );
}
