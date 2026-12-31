"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, SplitText);

export default function SplitTextDemo() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    SplitText.create(".title", {
      type: "words, chars",
      onSplit: (split) => gsap.from(split.chars, {
        yPercent: 60,
        opacity: 0,
        duration: 0.6,
        ease: "power3.out",
        stagger: 0.02,
      }),
    });
  }, { scope: root });

  return (
    <div ref={root} className="max-w-lg text-center">
      <h2 className="title text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">Good bread takes two days</h2>
    </div>
  );
}
