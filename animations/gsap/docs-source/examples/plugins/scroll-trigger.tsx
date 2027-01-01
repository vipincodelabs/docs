"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function ScrollTriggerDemo() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.from(".photo", {
      scale: 0.7,
      rotation: -8,
      opacity: 0,
      duration: 0.8,
      ease: "power3.out",
      scrollTrigger: { trigger: ".photo", start: "top 75%", toggleActions: "play none none reverse" },
    });
  }, { scope: root });

  return (
    <div ref={root} className="bg-stone-100">
      <p className="grid h-screen place-items-center text-xl">Scroll down</p>
      <div className="grid h-screen place-items-center">
        <div className="photo h-56 w-72 rounded-2xl bg-linear-to-br from-amber-300 to-rose-600" />
      </div>
    </div>
  );
}
