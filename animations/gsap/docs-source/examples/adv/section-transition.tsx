"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const panels = [
  { title: "Bake", color: "bg-amber-300" },
  { title: "Share", color: "bg-emerald-300" },
  { title: "Rest", color: "bg-sky-300" },
];

export default function SectionTransition() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const all = gsap.utils.toArray<HTMLElement>(".panel");
    all.slice(0, -1).forEach((panel, i) => {
      gsap.to(panel.firstElementChild, {
        scale: 0.86,
        opacity: 0.4,
        ease: "none",
        scrollTrigger: {
          trigger: panel,
          start: "top top",
          endTrigger: all[i + 1],
          end: "top top",     // until the next panel covers this one
          pin: true,
          pinSpacing: false,  // the next panel slides over
          scrub: true,
        },
      });
    });
  }, { scope: root });

  return (
    <div ref={root} className="bg-slate-950">
      {panels.map((panel, i) => (
        <section key={panel.title} style={{ zIndex: i }} className="panel relative h-screen">
          <div className={`grid h-full place-items-center rounded-t-[2rem] text-7xl font-semibold ${panel.color}`}>{panel.title}</div>
        </section>
      ))}
    </div>
  );
}
