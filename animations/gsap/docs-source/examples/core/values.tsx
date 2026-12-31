"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef } from "react";

gsap.registerPlugin(useGSAP);

export default function Values() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.to(".bar", {
      // A function runs once for each target: index, element, all targets
      scaleY: (index) => 1 + index,
      backgroundColor: gsap.utils.wrap(["#059669", "#f59e0b", "#f43f5e"]),
      duration: "random(0.6, 1.6)",
      ease: "power3.out",
    });
  }, { scope: root });

  return (
    <div ref={root} className="flex h-48 items-end gap-3">
      {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="bar h-7 w-8 origin-bottom bg-slate-300" />)}
    </div>
  );
}
