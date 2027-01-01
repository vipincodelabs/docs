"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef } from "react";

gsap.registerPlugin(useGSAP);

export default function Order() {
  const root = useRef<HTMLDivElement>(null);
  const { contextSafe } = useGSAP({ scope: root });

  const reset = () => gsap.set(".bar", { scaleX: 0, transformOrigin: "left" });

  const sequence = contextSafe(() => {
    reset();
    gsap.timeline().to(".one", { scaleX: 1 }).to(".two", { scaleX: 1 }).to(".three", { scaleX: 1 });
  });

  const parallel = contextSafe(() => {
    reset();
    gsap.timeline().to(".one", { scaleX: 1 }).to(".two", { scaleX: 1 }, "<").to(".three", { scaleX: 1 }, "<");
  });

  const overlap = contextSafe(() => {
    reset();
    gsap.timeline().to(".one", { scaleX: 1 }).to(".two", { scaleX: 1 }, "-=0.3").to(".three", { scaleX: 1 }, "-=0.3");
  });

  return (
    <div ref={root} className="w-full max-w-sm">
      <div className="flex flex-wrap gap-2">
        <button onClick={sequence} className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white">One by one</button>
        <button onClick={parallel} className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white">Together</button>
        <button onClick={overlap} className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white">Overlap</button>
      </div>
      <div className="mt-6 space-y-3">
        <div className="bar one h-8 rounded-md bg-emerald-600" />
        <div className="bar two h-8 rounded-md bg-amber-500" />
        <div className="bar three h-8 rounded-md bg-rose-500" />
      </div>
    </div>
  );
}
