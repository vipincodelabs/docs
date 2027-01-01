"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef } from "react";

gsap.registerPlugin(useGSAP);

export default function ImageReveal() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.timeline()
      .from(".cover", { scaleX: 0, transformOrigin: "left", duration: 0.6, ease: "power3.inOut" })
      .set(".photo", { autoAlpha: 1 })
      .to(".cover", { scaleX: 0, transformOrigin: "right", duration: 0.6, ease: "power3.inOut" })
      .from(".photo", { scale: 1.3, duration: 1.2, ease: "power3.out" }, "<");
  }, { scope: root });

  return (
    <div ref={root} className="relative h-64 w-80 overflow-hidden rounded-2xl">
      <div className="photo invisible h-full bg-linear-to-br from-teal-200 via-teal-500 to-slate-900" role="img" aria-label="Deep sea colors" />
      <div className="cover absolute inset-0 bg-amber-400" />
    </div>
  );
}
