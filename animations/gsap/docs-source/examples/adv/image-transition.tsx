"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef, useState } from "react";

gsap.registerPlugin(useGSAP);

const slides = [
  { name: "Coast", art: "from-sky-200 to-blue-800" },
  { name: "Desert", art: "from-amber-200 to-red-700" },
  { name: "Forest", art: "from-lime-200 to-emerald-900" },
];

export default function ImageTransition() {
  const root = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const { contextSafe } = useGSAP({ scope: root });

  const go = contextSafe((step: 1 | -1) => {
    const all = gsap.utils.toArray<HTMLElement>(".slide", root.current);
    if (gsap.isTweening(all)) return;
    const next = gsap.utils.wrap(0, slides.length, index + step);
    const start = step === 1 ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)";

    gsap.set(all, { zIndex: 0 });
    gsap.set(all[index], { zIndex: 1 });
    gsap.set(all[next], { zIndex: 2, xPercent: 0 });
    gsap.timeline({ defaults: { duration: 0.9, ease: "power3.inOut" } })
      .fromTo(all[next], { clipPath: start }, { clipPath: "inset(0% 0% 0% 0%)" })
      .fromTo(all[next].firstElementChild, { scale: 1.3, xPercent: 15 * step }, { scale: 1, xPercent: 0 }, "<")
      .to(all[index], { xPercent: -20 * step }, "<")
      .set(all[index], { xPercent: 0 });
    setIndex(next);
  });

  return (
    <div ref={root} className="w-full max-w-md">
      <div className="relative h-64 overflow-hidden rounded-3xl">
        {slides.map((slide, i) => (
          <div key={slide.name} className={`slide absolute inset-0 overflow-hidden ${i === 0 ? "z-1" : ""}`}><div className={`size-full bg-linear-to-br ${slide.art}`} /></div>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-between">
        <button onClick={() => go(-1)} className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white">Back</button>
        <p aria-live="polite">{slides[index].name}, {index + 1} of {slides.length}</p>
        <button onClick={() => go(1)} className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white">Next</button>
      </div>
    </div>
  );
}
