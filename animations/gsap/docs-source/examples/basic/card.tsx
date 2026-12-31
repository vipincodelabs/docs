"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef } from "react";

gsap.registerPlugin(useGSAP);

export default function CardHover() {
  const root = useRef<HTMLAnchorElement>(null);
  const hover = useRef<gsap.core.Timeline>(null);

  useGSAP(() => {
    hover.current = gsap.timeline({ paused: true, defaults: { duration: 0.4, ease: "power2.out" } })
      .to(root.current, { y: -8 })
      .to(".shadow", { opacity: 1 }, "<")
      .to(".art", { scale: 1.08 }, "<")
      .to(".more", { x: 6 }, "<");
  }, { scope: root });

  return (
    <a
      ref={root}
      href="#details"
      onPointerEnter={() => hover.current?.play()}
      onPointerLeave={() => hover.current?.reverse()}
      onFocus={() => hover.current?.play()}
      onBlur={() => hover.current?.reverse()}
      className="relative block w-72 rounded-2xl"
    >
      {/* The shadow is ready from the start. We only change its opacity. */}
      <span className="shadow absolute inset-0 rounded-2xl opacity-0 shadow-2xl" />
      <span className="relative block overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <span className="block overflow-hidden"><span className="art block h-40 bg-linear-to-br from-amber-200 to-orange-500" /></span>
        <span className="block p-5">
          <strong className="block text-lg">Clay cup</strong>
          <span className="more mt-1 inline-block text-emerald-700">Read more →</span>
        </span>
      </span>
    </a>
  );
}
