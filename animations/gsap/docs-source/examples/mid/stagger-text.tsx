"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, SplitText);

export default function StaggerText() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    SplitText.create(".copy", {
      type: "lines",
      mask: "lines",     // a clipping box around each line
      autoSplit: true,   // split again when the width or the font changes
      onSplit: (split) => gsap.from(split.lines, {
        yPercent: 100,
        duration: 0.8,
        ease: "power3.out",
        stagger: 0.1,
      }),
    });
  }, { scope: root });

  return (
    <div ref={root} className="max-w-md">
      <p className="copy text-2xl font-medium leading-snug">We repair old radios. We clean them, fix them, and send them home, ready for forty more years of music.</p>
    </div>
  );
}
