"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

export default function TextReveal() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    SplitText.create(".statement", {
      type: "words",
      onSplit: (split) => gsap.from(split.words, {
        opacity: 0.15,
        ease: "none",
        stagger: 0.1,
        scrollTrigger: { trigger: ".statement", start: "top 75%", end: "bottom 45%", scrub: true },
      }),
    });
  }, { scope: root });

  return (
    <div ref={root} className="px-6">
      <p className="grid h-[70vh] place-items-center text-lg">Scroll at your reading speed</p>
      <p className="statement mx-auto max-w-2xl text-4xl font-semibold leading-tight tracking-tight">We do not make chairs for a room. We make them for the people who stay at the table after dinner.</p>
      <div className="h-[80vh]" />
    </div>
  );
}
