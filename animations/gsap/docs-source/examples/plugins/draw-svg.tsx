"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, DrawSVGPlugin);

export default function DrawSvgDemo() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.timeline({ defaults: { ease: "power2.inOut" } })
      .from(".ring", { drawSVG: "0%", duration: 1 })
      .from(".tick", { drawSVG: "0%", duration: 0.4, ease: "power2.out" }, "-=0.2")
      .from(".text", { opacity: 0, y: 10, duration: 0.4 }, "<0.2");
  }, { scope: root });

  return (
    <div ref={root} className="text-center">
      <svg viewBox="0 0 120 120" className="mx-auto size-32" fill="none" stroke="#059669" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <circle className="ring" cx="60" cy="60" r="50" />
        <path className="tick" d="M38 62 L54 78 L84 46" />
      </svg>
      <p className="text mt-4 text-lg font-semibold">Payment received</p>
    </div>
  );
}
