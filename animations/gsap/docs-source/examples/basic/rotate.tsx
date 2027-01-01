"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef, useState } from "react";

gsap.registerPlugin(useGSAP);

export default function Rotate() {
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  useGSAP(() => {
    gsap.to(".loader", { rotation: 360, duration: 1, ease: "none", repeat: -1 });
  }, { scope: root });

  useGSAP(() => {
    gsap.to(".arrow", { rotation: open ? 180 : 0, duration: 0.3, ease: "power2.out" });
  }, { scope: root, dependencies: [open] });

  return (
    <div ref={root} className="flex items-center gap-12">
      <div className="loader size-12 rounded-full border-4 border-slate-200 border-t-emerald-600" role="status" aria-label="Loading" />
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex items-center gap-3 rounded-lg border border-slate-300 px-5 py-3">
        Details
        <svg viewBox="0 0 20 20" className="arrow size-4" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden><path d="M4 7l6 6 6-6" /></svg>
      </button>
    </div>
  );
}
