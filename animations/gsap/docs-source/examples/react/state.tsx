"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef, useState } from "react";

gsap.registerPlugin(useGSAP);

export default function StateDriven() {
  const root = useRef<HTMLDivElement>(null);
  const [plan, setPlan] = useState<"month" | "year">("month");

  useGSAP(() => {
    gsap.to(".thumb", { xPercent: plan === "year" ? 100 : 0, duration: 0.35, ease: "power3.out" });
    gsap.fromTo(".price", { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3 });
  }, { scope: root, dependencies: [plan] }); // run again when plan changes

  return (
    <div ref={root} className="w-64 text-center">
      <div className="relative grid grid-cols-2 rounded-full bg-slate-100 p-1">
        <span className="thumb absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-white shadow" />
        {(["month", "year"] as const).map((name) => <button key={name} onClick={() => setPlan(name)} aria-pressed={plan === name} className="relative py-2">{name}</button>)}
      </div>
      <p className="price mt-6 text-5xl font-semibold">{plan === "year" ? "$90" : "$9"}</p>
    </div>
  );
}
