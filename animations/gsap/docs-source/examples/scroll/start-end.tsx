"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function StartEnd() {
  const root = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLParagraphElement>(null);

  useGSAP(() => {
    ScrollTrigger.create({
      trigger: ".box",
      start: "top 80%",    // top of the box meets 80% of the screen
      end: "bottom 20%",   // bottom of the box meets 20% of the screen
      markers: true,
      onUpdate: (self) => {
        text.current!.textContent = `start ${Math.round(self.start)}px, end ${Math.round(self.end)}px, progress ${self.progress.toFixed(2)}`;
      },
      onToggle: (self) => { gsap.to(".box", { backgroundColor: self.isActive ? "#059669" : "#cbd5e1", duration: 0.2 }); },
    });
  }, { scope: root });

  return (
    <div ref={root} className="px-6">
      <p ref={text} className="fixed left-4 top-4 rounded bg-slate-900 px-3 py-2 font-mono text-xs text-white">Scroll down</p>
      <div className="h-screen" />
      <div className="box mx-auto grid h-40 max-w-xs place-items-center rounded-2xl bg-slate-300 text-lg">The trigger</div>
      <div className="h-screen" />
    </div>
  );
}
