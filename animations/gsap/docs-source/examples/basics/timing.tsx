"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef } from "react";

gsap.registerPlugin(useGSAP);

export default function Timing() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.to(".short", { x: 180, duration: 0.5 });
    gsap.to(".long", { x: 180, duration: 2 });
    gsap.to(".late", { x: 180, duration: 0.5, delay: 1 });
    gsap.to(".dot", { y: -24, duration: 0.4, stagger: 0.15 });
  }, { scope: root });

  return (
    <div ref={root} className="w-72 space-y-3 text-sm text-slate-600">
      <p>duration: 0.5</p>
      <div className="short size-9 rounded-lg bg-emerald-600" />
      <p>duration: 2</p>
      <div className="long size-9 rounded-lg bg-emerald-600" />
      <p>duration: 0.5, delay: 1</p>
      <div className="late size-9 rounded-lg bg-amber-500" />
      <p className="pb-6">stagger: 0.15</p>
      <div className="flex gap-3">
        {[0, 1, 2, 3, 4].map((i) => <div key={i} className="dot size-9 rounded-full bg-rose-500" />)}
      </div>
    </div>
  );
}
