"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/** Each function sets up one section. The main hook calls them in page order. */
function intro() {
  SplitText.create(".intro-title", {
    type: "lines", mask: "lines", autoSplit: true,
    onSplit: (split) => gsap.from(split.lines, { yPercent: 100, duration: 1, ease: "power4.out", stagger: 0.1 }),
  });
  gsap.to(".intro-art", { scale: 1.2, ease: "none", scrollTrigger: { trigger: ".intro", start: "top top", end: "bottom top", scrub: true } });
}

function steps() {
  const cards = gsap.utils.toArray<HTMLElement>(".step-card");
  gsap.timeline({ scrollTrigger: { trigger: ".steps", start: "top top", end: `+=${cards.length * 500}`, pin: true, scrub: 1 } })
    .from(cards, { yPercent: 140, rotation: (i) => (i % 2 ? 12 : -12), stagger: 0.6, duration: 1, ease: "power2.out" })
    .to({}, { duration: 0.4 });
}

function ending() {
  gsap.from(".end-word", {
    yPercent: 60, opacity: 0, duration: 0.8, stagger: 0.12, ease: "power3.out",
    scrollTrigger: { trigger: ".ending", start: "top 60%", toggleActions: "play none none reverse" },
  });
}

export default function MultiSection() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    intro();
    steps();
    ending();
  }, { scope: root });

  return (
    <div ref={root} className="overflow-x-clip">
      <section className="intro relative grid h-screen place-items-center overflow-hidden text-white">
        <div className="intro-art absolute inset-0 bg-linear-to-br from-emerald-700 to-slate-950" />
        <h2 className="intro-title relative max-w-lg px-6 text-center text-5xl font-semibold leading-tight">A kitchen that cleans itself</h2>
      </section>
      <section className="steps relative h-screen overflow-hidden bg-stone-100">
        {["Cook", "Leave", "Come back"].map((name, i) => (
          <div key={name} className="step-card absolute inset-0 m-auto grid h-56 w-72 place-items-center rounded-3xl text-3xl font-semibold shadow-xl" style={{ translate: `${i * 14}px ${i * 14}px`, background: ["#fcd34d", "#6ee7b7", "#7dd3fc"][i] }}>{i + 1}. {name}</div>
        ))}
      </section>
      <section className="ending flex h-screen flex-wrap content-center justify-center gap-x-4 bg-slate-950 text-5xl font-semibold text-white">
        {["Go", "sit", "down."].map((word) => <span key={word} className="end-word">{word}</span>)}
      </section>
    </div>
  );
}
