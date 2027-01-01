"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef } from "react";

gsap.registerPlugin(useGSAP);

export default function ButtonHover() {
  const root = useRef<HTMLButtonElement>(null);
  const hover = useRef<gsap.core.Timeline>(null);
  const { contextSafe } = useGSAP(() => {
    hover.current = gsap.timeline({ paused: true, defaults: { duration: 0.3, ease: "power2.out" } })
      .to(".fill", { scaleX: 1 })
      .to(".arrow", { x: 6 }, "<");
  }, { scope: root });

  const press = contextSafe((scale: number) => gsap.to(root.current, { scale, duration: 0.15 }));

  return (
    <button
      ref={root}
      onPointerEnter={() => hover.current?.play()}
      onPointerLeave={() => { hover.current?.reverse(); press(1); }}
      onFocus={() => hover.current?.play()}
      onBlur={() => hover.current?.reverse()}
      onPointerDown={() => press(0.95)}
      onPointerUp={() => press(1)}
      className="relative overflow-hidden rounded-full bg-slate-900 px-8 py-4 text-white"
    >
      <span className="fill absolute inset-0 origin-left scale-x-0 bg-emerald-700" />
      <span className="relative flex gap-3">See the menu <span className="arrow" aria-hidden>→</span></span>
    </button>
  );
}
