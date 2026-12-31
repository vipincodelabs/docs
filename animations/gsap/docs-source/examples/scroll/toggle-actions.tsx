"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const actions = ["play none none none", "play none none reverse", "play reverse play reverse", "restart none restart none"];

export default function ToggleActions() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.utils.toArray<HTMLElement>(".row").forEach((row, i) => {
      gsap.from(row.querySelector(".box"), {
        x: -120,
        rotation: -90,
        opacity: 0,
        duration: 0.7,
        scrollTrigger: { trigger: row, start: "top 80%", end: "bottom 20%", toggleActions: actions[i] },
      });
    });
  }, { scope: root });

  return (
    <div ref={root} className="px-6">
      <p className="grid h-screen place-items-center text-lg">Scroll down, then up again</p>
      {actions.map((action) => (
        <div key={action} className="row mx-auto flex h-[70vh] max-w-md items-center gap-6">
          <div className="box size-24 shrink-0 rounded-2xl bg-emerald-600" />
          <code className="text-sm">{action}</code>
        </div>
      ))}
      <div className="h-[60vh]" />
    </div>
  );
}
