"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef, useState } from "react";

gsap.registerPlugin(useGSAP);

const steps = ["cart", "address", "done"];

export default function Labels() {
  const root = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline>(null);
  const [step, setStep] = useState("cart");

  useGSAP(() => {
    tl.current = gsap.timeline({ paused: true, defaults: { duration: 0.6, ease: "power2.inOut" } })
      .addLabel("cart")
      .to(".track", { xPercent: -100 })
      .to(".line", { scaleX: 0.5 }, "<")
      .addLabel("address")
      .to(".track", { xPercent: -200 })
      .to(".line", { scaleX: 1 }, "<")
      .addLabel("done");
  }, { scope: root });

  const goTo = (label: string) => {
    setStep(label);
    tl.current?.tweenTo(label);
  };

  return (
    <div ref={root} className="w-72">
      <div className="flex gap-2">
        {steps.map((label) => (
          <button key={label} onClick={() => goTo(label)} aria-pressed={step === label} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm aria-pressed:bg-slate-900 aria-pressed:text-white">{label}</button>
        ))}
      </div>
      <div className="mt-4 h-1.5 bg-slate-200"><div className="line h-full origin-left scale-x-0 bg-emerald-600" /></div>
      <div className="mt-4 overflow-hidden rounded-xl bg-slate-100">
        <div className="track flex">
          {["2 books, 1 pen", "14 Lake Street", "Thank you!"].map((text) => (
            <p key={text} className="w-full shrink-0 px-6 py-10 text-center text-lg font-semibold">{text}</p>
          ))}
        </div>
      </div>
    </div>
  );
}
