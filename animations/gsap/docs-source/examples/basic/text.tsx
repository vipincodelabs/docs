"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef } from "react";

gsap.registerPlugin(useGSAP);

export default function TextLines() {
  const root = useRef<HTMLHeadingElement>(null);

  useGSAP(() => {
    gsap.from(".line", { yPercent: 110, duration: 0.9, ease: "power4.out", stagger: 0.12 });
  }, { scope: root });

  return (
    <h2 ref={root} className="text-4xl font-semibold tracking-tight sm:text-5xl">
      {["Slow mornings.", "Strong coffee."].map((text) => (
        <span key={text} className="block overflow-hidden pb-2"><span className="line block">{text}</span></span>
      ))}
    </h2>
  );
}
