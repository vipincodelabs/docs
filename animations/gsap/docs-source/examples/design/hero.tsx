"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, SplitText);

export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    gsap.timeline({ defaults: { ease: "power3.out", duration: 0.8 } })
      .fromTo(".art",
        { clipPath: "inset(20% 20% 20% 20% round 32px)", scale: 1.1 },
        { clipPath: "inset(0% 0% 0% 0% round 24px)", scale: 1, duration: 1.4, ease: "power3.inOut" })
      .from(".note", { autoAlpha: 0, y: 20 }, 1)
      .from(".action", { autoAlpha: 0, y: 20 }, 1.1);

    SplitText.create(".title", {
      type: "lines", mask: "lines", linesClass: "pb-[0.2em]", autoSplit: true,
      onSplit: (split) => gsap.from(split.lines, { yPercent: 105, duration: 1.1, ease: "power4.out", stagger: 0.1, delay: 0.6 }),
    });
  }, { scope: root });

  return (
    <section ref={root} className="relative grid min-h-screen content-end overflow-hidden bg-stone-200 p-4">
      <div className="art absolute inset-4 rounded-3xl bg-linear-to-br from-orange-300 via-rose-500 to-indigo-950" />
      <div className="relative p-8 text-white">
        <h1 className="title max-w-2xl text-5xl font-semibold leading-none tracking-tight sm:text-7xl">Sleep under a moving sky</h1>
        <p className="note mt-4 max-w-sm text-lg">Night trains with real beds, from city to city.</p>
        <button className="action mt-6 rounded-full bg-white px-7 py-3.5 text-slate-900">Find a train</button>
      </div>
    </section>
  );
}
