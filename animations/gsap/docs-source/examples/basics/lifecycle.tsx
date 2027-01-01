"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef, useState } from "react";

gsap.registerPlugin(useGSAP);

export default function Lifecycle() {
  const root = useRef<HTMLDivElement>(null);
  const tween = useRef<gsap.core.Tween>(null);
  const [step, setStep] = useState("waiting");

  useGSAP(() => {
    tween.current = gsap.to(".box", {
      x: 200,
      duration: 1.5,
      paused: true,
      onStart: () => setStep("started"),
      onComplete: () => setStep("complete"),
      onReverseComplete: () => setStep("back at the start"),
    });
  }, { scope: root });

  return (
    <div ref={root} className="w-72">
      <div className="box size-14 rounded-xl bg-emerald-600" />
      <p className="my-5 text-slate-600" aria-live="polite">State: <strong>{step}</strong></p>
      <div className="flex gap-2">
        <button onClick={() => tween.current?.play()} className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white">Play</button>
        <button onClick={() => tween.current?.reverse()} className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white">Reverse</button>
      </div>
    </div>
  );
}
