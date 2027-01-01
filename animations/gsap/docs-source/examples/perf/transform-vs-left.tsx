"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef } from "react";

gsap.registerPlugin(useGSAP);

export default function TransformVsLeft() {
  const root = useRef<HTMLDivElement>(null);
  const { contextSafe } = useGSAP({ scope: root });

  const play = contextSafe(() => {
    const options = { duration: 6, ease: "none", overwrite: true };
    gsap.fromTo(".slow", { left: 0 }, { left: 40, ...options });   // layout work, moves in full pixels
    gsap.fromTo(".good", { x: 0 }, { x: 40, ...options });         // no layout work, moves between pixels
  });

  return (
    <div ref={root} className="w-72 text-sm text-slate-600">
      <button onClick={play} className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white">Move 40px in 6 seconds</button>
      <p className="mt-5">left (look for small jumps)</p>
      <div className="relative h-14"><div className="slow absolute grid h-12 w-40 place-items-center rounded-lg bg-rose-200">Slow words</div></div>
      <p className="mt-3">x (smooth)</p>
      <div className="relative h-14"><div className="good absolute grid h-12 w-40 place-items-center rounded-lg bg-emerald-200">Slow words</div></div>
    </div>
  );
}
