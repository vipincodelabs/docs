"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const parts = [
  { title: "Morning", back: "#fdf1dc", ink: "#3b2a1a" },
  { title: "Noon", back: "#cfe8e2", ink: "#12382f" },
  { title: "Night", back: "#141a2e", ink: "#eef1fa" },
];

export default function Background() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.utils.toArray<HTMLElement>(".part").forEach((part, i) => {
      ScrollTrigger.create({
        trigger: part,
        start: "top center",
        end: "bottom center",
        onToggle: ({ isActive }) => isActive && gsap.to(root.current, { backgroundColor: parts[i].back, color: parts[i].ink, duration: 0.6, overwrite: "auto" }),
      });
    });
  }, { scope: root });

  return (
    <div ref={root} style={{ backgroundColor: parts[0].back, color: parts[0].ink }}>
      {parts.map((part) => <section key={part.title} className="part grid h-screen place-items-center text-6xl font-semibold">{part.title}</section>)}
    </div>
  );
}
