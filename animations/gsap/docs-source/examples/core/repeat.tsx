"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef } from "react";

gsap.registerPlugin(useGSAP);

export default function Repeat() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.to(".jump", { x: 180, duration: 1, repeat: 3 });
    gsap.to(".back", { x: 180, duration: 1, repeat: 3, yoyo: true });
    gsap.to(".rest", { x: 180, duration: 1, repeat: 3, yoyo: true, repeatDelay: 0.5, ease: "power2.inOut" });
  }, { scope: root });

  return (
    <div ref={root} className="w-64 space-y-2 font-mono text-xs text-slate-600">
      <p>repeat: 3</p><div className="jump size-10 rounded-lg bg-rose-500" />
      <p className="pt-2">repeat: 3, yoyo: true</p><div className="back size-10 rounded-lg bg-amber-500" />
      <p className="pt-2">+ repeatDelay: 0.5</p><div className="rest size-10 rounded-lg bg-emerald-600" />
    </div>
  );
}
