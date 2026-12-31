"use client";

import { gsap, motionOk, useGSAP } from "@/lib/gsap";
import { useRef, type ReactNode } from "react";

type Props = { children: ReactNode; className?: string; y?: number; stagger?: number };

/** The direct children rise one by one when the box enters the screen. */
export function Reveal({ children, className = "", y = 32, stagger = 0.1 }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.matchMedia().add(motionOk, () => {
      gsap.set(ref.current, { visibility: "visible" }); // the CSS class hid it until now
      gsap.from(ref.current!.children, {
        y,
        stagger,
        autoAlpha: 0,
        scrollTrigger: { trigger: ref.current, start: "top 82%", once: true },
      });
    });
  }, { scope: ref });

  return <div ref={ref} className={`gsap-hide ${className}`}>{children}</div>;
}
