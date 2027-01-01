"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef } from "react";

gsap.registerPlugin(useGSAP);

export default function SvgAnimation() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.timeline({ defaults: { ease: "back.out(1.7)", duration: 0.6 } })
      .from(".pot", { scale: 0, transformOrigin: "50% 100%" })
      .from(".stem", { scaleY: 0, transformOrigin: "50% 100%", ease: "power2.out" }, "-=0.2")
      .from(".leaf", { scale: 0, transformOrigin: (i) => (i % 2 ? "0% 100%" : "100% 100%"), stagger: 0.12 }, "-=0.3")
      .from(".flower", { scale: 0, rotation: -120, transformOrigin: "50% 50%" }, "-=0.2")
      .to(".plant", { rotation: 3, svgOrigin: "100 190", duration: 1.5, ease: "sine.inOut", repeat: 5, yoyo: true });
  }, { scope: root });

  return (
    <div ref={root}>
      <svg viewBox="0 0 200 260" className="h-72" role="img" aria-label="A flower grows from a pot">
        <g className="plant">
          <rect className="stem" x="97" y="80" width="6" height="112" rx="3" fill="#2f7d54" />
          <path className="leaf" d="M97 160 C60 160 50 135 48 125 C75 122 95 138 97 160z" fill="#3fa36f" />
          <path className="leaf" d="M103 135 C140 135 150 110 152 100 C125 97 105 113 103 135z" fill="#3fa36f" />
          <g className="flower">
            {[0, 60, 120, 180, 240, 300].map((turn) => <ellipse key={turn} cx="100" cy="50" rx="13" ry="22" fill="#f59e0b" transform={`rotate(${turn} 100 72)`} />)}
            <circle cx="100" cy="72" r="13" fill="#78350f" />
          </g>
        </g>
        <path className="pot" d="M62 190 H138 L128 250 H72z" fill="#c2410c" />
      </svg>
    </div>
  );
}
