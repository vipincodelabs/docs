"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function Scrub() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    [false, true, 1].forEach((scrub, i) => {
      gsap.to(`.box-${i}`, {
        x: () => window.innerWidth * 0.45,
        rotation: 180,
        ease: "none",
        scrollTrigger: { trigger: ".area", start: "top center", end: "bottom center", scrub, invalidateOnRefresh: true },
      });
    });
  }, { scope: root });

  return (
    <div ref={root}>
      <p className="grid h-[70vh] place-items-center text-lg">Scroll slowly, then stop</p>
      <div className="area h-[160vh] bg-stone-100">
        <div className="sticky top-0 grid h-screen content-center gap-6 px-6">
          {["scrub: false. Plays by itself", "scrub: true. Glued to the scroll", "scrub: 1. Needs 1 second to catch up"].map((name, i) => (
            <div key={name}><p className="mb-2 text-sm text-slate-600">{name}</p><div className={`box-${i} size-14 rounded-xl ${["bg-slate-500", "bg-amber-500", "bg-emerald-600"][i]}`} /></div>
          ))}
        </div>
      </div>
      <div className="h-[70vh]" />
    </div>
  );
}
