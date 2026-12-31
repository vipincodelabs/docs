"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef } from "react";

gsap.registerPlugin(useGSAP);

export default function OneTween() {
  const root = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLParagraphElement>(null);

  useGSAP(() => {
    const tween = gsap.to(".box", {
      x: 200,
      rotation: 180,
      duration: 2,
      ease: "power2.out",
      onUpdate: () => {
        label.current!.textContent = `${Math.round(tween.progress() * 100)}% done`;
      },
    });
  }, { scope: root });

  return (
    <div ref={root} className="w-72">
      <div className="box size-16 rounded-xl bg-emerald-600" />
      <p ref={label} className="mt-5 tabular-nums text-slate-600">0% done</p>
    </div>
  );
}
