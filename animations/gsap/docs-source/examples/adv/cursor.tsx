"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef } from "react";

gsap.registerPlugin(useGSAP);

export default function Cursor() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP((_, contextSafe) => {
    const area = root.current!;
    gsap.set(".cursor", { xPercent: -50, yPercent: -50 });

    // quickTo makes one tween and uses it again and again
    const xTo = gsap.quickTo(".cursor", "x", { duration: 0.4, ease: "power3" });
    const yTo = gsap.quickTo(".cursor", "y", { duration: 0.4, ease: "power3" });

    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const box = area.getBoundingClientRect();
      xTo(event.clientX - box.left);
      yTo(event.clientY - box.top);
    };
    const over = contextSafe!((event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const label = (event.target as HTMLElement).closest<HTMLElement>("[data-cursor]")?.dataset.cursor;
      if (label) area.querySelector(".cursor")!.textContent = label;
      gsap.to(".cursor", { autoAlpha: label ? 1 : 0, scale: label ? 1 : 0.3, duration: 0.3, ease: "power2.out", overwrite: "auto" });
    });
    const leave = contextSafe!(() => { gsap.to(".cursor", { autoAlpha: 0, duration: 0.2, overwrite: "auto" }); });

    area.addEventListener("pointermove", move);
    area.addEventListener("pointerover", over);
    area.addEventListener("pointerleave", leave);
    return () => {
      area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerover", over);
      area.removeEventListener("pointerleave", leave);
    };
  }, { scope: root });

  return (
    <div ref={root} className="relative grid min-h-screen grid-cols-2 items-center gap-5 overflow-hidden bg-stone-100 p-8">
      <a href="#film" data-cursor="Play" className="h-56 rounded-3xl bg-linear-to-br from-amber-200 to-orange-600" aria-label="Play the film" />
      <a href="#case" data-cursor="Open" className="h-56 rounded-3xl bg-linear-to-br from-teal-200 to-emerald-800" aria-label="Open the project" />
      <div aria-hidden className="cursor pointer-events-none invisible absolute left-0 top-0 grid size-20 place-items-center rounded-full bg-slate-950 text-sm text-white">Open</div>
    </div>
  );
}
