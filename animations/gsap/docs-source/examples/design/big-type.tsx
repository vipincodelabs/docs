"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function BigType() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: ".type", start: "top bottom", end: "bottom top", scrub: 1 } })
        .fromTo(".row-1", { xPercent: 10 }, { xPercent: -35 })
        .fromTo(".row-2", { xPercent: -35 }, { xPercent: 10 }, "<");
    });
  }, { scope: root });

  return (
    <div ref={root} className="overflow-hidden bg-[#f1ede4] text-[#1c1917]">
      <p className="grid h-[70vh] place-items-center text-lg">Scroll down</p>
      <div className="type whitespace-nowrap py-10 text-[18vw] font-bold leading-none tracking-tighter">
        <p className="row-1">Loud ideas, quiet rooms</p>
        <p className="row-2 text-orange-600" aria-hidden>Loud ideas, quiet rooms</p>
      </div>
      <div className="h-[80vh]" />
    </div>
  );
}
