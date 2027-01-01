"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const rows = [
  { title: "Grown here", text: "Every leaf comes from our own field.", art: "from-lime-200 to-emerald-700" },
  { title: "Picked at six", text: "We cut the salad before the sun is hot.", art: "from-amber-100 to-orange-500" },
  { title: "At your door by nine", text: "On a bike, in a box you can use again.", art: "from-sky-200 to-indigo-600" },
];

export default function ScrollReveal() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.utils.toArray<HTMLElement>(".row").forEach((row) => {
      const q = gsap.utils.selector(row);
      gsap.timeline({
        defaults: { duration: 0.8, ease: "power3.out" },
        scrollTrigger: { trigger: row, start: "top 70%", once: true },
      })
        .fromTo(q(".art"), { clipPath: "inset(100% 0% 0% 0% round 24px)" }, { clipPath: "inset(0% 0% 0% 0% round 24px)", duration: 1 })
        .from(q(".words > *"), { y: 30, opacity: 0, stagger: 0.1 }, "-=0.6");
    });
  }, { scope: root });

  return (
    <div ref={root} className="mx-auto max-w-3xl px-6">
      <p className="grid h-[60vh] place-items-center text-lg">Scroll down</p>
      {rows.map((row) => (
        <section key={row.title} className="row my-24 grid items-center gap-8 sm:grid-cols-2">
          <div className={`art h-64 rounded-3xl bg-linear-to-br ${row.art}`} />
          <div className="words"><h2 className="text-3xl font-semibold">{row.title}</h2><p className="mt-3 text-slate-600">{row.text}</p></div>
        </section>
      ))}
    </div>
  );
}
