"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const colors = ["bg-amber-200", "bg-emerald-200", "bg-sky-200", "bg-rose-200"];

export default function Snap() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    ScrollTrigger.create({
      trigger: root.current,
      start: "top top",
      end: "bottom bottom",
      snap: {
        snapTo: 1 / (colors.length - 1),        // 4 screens have 3 steps between them
        duration: { min: 0.2, max: 0.6 },
        delay: 0.1,
        ease: "power1.inOut",
      },
    });
  }, { scope: root });

  return (
    <div ref={root}>
      {colors.map((color, i) => <section key={color} className={`grid h-screen place-items-center text-6xl font-semibold ${color}`}>{i + 1}</section>)}
    </div>
  );
}
