"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef } from "react";

gsap.registerPlugin(useGSAP);

export default function TweenVsTimeline() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    // One tween: one movement
    gsap.to(".solo", { x: 180, duration: 1 });

    // One timeline: three tweens in order
    const tl = gsap.timeline({ defaults: { duration: 0.6, ease: "power2.out" } });
    tl.to(".a", { x: 180 })
      .to(".b", { x: 180 })
      .to(".c", { x: 180 });
  }, { scope: root });

  return (
    <div ref={root} className="w-64 space-y-3 text-sm text-slate-600">
      <p>One tween</p>
      <div className="solo size-10 rounded-lg bg-amber-500" />
      <p className="pt-3">One timeline with three tweens</p>
      <div className="a size-10 rounded-lg bg-emerald-600" />
      <div className="b size-10 rounded-lg bg-emerald-600" />
      <div className="c size-10 rounded-lg bg-emerald-600" />
    </div>
  );
}
