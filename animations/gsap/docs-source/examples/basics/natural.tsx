"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef } from "react";

gsap.registerPlugin(useGSAP);

function Card({ name }: { name: string }) {
  return (
    <div className={`${name} w-52 rounded-2xl bg-slate-100 p-5`}>
      <div className="item h-24 rounded-xl bg-amber-400" />
      <p className="item mt-4 text-lg font-semibold">Lisbon</p>
      <p className="item text-sm text-slate-600">3 nights by the sea</p>
      <div className="item mt-4 rounded-lg bg-slate-900 py-2 text-center text-sm text-white">Book</div>
    </div>
  );
}

export default function Natural() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    // Everything at once, same speed, far away
    gsap.from(".flat .item", { opacity: 0, y: 80, duration: 1, ease: "none" });

    // Soft stop, small distance, a clear order
    gsap.from(".soft .item", { opacity: 0, y: 24, duration: 0.8, ease: "power3.out", stagger: 0.08 });
  }, { scope: root });

  return (
    <div ref={root} className="flex flex-wrap justify-center gap-10">
      <div><p className="mb-3 text-sm text-slate-600">Like a machine</p><Card name="flat" /></div>
      <div><p className="mb-3 text-sm text-slate-600">Natural</p><Card name="soft" /></div>
    </div>
  );
}
