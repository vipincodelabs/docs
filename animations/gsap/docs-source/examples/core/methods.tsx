"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef } from "react";

gsap.registerPlugin(useGSAP);

export default function Methods() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.to(".to", { x: 160, duration: 1.2 });                                  // now -> 160
    gsap.from(".from", { x: 160, duration: 1.2 });                              // 160 -> now
    gsap.fromTo(".from-to", { x: 160, opacity: 0 }, { x: 60, opacity: 1, duration: 1.2 }); // 160 -> 60
    gsap.set(".set", { x: 160 });                                               // jump, no movement
  }, { scope: root });

  return (
    <div ref={root} className="w-64 space-y-2 font-mono text-xs text-slate-600">
      <p>gsap.to()</p><div className="to size-10 rounded-lg bg-emerald-600" />
      <p className="pt-2">gsap.from()</p><div className="from size-10 rounded-lg bg-amber-500" />
      <p className="pt-2">gsap.fromTo()</p><div className="from-to size-10 rounded-lg bg-rose-500" />
      <p className="pt-2">gsap.set()</p><div className="set size-10 rounded-lg bg-slate-700" />
    </div>
  );
}
