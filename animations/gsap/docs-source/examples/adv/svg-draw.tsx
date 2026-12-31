"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger, DrawSVGPlugin, MotionPathPlugin);

export default function SvgDraw() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.timeline({
      defaults: { ease: "none", duration: 1 },
      scrollTrigger: { trigger: ".trail", start: "top 60%", end: "bottom 60%", scrub: 1 },
    })
      .from(".road", { drawSVG: "0%" })
      .to(".walker", { motionPath: { path: ".road", align: ".road", alignOrigin: [0.5, 0.5] } }, 0)
      .from(".stop", { scale: 0, transformOrigin: "50% 50%", duration: 0.08, stagger: 0.3 }, 0.1);
  }, { scope: root });

  return (
    <div ref={root}>
      <p className="grid h-[60vh] place-items-center text-lg">Scroll to walk</p>
      <svg viewBox="0 0 300 900" className="trail mx-auto w-full max-w-xs" fill="none" aria-hidden>
        <path d="M150 20 C 320 160, 20 260, 150 420 S 280 680, 150 880" stroke="#e2e8f0" strokeWidth="8" />
        <path className="road" d="M150 20 C 320 160, 20 260, 150 420 S 280 680, 150 880" stroke="#059669" strokeWidth="8" strokeLinecap="round" />
        {[[203, 119], [150, 420], [248, 635]].map(([x, y]) => <circle key={y} className="stop" cx={x} cy={y} r="16" fill="#fff" stroke="#f59e0b" strokeWidth="6" />)}
        <circle className="walker" cx="150" cy="20" r="12" fill="#0f172a" />
      </svg>
      <div className="h-[60vh]" />
    </div>
  );
}
