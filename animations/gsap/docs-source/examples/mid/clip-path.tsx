"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef } from "react";

gsap.registerPlugin(useGSAP);

const shapes = {
  up: ["inset(100% 0% 0% 0%)", "inset(0% 0% 0% 0%)"],
  center: ["inset(50% 50% 50% 50%)", "inset(0% 0% 0% 0%)"],
  circle: ["circle(0% at 50% 50%)", "circle(75% at 50% 50%)"],
  corner: ["polygon(0% 0%, 0% 0%, 0% 0%)", "polygon(0% 0%, 200% 0%, 0% 200%)"],
} as const;

export default function ClipPath() {
  const root = useRef<HTMLDivElement>(null);
  const { contextSafe } = useGSAP({ scope: root });

  const play = contextSafe((name: keyof typeof shapes) => {
    const [from, to] = shapes[name];
    gsap.fromTo(".art", { clipPath: from }, { clipPath: to, duration: 0.9, ease: "power3.inOut", overwrite: true });
  });

  return (
    <div ref={root} className="w-80">
      <div className="flex justify-center gap-2">
        {(Object.keys(shapes) as (keyof typeof shapes)[]).map((name) => (
          <button key={name} onClick={() => play(name)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm">{name}</button>
        ))}
      </div>
      <div className="art mt-5 h-52 rounded-2xl bg-linear-to-br from-orange-300 to-rose-700" />
    </div>
  );
}
