"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

type RevealOptions = { y?: number; stagger?: number; start?: string };

/** Reveals the direct children of an element when it enters the screen. */
function useReveal<T extends HTMLElement>({ y = 32, stagger = 0.1, start = "top 80%" }: RevealOptions = {}) {
  const ref = useRef<T>(null);

  useGSAP(() => {
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(ref.current!.children, {
        y, stagger, autoAlpha: 0, duration: 0.8, ease: "power3.out",
        scrollTrigger: { trigger: ref.current, start, once: true },
      });
    });
  }, { scope: ref });

  return ref;
}

export default function UseRevealDemo() {
  const intro = useReveal<HTMLDivElement>();
  const grid = useReveal<HTMLUListElement>({ y: 60, stagger: 0.15 });

  return (
    <div className="mx-auto max-w-2xl px-6">
      <p className="grid h-[60vh] place-items-center text-lg">Scroll down</p>
      <div ref={intro}><h2 className="text-4xl font-semibold">Three small rooms</h2><p className="mt-3 text-slate-600">Each one looks at the sea.</p></div>
      <ul ref={grid} className="mt-10 grid grid-cols-3 gap-4 pb-40">
        {["bg-amber-300", "bg-emerald-400", "bg-sky-300"].map((color) => <li key={color} className={`h-52 rounded-2xl ${color}`} />)}
      </ul>
    </div>
  );
}
