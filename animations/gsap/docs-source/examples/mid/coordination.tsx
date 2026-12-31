"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef, useState } from "react";

gsap.registerPlugin(useGSAP);

const rooms = [
  { name: "Attic", text: "One bed under the roof", color: "#f59e0b" },
  { name: "Garden", text: "A door to the grass", color: "#10b981" },
  { name: "Lake", text: "Wake up to the water", color: "#0ea5e9" },
];

export default function Coordination() {
  const root = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const { contextSafe } = useGSAP({ scope: root });

  const change = contextSafe((next: number) => {
    if (next === index || gsap.isTweening(".words")) return;
    gsap.timeline({ defaults: { ease: "power2.inOut" } })
      .to(".words", { y: -16, opacity: 0, duration: 0.25 })
      .to(".sheet", { backgroundColor: rooms[next].color, duration: 0.6 }, "<")
      .to(".shape", { rotation: "+=120", duration: 0.8 }, "<")
      .call(() => setIndex(next), [], 0.3)   // change the text while nobody can see it
      .fromTo(".words", { y: 16 }, { y: 0, opacity: 1, duration: 0.35, ease: "power2.out" }, 0.4);
  });

  return (
    <div ref={root} className="w-80">
      <div className="sheet relative h-60 overflow-hidden rounded-3xl p-7" style={{ backgroundColor: rooms[0].color }}>
        <div className="shape absolute -bottom-16 -right-12 size-52 rounded-[3rem] bg-white/30" />
        <div className="words relative"><h2 className="text-4xl font-semibold">{rooms[index].name}</h2><p className="mt-2">{rooms[index].text}</p></div>
      </div>
      <div className="mt-4 flex gap-2">
        {rooms.map((room, i) => <button key={room.name} onClick={() => change(i)} aria-pressed={i === index} className="flex-1 rounded-lg border border-slate-300 py-2 text-sm aria-pressed:bg-slate-900 aria-pressed:text-white">{room.name}</button>)}
      </div>
    </div>
  );
}
