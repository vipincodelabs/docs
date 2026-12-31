"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function Parallax() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>("[data-depth]").forEach((layer) => {
        gsap.to(layer, {
          yPercent: Number(layer.dataset.depth),
          ease: "none",
          scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
        });
      });
    });
  }, { scope: root });

  return (
    <div ref={root}>
      <section className="hero relative h-screen overflow-hidden bg-[#fbd7a8]">
        <div data-depth="70" className="absolute inset-0"><div className="absolute left-[62%] top-[20%] size-28 rounded-full bg-[#f4743b]" /></div>
        <h2 data-depth="50" className="absolute inset-x-0 top-[22%] text-center text-5xl font-semibold text-[#4a2c2a] sm:text-7xl">High paths</h2>
        <svg data-depth="25" viewBox="0 0 800 400" preserveAspectRatio="none" className="absolute bottom-0 h-3/5 w-full" aria-hidden><path d="M0 230 L150 90 L290 210 L460 50 L640 220 L800 110 V400 H0z" fill="#b7806a" /></svg>
        <svg viewBox="0 0 800 400" preserveAspectRatio="none" className="absolute bottom-0 h-2/5 w-full" aria-hidden><path d="M0 190 Q200 40 420 170 T800 120 V400 H0z" fill="#3f5a4a" /></svg>
      </section>
      <section className="relative grid h-screen place-items-center bg-[#3f5a4a] px-6 text-center text-2xl text-white">Slow things look far away.</section>
    </div>
  );
}
