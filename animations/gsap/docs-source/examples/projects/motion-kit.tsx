"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useRef, type ReactNode } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);
export { gsap, ScrollTrigger, SplitText, useGSAP };

// #region tokens
export const time = { fast: 0.25, base: 0.6, slow: 1 } as const;
export const ease = { out: "power3.out", inOut: "power3.inOut", title: "power4.out" } as const;

export const motionOk = "(prefers-reduced-motion: no-preference)";
export const wideMotionOk = "(min-width: 768px) and (prefers-reduced-motion: no-preference)";
// #endregion

// #region reveal
type RevealProps = { children: ReactNode; className?: string; y?: number; stagger?: number };

/** The direct children rise one by one when the box enters the screen. */
export function Reveal({ children, className, y = 32, stagger = 0.1 }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.matchMedia().add(motionOk, () => {
      gsap.from(ref.current!.children, {
        y, stagger, autoAlpha: 0, duration: time.slow, ease: ease.out,
        scrollTrigger: { trigger: ref.current, start: "top 82%", once: true },
      });
    });
  }, { scope: ref });

  return <div ref={ref} className={className}>{children}</div>;
}
// #endregion

// #region heading
type HeadingProps = { children: string; as?: "h1" | "h2"; className?: string; delay?: number };

/** Each line of the heading rises from behind a mask. */
export function SplitHeading({ children, as: Tag = "h2", className, delay = 0 }: HeadingProps) {
  const ref = useRef<HTMLHeadingElement>(null);

  useGSAP(() => {
    gsap.matchMedia().add(motionOk, () => {
      SplitText.create(ref.current, {
        type: "lines",
        mask: "lines",
        linesClass: "pb-[0.2em]", // room for letters like g and y
        autoSplit: true,
        onSplit: (split) => gsap.from(split.lines, {
          yPercent: 105, duration: 1.1, ease: ease.title, stagger: 0.1, delay,
          scrollTrigger: { trigger: ref.current, start: "top 85%", once: true },
        }),
      });
    });
  }, { scope: ref });

  return <Tag ref={ref} className={className}>{children}</Tag>;
}
// #endregion

// #region counter
export function Counter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const text = (n: number) => n.toLocaleString("en-US") + suffix;

  useGSAP(() => {
    gsap.matchMedia().add(motionOk, () => {
      const count = { value: 0 };
      gsap.to(count, {
        value: to, duration: 1.4, ease: "power2.out", snap: { value: 1 },
        scrollTrigger: { trigger: ref.current, start: "top 85%", once: true },
        onUpdate: () => { ref.current!.textContent = text(count.value); },
      });
    });
  });

  return <span className="tabular-nums"><span className="sr-only">{text(to)}</span><span ref={ref} aria-hidden>{text(to)}</span></span>;
}
// #endregion
