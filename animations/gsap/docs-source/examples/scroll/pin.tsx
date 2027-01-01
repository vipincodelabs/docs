"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function Pin() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.timeline({
      scrollTrigger: {
        trigger: ".stage",
        start: "top top",
        end: "+=1200",      // stay for 1200px of scrolling
        pin: true,
        scrub: 1,
        anticipatePin: 1,
      },
    })
      .from(".cup", { yPercent: 120, rotation: -20 })
      .from(".words", { opacity: 0, y: 30 }, "-=0.2")
      .to({}, { duration: 0.3 }); // a short rest before the page moves on
  }, { scope: root });

  return (
    <div ref={root}>
      <p className="grid h-[70vh] place-items-center text-lg">Scroll down</p>
      <section className="stage grid h-screen place-content-center justify-items-center gap-6 overflow-hidden bg-emerald-900 text-white">
        <div className="cup size-40 rounded-b-[4rem] rounded-t-lg bg-amber-300" />
        <p className="words text-2xl font-semibold">The page waits for this.</p>
      </section>
      <p className="grid h-screen place-items-center text-lg">And then it goes on</p>
    </div>
  );
}
