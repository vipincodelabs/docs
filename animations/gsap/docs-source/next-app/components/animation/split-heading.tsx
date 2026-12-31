"use client";

import { gsap, motionOk, SplitText, useGSAP } from "@/lib/gsap";
import { useRef } from "react";

export function SplitHeading({ children, className = "" }: { children: string; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useGSAP(() => {
    gsap.matchMedia().add(motionOk, () => {
      SplitText.create(ref.current, {
        type: "lines",
        mask: "lines",
        linesClass: "pb-[0.2em]", // room for letters like g and y
        autoSplit: true, // waits for the web font, and splits again after a resize
        onSplit: (split) => {
          gsap.set(ref.current, { visibility: "visible" });
          return gsap.from(split.lines, { yPercent: 105, duration: 1, stagger: 0.1 });
        },
      });
    });
  }, { scope: ref });

  return <h1 ref={ref} className={`gsap-hide ${className}`}>{children}</h1>;
}
