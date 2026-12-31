"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function Multiple() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.set(".tile", { opacity: 0, y: 40 });

    // One call for many elements. Tiles that arrive together animate together.
    ScrollTrigger.batch(".tile", {
      start: "top 90%",
      once: true,
      onEnter: (tiles) => gsap.to(tiles, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.08 }),
    });
  }, { scope: root });

  return (
    <div ref={root} className="p-6">
      <p className="grid h-[60vh] place-items-center text-lg">Scroll down</p>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {Array.from({ length: 18 }, (_, i) => <div key={i} className={`tile h-44 rounded-2xl ${["bg-amber-300", "bg-emerald-400", "bg-sky-300", "bg-rose-300"][i % 4]}`} />)}
      </div>
    </div>
  );
}
