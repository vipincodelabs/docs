"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef } from "react";

gsap.registerPlugin(useGSAP);

const eases = ["none", "power1.out", "power3.out", "power2.in", "power2.inOut", "back.out(1.7)", "elastic.out(1, 0.4)", "bounce.out"];

export default function EasingRace() {
  const root = useRef<HTMLDivElement>(null);
  const { contextSafe } = useGSAP({ scope: root });

  const run = contextSafe(() => {
    gsap.utils.toArray<HTMLElement>(".runner").forEach((runner, i) => {
      const distance = runner.parentElement!.clientWidth * 0.8;
      gsap.fromTo(runner, { x: 0 }, { x: distance, duration: 1.5, ease: eases[i] });
    });
  });

  return (
    <div ref={root} className="w-full max-w-md">
      <button onClick={run} className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white">Start the race</button>
      {eases.map((ease) => (
        <div key={ease} className="mt-3">
          <p className="font-mono text-xs text-slate-600">{ease}</p>
          <div className="mt-1 rounded-full bg-slate-100">
            <div className="runner size-5 rounded-full bg-emerald-600" />
          </div>
        </div>
      ))}
    </div>
  );
}
