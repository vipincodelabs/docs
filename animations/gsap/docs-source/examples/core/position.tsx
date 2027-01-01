"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef } from "react";

gsap.registerPlugin(useGSAP);

const rows = [
  { name: "a", text: "(nothing)" },
  { name: "b", text: '"+=0.5"' },
  { name: "c", text: '"-=0.5"' },
  { name: "d", text: '"<"' },
  { name: "e", text: '"<0.25"' },
  { name: "f", text: "4" },
];

export default function Position() {
  const root = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const tl = gsap.timeline({
      defaults: { opacity: 1, duration: 1, ease: "none" },
      onUpdate: () => { head.current!.style.left = `${(tl.time() / 5) * 100}%`; },
    });

    tl.to(".a", {})            // starts at 0
      .to(".b", {}, "+=0.5")   // gap: 0.5s after the end = 1.5
      .to(".c", {}, "-=0.5")   // overlap: 0.5s before the end = 2
      .to(".d", {}, "<")       // together with c = 2
      .to(".e", {}, "<0.25")   // 0.25s after d starts = 2.25
      .to(".f", {}, 4);        // exactly at 4s

    // Draw each tween at its real place in the timeline
    tl.getChildren().forEach((tween) => {
      const el = (tween as gsap.core.Tween).targets<HTMLElement>()[0];
      gsap.set(el, { left: `${(tween.startTime() / 5) * 100}%`, width: `${(tween.duration() / 5) * 100}%` });
    });
  }, { scope: root });

  return (
    <div ref={root} className="w-full max-w-xl">
      <div className="ml-20 flex justify-between text-xs text-slate-500">{[0, 1, 2, 3, 4, 5].map((s) => <span key={s}>{s}s</span>)}</div>
      <div className="relative mt-2">
        {rows.map((row) => (
          <div key={row.name} className="mb-2 flex items-center font-mono text-xs">
            <span className="w-20 shrink-0">{row.text}</span>
            <div className="relative h-8 flex-1 rounded bg-slate-100">
              <div className={`${row.name} absolute h-full rounded bg-emerald-600 opacity-25`} />
            </div>
          </div>
        ))}
        <div className="absolute inset-y-0 left-20 right-0"><div ref={head} className="absolute inset-y-0 w-0.5 bg-rose-500" /></div>
      </div>
    </div>
  );
}
