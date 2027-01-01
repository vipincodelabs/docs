"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef } from "react";

gsap.registerPlugin(useGSAP);

export default function Fade() {
  const root = useRef<HTMLDivElement>(null);
  const { contextSafe } = useGSAP({ scope: root });

  const show = contextSafe(() => gsap.to(".message", { autoAlpha: 1, duration: 0.4, ease: "power1.out", overwrite: true }));
  const hide = contextSafe(() => gsap.to(".message", { autoAlpha: 0, duration: 0.25, ease: "power1.in", overwrite: true }));

  return (
    <div ref={root} className="flex flex-col items-center gap-5">
      <div className="flex gap-2">
        <button onClick={show} className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white">Fade in</button>
        <button onClick={hide} className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white">Fade out</button>
      </div>
      <p className="message invisible rounded-xl bg-emerald-100 px-6 py-5 text-emerald-900 opacity-0">Your order is on the way.</p>
    </div>
  );
}
