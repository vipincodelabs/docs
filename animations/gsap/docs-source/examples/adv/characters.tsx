"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, SplitText);

export default function Characters() {
  const root = useRef<HTMLDivElement>(null);
  const { contextSafe } = useGSAP({ scope: root });

  const play = contextSafe(() => {
    SplitText.create(".word", {
      type: "chars",
      onSplit: (split) => gsap.from(split.chars, {
        yPercent: "random([-120, 120])",
        rotation: "random(-25, 25)",
        opacity: 0,
        duration: 0.7,
        ease: "back.out(1.6)",
        stagger: { each: 0.04, from: "center" },
        onComplete: () => split.revert(), // give the normal text back
      }),
    });
  });

  useGSAP(() => { play(); }, { scope: root });

  return (
    <div ref={root} className="text-center">
      <h2 className="word text-6xl font-bold tracking-tight sm:text-7xl">Carnival</h2>
      <button onClick={play} className="mt-8 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white">Play</button>
    </div>
  );
}
