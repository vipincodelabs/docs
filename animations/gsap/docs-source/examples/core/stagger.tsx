"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef } from "react";

gsap.registerPlugin(useGSAP);

const places = ["start", "center", "edges", "end", "random"] as const;

export default function Stagger() {
  const root = useRef<HTMLDivElement>(null);
  const { contextSafe } = useGSAP({ scope: root });

  const play = contextSafe((from: (typeof places)[number]) => {
    gsap.fromTo(".dot",
      { scale: 0.2, opacity: 0.2 },
      {
        scale: 1,
        opacity: 1,
        duration: 0.5,
        ease: "back.out(2)",
        stagger: { amount: 0.8, from, grid: "auto" },
        overwrite: true,
      });
  });

  return (
    <div ref={root}>
      <div className="flex flex-wrap justify-center gap-2">
        {places.map((from) => <button key={from} onClick={() => play(from)} className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white">{from}</button>)}
      </div>
      <div className="mx-auto mt-7 grid w-fit grid-cols-9 gap-2.5">
        {Array.from({ length: 45 }, (_, i) => <div key={i} className="dot size-5 rounded-full bg-emerald-600" />)}
      </div>
    </div>
  );
}
