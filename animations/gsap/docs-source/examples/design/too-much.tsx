"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef, useState } from "react";

gsap.registerPlugin(useGSAP);

export default function TooMuch() {
  const root = useRef<HTMLDivElement>(null);
  const [calm, setCalm] = useState(false);

  useGSAP(() => {
    if (calm) {
      gsap.from(".piece", { y: 20, opacity: 0, duration: 0.7, ease: "power3.out", stagger: 0.08 });
      return;
    }
    gsap.from(".title", { x: -300, rotation: -20, duration: 1.2, ease: "elastic.out(1, 0.3)" });
    gsap.from(".text", { scale: 3, opacity: 0, duration: 1, ease: "bounce.out" });
    gsap.from(".price", { rotation: 720, scale: 0, duration: 1.5 });
    gsap.to(".cta", { scale: 1.12, duration: 0.35, repeat: 9, yoyo: true });
  }, { scope: root, dependencies: [calm], revertOnUpdate: true });

  return (
    <div ref={root} className="w-72 text-center">
      <button onClick={() => setCalm(!calm)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm">Show the {calm ? "loud" : "calm"} version</button>
      <div className="mt-6 rounded-3xl bg-stone-100 p-8">
        <h2 className="title piece text-3xl font-semibold">Weekend pass</h2>
        <p className="text piece mt-2 text-slate-600">All museums, two days.</p>
        <p className="price piece my-5 text-5xl font-semibold">$24</p>
        <div className="cta piece rounded-full bg-emerald-700 py-3 text-white">Get the pass</div>
      </div>
    </div>
  );
}
