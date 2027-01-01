"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef } from "react";

gsap.registerPlugin(useGSAP);

export default function ImageZoom() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.timeline({ defaults: { duration: 1.2, ease: "power3.out" } })
      .from(".frame", { autoAlpha: 0, y: 40 })
      .from(".photo", { scale: 1.35 }, "<"); // the picture shrinks inside a still frame
  }, { scope: root });

  return (
    <div ref={root}>
      <div className="frame h-64 w-80 overflow-hidden rounded-2xl">
        {/* In your project, use <Image /> or <img /> here */}
        <svg viewBox="0 0 320 256" className="photo size-full" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Sun over green hills">
          <rect width="320" height="256" fill="#fcd9a5" />
          <circle cx="215" cy="95" r="38" fill="#f4743b" />
          <path d="M0 175 Q80 110 170 165 T320 150 V256 H0z" fill="#5b8c6e" />
          <path d="M0 215 Q110 160 210 205 T320 200 V256 H0z" fill="#24523f" />
        </svg>
      </div>
    </div>
  );
}
