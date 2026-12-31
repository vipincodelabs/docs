"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef } from "react";

gsap.registerPlugin(useGSAP);

export default function ReducedMotion() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.matchMedia().add({
      full: "(prefers-reduced-motion: no-preference)",
      calm: "(prefers-reduced-motion: reduce)",
    }, (context) => {
      const { calm } = context.conditions!;
      gsap.from(".card", {
        opacity: 0,
        y: calm ? 0 : 60,            // a fade is fine, a big move is not
        duration: calm ? 0.2 : 0.8,
        stagger: calm ? 0 : 0.12,
        ease: "power3.out",
      });
    });
  }, { scope: root });

  return (
    <div ref={root} className="flex gap-4">
      {["bg-amber-300", "bg-emerald-400", "bg-sky-300"].map((color) => <div key={color} className={`card h-40 w-24 rounded-2xl ${color}`} />)}
    </div>
  );
}
