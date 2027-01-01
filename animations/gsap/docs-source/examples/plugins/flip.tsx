"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { Flip } from "gsap/Flip";
import { useRef, useState } from "react";

gsap.registerPlugin(useGSAP, Flip);

const plants = [
  { name: "Fern", kind: "shade" }, { name: "Cactus", kind: "sun" }, { name: "Ivy", kind: "shade" },
  { name: "Aloe", kind: "sun" }, { name: "Moss", kind: "shade" }, { name: "Sage", kind: "sun" },
];

export default function FlipDemo() {
  const root = useRef<HTMLDivElement>(null);
  const before = useRef<Flip.FlipState>(null);
  const [filter, setFilter] = useState("all");

  const choose = (next: string) => {
    before.current = Flip.getState(gsap.utils.toArray(".tile", root.current)); // 1. remember the old places
    setFilter(next);                                                          // 2. React changes the page
  };

  useGSAP(() => {
    if (!before.current) return;
    Flip.from(before.current, {                                                // 3. animate from old to new
      duration: 0.6,
      ease: "power2.inOut",
      absolute: true,
      onEnter: (tiles) => gsap.fromTo(tiles, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.4 }),
      onLeave: (tiles) => gsap.to(tiles, { opacity: 0, scale: 0.6, duration: 0.3 }),
    });
  }, { scope: root, dependencies: [filter] });

  return (
    <div ref={root} className="h-80 w-full max-w-md">
      <div className="flex gap-2">
        {["all", "sun", "shade"].map((name) => (
          <button key={name} onClick={() => choose(name)} aria-pressed={filter === name} className="rounded-lg border border-slate-300 px-4 py-1.5 text-sm aria-pressed:bg-slate-900 aria-pressed:text-white">{name}</button>
        ))}
      </div>
      <div className="relative mt-5 flex flex-wrap gap-3">
        {plants.map((plant) => (
          <div
            key={plant.name}
            style={{ display: filter === "all" || filter === plant.kind ? undefined : "none" }}
            className={`tile grid h-24 w-28 place-items-center rounded-xl ${plant.kind === "sun" ? "bg-amber-300" : "bg-emerald-300"}`}
          >
            {plant.name}
          </div>
        ))}
      </div>
    </div>
  );
}
