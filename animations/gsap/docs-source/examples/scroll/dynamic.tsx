"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, useState } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function Dynamic() {
  const root = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(2);

  useGSAP(() => {
    gsap.to(".badge", {
      x: 180,
      rotation: 360,
      ease: "none",
      scrollTrigger: { trigger: ".badge", start: "top 80%", end: "top 30%", scrub: true, markers: true },
    });
  }, { scope: root });

  // The list got longer, so everything below it moved. Measure again.
  useGSAP(() => { ScrollTrigger.refresh(); }, { dependencies: [count] });

  return (
    <div ref={root} className="mx-auto max-w-sm px-6 py-10">
      <button onClick={() => setCount(count + 3)} className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white">Load 3 more</button>
      <ul className="mt-5 space-y-3">
        {Array.from({ length: count }, (_, i) => <li key={i} className="rounded-xl bg-slate-100 p-6">Item {i + 1}</li>)}
      </ul>
      <div className="h-[60vh]" />
      <div className="badge size-24 rounded-3xl bg-emerald-600" />
      <div className="h-screen" />
    </div>
  );
}
