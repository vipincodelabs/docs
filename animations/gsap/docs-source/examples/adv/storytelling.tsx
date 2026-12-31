"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function Storytelling() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.set(".line-2, .line-3", { autoAlpha: 0, y: 30 });

    gsap.timeline({
      defaults: { duration: 1, ease: "power1.inOut" },
      scrollTrigger: {
        trigger: ".stage", start: "top top", end: "+=2400", pin: true, scrub: 1,
        snap: { snapTo: "labels", duration: { min: 0.2, max: 0.7 }, ease: "power1.inOut" },
      },
    })
      .addLabel("night")
      .to(".line-1", { autoAlpha: 0, y: -30 })
      .to(".sky", { backgroundColor: "#f7b267" }, "<")
      .to(".sun", { yPercent: -160 }, "<")
      .to(".star", { opacity: 0, stagger: 0.05 }, "<")
      .to(".line-2", { autoAlpha: 1, y: 0 }, "<0.4")
      .addLabel("morning")
      .to(".line-2", { autoAlpha: 0, y: -30 }, "+=0.3")
      .to(".sky", { backgroundColor: "#8ecae6" }, "<")
      .to(".sun", { yPercent: -290, x: () => window.innerWidth * 0.38, scale: 0.7 }, "<")
      .to(".boat", { x: () => window.innerWidth * 0.5 }, "<")
      .to(".line-3", { autoAlpha: 1, y: 0 }, "<0.4")
      .addLabel("day");
  }, { scope: root });

  const line = "absolute inset-x-0 top-[16%] px-6 text-center text-3xl font-semibold sm:text-4xl";
  return (
    <div ref={root}>
      <section className="stage sky relative h-screen overflow-hidden bg-[#14213d]">
        {[12, 28, 47, 66, 84].map((left, i) => <span key={left} className="star absolute size-1.5 rounded-full bg-white" style={{ left: `${left}%`, top: `${8 + (i % 3) * 12}%` }} />)}
        <p className={`line-1 ${line} text-white`}>At night the harbor sleeps.</p>
        <p className={`line-2 ${line} text-slate-900`}>At five the light arrives.</p>
        <p className={`line-3 ${line} text-slate-900`}>By eight the boats are out.</p>
        <div className="sun absolute bottom-[8%] left-1/2 -ml-12 size-24 rounded-full bg-[#fff1c1]" />
        <div className="absolute inset-x-0 bottom-0 h-[34%] bg-[#1d4e6b]" />
        <svg viewBox="0 0 100 80" className="boat absolute bottom-[28%] left-[12%] w-24" aria-hidden><path d="M50 4 L50 50 L18 50z" fill="#fff" /><path d="M54 14 L54 50 L78 50z" fill="#fde2c4" /><path d="M6 55 H94 L80 74 H20z" fill="#c2410c" /></svg>
      </section>
      <p className="grid h-[70vh] place-items-center text-lg">The page goes on</p>
    </div>
  );
}
