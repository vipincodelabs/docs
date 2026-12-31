"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef } from "react";

gsap.registerPlugin(useGSAP);

export default function Steps() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const tl = gsap.timeline({ defaults: { duration: 0.4, ease: "power2.out" } });

    gsap.utils.toArray<HTMLElement>(".step").forEach((step) => {
      const q = gsap.utils.selector(step); // search only inside this step
      tl.from(q(".dot"), { scale: 0, ease: "back.out(2)" })
        .from(q(".label"), { x: -12, opacity: 0 }, "<0.1");

      const line = q(".line"); // the last step has no line
      if (line.length) tl.from(line, { scaleY: 0, transformOrigin: "top", ease: "none" });
    });
  }, { scope: root });

  return (
    <div ref={root}>
      {["Order placed", "Packed", "On the way", "Delivered"].map((name, i, all) => (
        <div key={name} className="step grid grid-cols-[2rem_1fr] gap-x-4">
          <span className="dot grid size-8 place-items-center rounded-full bg-emerald-700 text-sm text-white">{i + 1}</span>
          <span className="label self-center font-medium">{name}</span>
          {i < all.length - 1 && <span className="line my-1 h-10 w-0.5 justify-self-center bg-emerald-700" />}
        </div>
      ))}
    </div>
  );
}
