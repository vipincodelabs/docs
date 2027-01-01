"use client";

import { stagger, useAnimate } from "motion/react";

export default function SequenceButton() {
  const [scope, animate] = useAnimate<HTMLDivElement>();

  async function play() {
    // Strings like ".dot" only match elements inside the scope.
    await animate(".dot", { y: -40 }, { delay: stagger(0.08), duration: 0.3 });
    await animate(".dot", { rotate: 180, borderRadius: "50%" }, { duration: 0.4 });
    await animate(".dot", { y: 0, rotate: 0, borderRadius: "20%" }, { delay: stagger(0.08), type: "spring", bounce: 0.5 });
  }

  return (
    <div ref={scope} className="flex flex-col items-center gap-8 pt-10">
      <div className="flex gap-3">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="dot size-12 bg-emerald-600" style={{ borderRadius: "20%" }} />
        ))}
      </div>
      <button onClick={play} className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white">
        Play sequence
      </button>
    </div>
  );
}
