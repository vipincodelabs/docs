"use client";

import { useRef, useState } from "react";
import { Reveal, ScrollTrigger, SplitHeading, ease, gsap, motionOk, useGSAP, wideMotionOk } from "./motion-kit";

// #region nav
function Nav() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(() => {
    gsap.set(".read", { scaleX: 0 });
    gsap.to(".read", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: true } });

    gsap.matchMedia().add(motionOk, () => {
      const hide = gsap.to(ref.current, { yPercent: -100, duration: 0.3, ease: "power2.inOut", paused: true });
      ScrollTrigger.create({
        start: 200, end: "max",
        onUpdate: (self) => (self.direction === 1 ? hide.play() : hide.reverse()),
        onLeaveBack: () => hide.reverse(),
      });
    });
  }, { scope: ref });

  return (
    <header ref={ref} onFocus={() => gsap.to(ref.current, { yPercent: 0, duration: 0.2 })} className="fixed inset-x-0 top-0 z-40 bg-[#0d2b2a] text-[#f5efe0]">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4"><strong>Kelp</strong><a href="#join" className="rounded-full bg-[#ff8a5b] px-5 py-2 text-sm text-[#0d2b2a]">Join the trip</a></div>
      <div className="read h-0.5 origin-left bg-[#ff8a5b]" />
    </header>
  );
}
// #endregion

// #region hero
function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    gsap.matchMedia().add(motionOk, () => {
      gsap.from(".hero-text", { y: 24, autoAlpha: 0, duration: 0.8, ease: ease.out, stagger: 0.1, delay: 0.6 });

      // The window closes into a round one while the hero scrolls away
      gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } })
        .fromTo(".sea", { clipPath: "inset(0% 0% 0% 0% round 0px)" }, { clipPath: "inset(0% 12% 22% 12% round 48px)" })
        .to(".hill", { yPercent: 30 }, "<")
        .to(".hero-copy", { yPercent: -30, opacity: 0 }, "<");
    });
  }, { scope: root });

  return (
    <section ref={root} className="relative h-screen">
      <div className="sea absolute inset-0 overflow-hidden bg-linear-to-b from-[#f9d9a8] via-[#f2a07b] to-[#1c6a70]">
        <svg viewBox="0 0 800 300" preserveAspectRatio="none" className="hill absolute bottom-[28%] h-[14%] w-full" aria-hidden><path d="M0 220 L170 60 L330 190 L520 30 L800 210 V300 H0z" fill="#365f63" /></svg>
        <div className="absolute inset-x-0 bottom-0 h-[30%] bg-[#154c52]" />
      </div>
      <div className="hero-copy relative grid h-full content-center justify-items-center px-6 pb-[18vh] text-center">
        <SplitHeading as="h1" delay={0.1} className="max-w-3xl text-5xl font-semibold leading-none tracking-tight sm:text-7xl">Three days at the edge of the sea</SplitHeading>
        <p className="hero-text mt-4 max-w-md text-lg">Small groups, warm soup, and a guide who knows the tide.</p>
        <a href="#join" className="hero-text mt-7 rounded-full bg-[#0d2b2a] px-8 py-4 text-[#f5efe0]">See the dates</a>
      </div>
    </section>
  );
}
// #endregion

// #region days
const days = [
  { name: "Day 1: Arrive", text: "Boots on. A slow walk to the lighthouse.", color: "#ffcf8a" },
  { name: "Day 2: Dive", text: "Cold water, thick suits, green forests.", color: "#8fd3c8" },
  { name: "Day 3: Cook", text: "We cook what we found, on the beach.", color: "#ff9d76" },
];

function Days() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    gsap.matchMedia().add(wideMotionOk, () => {
      const cards = gsap.utils.toArray<HTMLElement>(".day");
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: `+=${cards.length * 600}`, pin: true, scrub: 0.8 } });

      cards.slice(1).forEach((card, i) => {
        tl.from(card, { yPercent: 130, duration: 1, ease: "none" }, "+=0.3")
          .to(cards.slice(0, i + 1), { scale: "-=0.05", yPercent: "-=6", duration: 1, ease: "none" }, "<");
      });
      tl.to({}, { duration: 0.4 });
    });
  }, { scope: root });

  return (
    <section ref={root} className="overflow-hidden bg-[#0d2b2a] px-6 py-24 md:h-screen md:py-0">
      <div className="relative mx-auto flex h-full max-w-3xl flex-col gap-6 md:block">
        {days.map((day) => (
          <article key={day.name} className="day flex h-80 origin-top flex-col justify-between rounded-[2rem] p-9 md:absolute md:inset-x-0 md:top-1/2 md:-mt-36" style={{ backgroundColor: day.color }}>
            <h2 className="text-4xl font-semibold tracking-tight">{day.name}</h2><p className="text-xl">{day.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
// #endregion

// #region questions
const questions = [
  { q: "Can I come alone?", a: "Yes. Most people do." },
  { q: "What if the weather is bad?", a: "We move the dive, and we make more soup." },
];

function Question({ q, a }: { q: string; a: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  useGSAP(() => {
    gsap.to(".answer", { height: open ? "auto" : 0, duration: 0.35, ease: "power2.inOut", onComplete: () => ScrollTrigger.refresh() });
    gsap.to(".plus", { rotation: open ? 45 : 0, duration: 0.35 });
  }, { scope: root, dependencies: [open] });

  return (
    <div ref={root} className="border-b border-[#0d2b2a]/30">
      <h3><button onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full justify-between py-6 text-left text-xl font-medium">{q}<span className="plus" aria-hidden>+</span></button></h3>
      <div className="answer h-0 overflow-hidden" inert={!open}><p className="pb-6">{a}</p></div>
    </div>
  );
}
// #endregion

export default function LandingPage() {
  return (
    <div className="bg-[#f5efe0] text-[#0d2b2a]">
      <Nav />
      <main>
        <Hero />
        <section className="mx-auto max-w-5xl px-6 py-32">
          <SplitHeading className="max-w-3xl text-4xl font-semibold leading-none tracking-tight sm:text-6xl">Under the waves there is a forest. We take you there.</SplitHeading>
          <Reveal className="mt-14 grid gap-6 sm:grid-cols-3">
            {["Eight guests", "Two guides", "All gear included"].map((fact) => <p key={fact} className="border-t-2 border-[#0d2b2a] pt-4 text-xl">{fact}</p>)}
          </Reveal>
        </section>
        <Days />
        <section className="mx-auto max-w-2xl px-6 py-28">
          <SplitHeading className="mb-8 text-4xl font-semibold tracking-tight">Questions</SplitHeading>
          {questions.map((item) => <Question key={item.q} {...item} />)}
        </section>
        <section id="join" className="bg-[#ff8a5b] px-6 py-32 text-center">
          <SplitHeading className="text-5xl font-semibold tracking-tight sm:text-7xl">The next tide is in May</SplitHeading>
          <Reveal><a href="mailto:hello@example.com" className="mt-9 inline-block rounded-full bg-[#0d2b2a] px-9 py-5 text-lg text-[#f5efe0]">Save my place</a></Reveal>
        </section>
      </main>
    </div>
  );
}
