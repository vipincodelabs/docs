"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, CustomEase);

// The same four numbers as cubic-bezier() in CSS
CustomEase.create("brand", "0.76, 0, 0.18, 1");
// An SVG path: goes past the end, comes back, and settles
CustomEase.create("pop", "M0,0 C0.2,0 0.25,1.25 0.5,1.12 0.7,1.02 0.8,1 1,1");

export default function CustomEaseDemo() {
  const root = useRef<HTMLDivElement>(null);
  const { contextSafe } = useGSAP({ scope: root });

  const play = contextSafe(() => {
    gsap.fromTo(".a", { x: 0 }, { x: 200, duration: 1.1, ease: "brand" });
    gsap.fromTo(".b", { x: 0 }, { x: 200, duration: 1.1, ease: "pop" });
  });

  return (
    <div ref={root} className="w-72 space-y-3 font-mono text-xs text-slate-600">
      <button onClick={play} className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white">Play</button>
      <p>brand</p><div className="a size-12 rounded-xl bg-emerald-600" />
      <p>pop</p><div className="b size-12 rounded-xl bg-amber-500" />
    </div>
  );
}
