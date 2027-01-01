"use client";

import { useRef, useState } from "react";
import { Reveal, SplitHeading, ease, gsap, motionOk, time, useGSAP } from "./motion-kit";

const colors = [
  { name: "Sand", body: "#d8b98a", room: "#f4ece0" },
  { name: "Sea", body: "#4d8a94", room: "#dcebec" },
  { name: "Brick", body: "#b4532f", room: "#f5e2da" },
];

// #region picture
/** A speaker with four layers. The scroll timeline pulls them apart. */
function Speaker() {
  return (
    <svg viewBox="0 0 400 420" className="speaker h-full overflow-visible" role="img" aria-label="A small round speaker">
      <g className="layer-feet"><rect x="140" y="352" width="22" height="26" rx="8" fill="#334155" /><rect x="238" y="352" width="22" height="26" rx="8" fill="#334155" /></g>
      <rect className="layer-body body" x="70" y="60" width="260" height="300" rx="80" fill={colors[0].body} />
      <g className="layer-cone"><circle cx="200" cy="225" r="92" fill="#1e293b" /><circle className="cone" cx="200" cy="225" r="58" fill="#475569" /><circle cx="200" cy="225" r="22" fill="#0f172a" /></g>
      <g className="layer-knob"><circle cx="200" cy="95" r="17" fill="#f8fafc" /><rect x="198" y="80" width="4" height="14" rx="2" fill="#1e293b" /></g>
    </svg>
  );
}
// #endregion

// #region exploded
function Exploded() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    gsap.matchMedia().add(motionOk, () => {
      gsap.timeline({
        defaults: { duration: 1, ease: "power1.inOut" },
        scrollTrigger: { trigger: root.current, start: "top top", end: "+=2000", pin: true, scrub: 1 },
      })
        .to(".speaker", { scale: 0.8 })
        .to(".layer-knob", { y: -90 }, "<")
        .to(".layer-cone", { x: 150 }, "<")
        .to(".layer-body", { x: -90 }, "<")
        .to(".layer-feet", { y: 60 }, "<")
        .from(".part", { autoAlpha: 0, y: 16, stagger: 0.4, duration: 0.4 })
        .to({}, { duration: 0.6 }) // time to read
        .to(".part", { autoAlpha: 0, duration: 0.3 })
        .to(".layer-knob, .layer-feet", { y: 0 })
        .to(".layer-cone, .layer-body", { x: 0 }, "<")
        .to(".speaker", { scale: 1 }, "<");
    });
  }, { scope: root });

  return (
    <section ref={root} className="relative grid h-screen place-items-center overflow-hidden bg-[#f4ece0]">
      <div className="h-[60vh]"><Speaker /></div>
      <ul className="absolute inset-x-6 bottom-6 mx-auto grid max-w-3xl grid-cols-3 gap-4 text-center text-sm">
        {[["Knob", "One turn, no app"], ["Body", "Old cork, pressed"], ["Cone", "Made from paper"]].map(([name, text]) => <li key={name} className="part"><strong className="block text-base">{name}</strong>{text}</li>)}
      </ul>
    </section>
  );
}
// #endregion

// #region colors
function Colors() {
  const root = useRef<HTMLElement>(null);
  const [color, setColor] = useState(0);
  const [playing, setPlaying] = useState(false);

  useGSAP(() => {
    gsap.timeline({ defaults: { duration: time.base, ease: ease.inOut, overwrite: "auto" } })
      .to(".body", { fill: colors[color].body })
      .to(root.current, { backgroundColor: colors[color].room }, "<");
  }, { scope: root, dependencies: [color] });

  useGSAP(() => {
    if (!playing) return;
    gsap.to(".cone", { scale: 1.12, transformOrigin: "50% 50%", duration: 0.25, repeat: -1, yoyo: true, ease: "sine.inOut" });
  }, { scope: root, dependencies: [playing], revertOnUpdate: true });

  return (
    <section ref={root} style={{ backgroundColor: colors[0].room }} className="grid min-h-screen content-center justify-items-center gap-8 px-6 py-16 text-center">
      <SplitHeading className="text-4xl font-semibold tracking-tight sm:text-5xl">Choose your color</SplitHeading>
      <div className="h-72"><Speaker /></div>
      <div className="flex flex-wrap justify-center gap-2">
        {colors.map((item, i) => <button key={item.name} onClick={() => setColor(i)} aria-pressed={i === color} className="rounded-full border border-slate-500 px-5 py-2 aria-pressed:bg-slate-900 aria-pressed:text-white">{item.name}</button>)}
        <button onClick={() => setPlaying(!playing)} aria-pressed={playing} className="rounded-full border border-slate-500 bg-white px-5 py-2">{playing ? "Stop" : "Play"} sound picture</button>
      </div>
    </section>
  );
}
// #endregion

export default function ProductPage() {
  return (
    <div className="bg-[#f4ece0] text-slate-900">
      <section className="grid min-h-[80vh] content-center px-6 text-center">
        <SplitHeading as="h1" className="text-6xl font-semibold tracking-tight sm:text-8xl">Pebble</SplitHeading>
        <Reveal><p className="mx-auto mt-5 max-w-sm text-lg text-slate-700">A small speaker with one knob. Scroll to look inside.</p></Reveal>
      </section>
      <Exploded />
      <Colors />
      <section className="bg-slate-900 px-6 py-28 text-center text-white">
        <SplitHeading className="text-5xl font-semibold tracking-tight">$89, with a paper bag</SplitHeading>
        <a href="#buy" className="mt-8 inline-block rounded-full bg-[#d8b98a] px-9 py-4 text-slate-900">Buy Pebble</a>
      </section>
    </div>
  );
}
