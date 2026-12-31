"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function Responsive() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add({
      wide: "(min-width: 640px)",
      narrow: "(max-width: 639px)",
      calm: "(prefers-reduced-motion: reduce)",
    }, (context) => {
      const { wide, calm } = context.conditions!;
      if (calm) return; // no movement. The page already looks finished.

      gsap.from(".left, .right", {
        x: (i) => (wide ? (i === 0 ? -200 : 200) : 0),
        y: wide ? 0 : 60,
        opacity: 0,
        ease: "none",
        stagger: wide ? 0 : 0.2,
        scrollTrigger: { trigger: ".pair", start: "top 90%", end: "top 40%", scrub: 1 },
      });
    });
  }, { scope: root });

  return (
    <div ref={root} className="overflow-hidden">
      <p className="grid h-[70vh] place-items-center px-6 text-center text-lg">Scroll. Then make the window narrow and scroll again.</p>
      <div className="pair mx-auto grid max-w-2xl gap-5 px-6 sm:grid-cols-2">
        <div className="left h-56 rounded-2xl bg-emerald-600" />
        <div className="right h-56 rounded-2xl bg-amber-400" />
      </div>
      <div className="h-[70vh]" />
    </div>
  );
}
