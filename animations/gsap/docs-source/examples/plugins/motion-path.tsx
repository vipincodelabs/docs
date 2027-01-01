"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, MotionPathPlugin);

export default function MotionPathDemo() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.to(".plane", {
      duration: 4,
      ease: "power1.inOut",
      motionPath: {
        path: ".route",
        align: ".route",
        alignOrigin: [0.5, 0.5], // the middle of the plane sits on the line
        autoRotate: true,        // the nose follows the curve
      },
    });
  }, { scope: root });

  return (
    <div ref={root} className="w-full max-w-lg">
      <svg viewBox="0 0 500 220" className="w-full overflow-visible" role="img" aria-label="A plane flies along a curved route">
        <path className="route" d="M30 180 C 130 20, 220 20, 260 110 S 400 210, 470 50" fill="none" stroke="#94a3b8" strokeWidth="2" strokeDasharray="6 8" />
        <circle cx="30" cy="180" r="6" fill="#059669" />
        <circle cx="470" cy="50" r="6" fill="#f43f5e" />
        <path className="plane" d="M0 8 L30 16 L0 24 L7 16 Z" fill="#0f172a" />
      </svg>
    </div>
  );
}
