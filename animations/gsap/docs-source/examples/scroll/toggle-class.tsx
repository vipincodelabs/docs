"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, useState } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const chapters = ["Seeds", "Water", "Light", "Harvest"];

export default function ToggleClass() {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useGSAP(() => {
    gsap.utils.toArray<HTMLElement>(".chapter").forEach((chapter, i) => {
      ScrollTrigger.create({
        trigger: chapter,
        start: "top center",
        end: "bottom center",
        toggleClass: "is-active",                       // GSAP changes a class
        onToggle: (self) => self.isActive && setActive(i), // or React changes state
      });
    });
  }, { scope: root });

  return (
    <div ref={root} className="grid grid-cols-[7rem_1fr] gap-6 px-6">
      <nav className="sticky top-0 flex h-screen flex-col justify-center gap-3 text-sm">
        {chapters.map((name, i) => <a key={name} href={`#${name}`} aria-current={i === active ? "true" : undefined} className="border-l-2 border-slate-200 pl-3 text-slate-600 aria-[current]:border-emerald-600 aria-[current]:font-semibold aria-[current]:text-emerald-800">{name}</a>)}
      </nav>
      <div>
        {chapters.map((name) => <section key={name} id={name} className="chapter my-10 grid h-[75vh] place-items-center rounded-3xl bg-slate-100 text-4xl font-semibold transition-colors duration-300 [&.is-active]:bg-emerald-200">{name}</section>)}
      </div>
    </div>
  );
}
