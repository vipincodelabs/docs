"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef, useState } from "react";

gsap.registerPlugin(useGSAP);

export default function Callbacks() {
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const number = useRef<HTMLSpanElement>(null);
  const [message, setMessage] = useState("Ready");
  const { contextSafe } = useGSAP({ scope: root });

  const upload = contextSafe(() => {
    gsap.fromTo(bar.current, { scaleX: 0 }, {
      scaleX: 1,
      duration: 2,
      ease: "power1.inOut",
      overwrite: true,
      onStart: () => setMessage("Uploading"),
      // Runs on every frame, so write to the page directly. Do not set state here.
      onUpdate: () => { number.current!.textContent = `${Math.round(Number(gsap.getProperty(bar.current, "scaleX")) * 100)}%`; },
      onComplete: () => setMessage("Finished"),
    });
  });

  return (
    <div ref={root} className="w-72">
      <button onClick={upload} className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white">Upload</button>
      <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-200">
        <div ref={bar} className="h-full origin-left scale-x-0 bg-emerald-600" />
      </div>
      <p className="mt-3 flex justify-between text-sm"><span aria-live="polite">{message}</span><span ref={number}>0%</span></p>
    </div>
  );
}
