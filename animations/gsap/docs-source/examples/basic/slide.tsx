"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef } from "react";

gsap.registerPlugin(useGSAP);

const sides = {
  left: { xPercent: -100 },
  right: { xPercent: 100 },
  top: { yPercent: -100 },
  bottom: { yPercent: 100 },
};

export default function Slide() {
  const root = useRef<HTMLDivElement>(null);
  const { contextSafe } = useGSAP({ scope: root });

  const slide = contextSafe((side: keyof typeof sides) => {
    gsap.fromTo(".panel",
      { xPercent: 0, yPercent: 0, ...sides[side] },
      { xPercent: 0, yPercent: 0, duration: 0.6, ease: "power3.out", overwrite: true });
  });

  return (
    <div ref={root} className="w-80">
      <div className="flex justify-center gap-2">
        {(Object.keys(sides) as (keyof typeof sides)[]).map((side) => (
          <button key={side} onClick={() => slide(side)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm">{side}</button>
        ))}
      </div>
      <div className="mt-5 h-40 overflow-hidden rounded-2xl bg-slate-100">
        <div className="panel grid h-full place-items-center bg-emerald-600 text-xl font-semibold text-white">Hello</div>
      </div>
    </div>
  );
}
