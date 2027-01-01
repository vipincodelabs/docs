"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, Draggable, InertiaPlugin);

export default function DraggableDemo() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    Draggable.create(".note", {
      type: "x,y",
      bounds: root.current,
      inertia: true, // keeps moving after you let go (needs InertiaPlugin)
      edgeResistance: 0.8,
      onPress() { gsap.to(this.target, { scale: 1.08, duration: 0.2 }); },
      onRelease() { gsap.to(this.target, { scale: 1, duration: 0.2 }); },
    });
  }, { scope: root });

  return (
    <div ref={root} className="relative h-72 w-full max-w-xl overflow-hidden rounded-2xl bg-slate-100">
      <div className="note absolute left-6 top-8 rounded-xl bg-amber-300 p-5 shadow-md">Buy milk</div>
      <div className="note absolute left-32 top-32 rounded-xl bg-emerald-300 p-5 shadow-md">Call Sam</div>
      <div className="note absolute right-6 top-14 rounded-xl bg-rose-300 p-5 shadow-md">Fix the lamp</div>
    </div>
  );
}
