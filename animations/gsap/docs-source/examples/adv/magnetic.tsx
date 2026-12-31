"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef } from "react";

gsap.registerPlugin(useGSAP);

export default function Magnetic() {
  const area = useRef<HTMLDivElement>(null);
  const move = useRef<{ x: gsap.QuickToFunc; y: gsap.QuickToFunc }>(null);

  useGSAP(() => {
    const options = { duration: 0.8, ease: "elastic.out(1, 0.4)" };
    move.current = { x: gsap.quickTo(".pull", "x", options), y: gsap.quickTo(".pull", "y", options) };
  }, { scope: area });

  const follow = (event: React.PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    const box = area.current!.getBoundingClientRect(); // the outer box never moves
    move.current?.x((event.clientX - box.left - box.width / 2) * 0.35);
    move.current?.y((event.clientY - box.top - box.height / 2) * 0.35);
  };
  const release = () => { move.current?.x(0); move.current?.y(0); };

  return (
    <div ref={area} onPointerMove={follow} onPointerLeave={release} className="p-12">
      <button className="pull rounded-full bg-emerald-700 px-9 py-5 text-lg text-white">Start a project</button>
    </div>
  );
}
