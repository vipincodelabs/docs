"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef } from "react";

gsap.registerPlugin(useGSAP);

// Small timelines that each do one job
const panelIn = () => gsap.timeline().from(".panel", { y: 40, autoAlpha: 0, duration: 0.6, ease: "power3.out" });

const chartIn = () => gsap.timeline()
  .from(".bar", { scaleY: 0, transformOrigin: "bottom", duration: 0.6, ease: "power3.out", stagger: 0.06 });

const numberIn = (el: HTMLElement) => {
  const count = { value: 0 };
  return gsap.timeline().to(count, {
    value: 1284, duration: 1, ease: "power2.out", snap: { value: 1 },
    onUpdate: () => { el.textContent = count.value.toLocaleString("en-US"); },
  });
};

export default function TimelineCard() {
  const root = useRef<HTMLDivElement>(null);
  const number = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    // The main timeline only decides the order
    gsap.timeline()
      .add(panelIn())
      .add(chartIn(), "-=0.2")
      .add(numberIn(number.current!), "<");
  }, { scope: root });

  return (
    <div ref={root}>
      <div className="panel w-72 rounded-2xl border border-slate-200 p-6">
        <p className="text-slate-600">Loaves sold</p>
        <p className="text-4xl font-semibold tabular-nums"><span ref={number}>1,284</span></p>
        <div className="mt-6 flex h-28 items-end gap-2" aria-hidden>
          {[40, 65, 50, 80, 70, 95, 60].map((height, i) => <div key={i} style={{ height: `${height}%` }} className="bar flex-1 rounded-t bg-emerald-600" />)}
        </div>
      </div>
    </div>
  );
}
