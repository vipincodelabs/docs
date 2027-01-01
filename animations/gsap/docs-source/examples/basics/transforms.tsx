"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef } from "react";

gsap.registerPlugin(useGSAP);

const moves: [string, gsap.TweenVars][] = [
  ["x: 40", { x: 40 }],
  ["y: -30", { y: -30 }],
  ["xPercent: 50", { xPercent: 50 }],
  ["scale: 1.4", { scale: 1.4 }],
  ["rotation: 90", { rotation: 90 }],
  ["skewX: 20", { skewX: 20 }],
  ["rotationY: 180", { rotationY: 180, transformPerspective: 400 }],
  ["autoAlpha: 0", { autoAlpha: 0 }],
];

export default function Transforms() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.utils.toArray<HTMLElement>(".box").forEach((box, i) => {
      gsap.to(box, { ...moves[i][1], duration: 0.8, ease: "power2.inOut", repeat: 3, yoyo: true, repeatDelay: 0.3 });
    });
  }, { scope: root });

  return (
    <div ref={root} className="grid grid-cols-2 gap-x-16 gap-y-8 sm:grid-cols-4">
      {moves.map(([name]) => (
        <div key={name} className="text-center">
          <div className="box mx-auto grid size-14 place-items-center rounded-xl bg-emerald-600 text-xl font-bold text-white">G</div>
          <p className="mt-4 font-mono text-xs text-slate-600">{name}</p>
        </div>
      ))}
    </div>
  );
}
