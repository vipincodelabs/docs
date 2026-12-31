"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const points = [
  { title: "Write it down", text: "One inbox for every idea.", color: "#f59e0b" },
  { title: "Pick three", text: "Only three tasks for today.", color: "#10b981" },
  { title: "Close the lid", text: "The app goes quiet at six.", color: "#0ea5e9" },
];

export default function Pinned() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.matchMedia().add("(min-width: 640px)", () => {
      ScrollTrigger.create({ trigger: ".layout", start: "top top", end: "bottom bottom", pin: ".screen", pinSpacing: false });

      gsap.utils.toArray<HTMLElement>(".point").forEach((point, i) => {
        ScrollTrigger.create({
          trigger: point,
          start: "top center",
          end: "bottom center",
          onToggle: ({ isActive }) => isActive && gsap.to(".card", {
            backgroundColor: points[i].color, rotation: i * 6 - 6, borderRadius: 24 + i * 40, duration: 0.5, ease: "power2.out", overwrite: true,
          }),
        });
      });
    });
  }, { scope: root });

  return (
    <div ref={root}>
      <div className="layout mx-auto grid max-w-4xl gap-10 px-6 sm:grid-cols-2">
        <div>
          {points.map((point) => (
            <section key={point.title} className="point flex h-[60vh] flex-col justify-center sm:h-screen">
              <h2 className="text-3xl font-semibold">{point.title}</h2><p className="mt-2 text-lg text-slate-600">{point.text}</p>
            </section>
          ))}
        </div>
        <div className="screen hidden h-screen place-items-center sm:grid"><div className="card size-60 rounded-3xl bg-amber-500" /></div>
      </div>
      <p className="grid h-[60vh] place-items-center bg-slate-100">The picture lets go here</p>
    </div>
  );
}
