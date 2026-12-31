"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef, useState } from "react";

gsap.registerPlugin(useGSAP);

const finishes = [
  { name: "Clay", body: "#c2643f", room: "#f6e3d7" },
  { name: "Moss", body: "#4b7355", room: "#dfeadd" },
  { name: "Ink", body: "#27364f", room: "#dbe2ee" },
];

export default function Product() {
  const root = useRef<HTMLDivElement>(null);
  const [finish, setFinish] = useState(0);
  const [on, setOn] = useState(true);

  useGSAP(() => {
    gsap.timeline({ defaults: { duration: 0.5, ease: "power2.inOut", overwrite: "auto" } })
      .to(".body", { fill: finishes[finish].body })
      .to(root.current, { backgroundColor: finishes[finish].room }, "<")
      .fromTo(".lamp", { rotation: -5 }, { rotation: 0, duration: 1, ease: "elastic.out(1, 0.4)", svgOrigin: "150 10" }, "<");
  }, { scope: root, dependencies: [finish] });

  useGSAP(() => {
    gsap.to(".light", { opacity: on ? 0.8 : 0, scaleY: on ? 1 : 0.6, transformOrigin: "50% 0%", duration: 0.35, overwrite: "auto" });
  }, { scope: root, dependencies: [on] });

  return (
    <div ref={root} style={{ backgroundColor: finishes[0].room }} className="w-full max-w-md rounded-3xl p-6 text-center">
      <svg viewBox="0 0 300 260" className="mx-auto h-64" aria-hidden>
        <g className="lamp">
          <path className="light" d="M85 120 H215 L265 255 H35z" fill="#fff3bf" />
          <path d="M150 0 V60" stroke="#1e293b" strokeWidth="4" />
          <path className="body" d="M120 58 H180 L222 122 H78z" fill={finishes[0].body} />
        </g>
      </svg>
      <div className="mt-4 flex justify-center gap-2">
        {finishes.map((item, i) => <button key={item.name} onClick={() => setFinish(i)} aria-pressed={i === finish} className="rounded-full border border-slate-400 px-4 py-1.5 text-sm aria-pressed:bg-slate-900 aria-pressed:text-white">{item.name}</button>)}
        <button onClick={() => setOn(!on)} aria-pressed={on} className="ml-3 rounded-full border border-slate-400 bg-white px-4 py-1.5 text-sm">Light {on ? "on" : "off"}</button>
      </div>
    </div>
  );
}
