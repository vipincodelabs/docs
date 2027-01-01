"use client";

import { useRef } from "react";
import { Reveal, SplitHeading, SplitText, ease, gsap, motionOk, useGSAP, wideMotionOk } from "./motion-kit";

// #region intro
function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    gsap.matchMedia().add(motionOk, () => {
      gsap.timeline()
        .set(".curtain", { autoAlpha: 1 })
        .to(".curtain", { yPercent: -100, duration: 0.9, ease: ease.inOut })
        .from(".word", { yPercent: 110, duration: 1, ease: ease.title, stagger: 0.1 }, "-=0.45")
        .from(".small", { autoAlpha: 0, duration: 0.6 }, "-=0.4");

      gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } })
        .to(".left", { xPercent: -18 })
        .to(".right", { xPercent: 18 }, "<");
    });
  }, { scope: root });

  return (
    <section ref={root} className="flex min-h-screen flex-col justify-between overflow-hidden px-6 py-8 sm:px-12">
      <div aria-hidden className="curtain pointer-events-none invisible fixed inset-0 z-50 bg-[#e8ff52]" />
      <div className="small flex justify-between"><strong>Big Weather</strong><a href="#work" className="underline underline-offset-4">Our work</a></div>
      <h1 className="text-[16vw] font-bold uppercase leading-[0.9] tracking-tighter">
        <span className="left block"><span className="block overflow-hidden"><span className="word block">Make it</span></span></span>
        <span className="right block text-right"><span className="block overflow-hidden"><span className="word block">rain</span></span></span>
      </h1>
      <p className="small max-w-sm text-lg">Nine people in one room. We make names, films, and websites.</p>
    </section>
  );
}
// #endregion

// #region statement
function Statement() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    gsap.matchMedia().add(motionOk, () => {
      SplitText.create(".say", {
        type: "words",
        onSplit: (split) => gsap.from(split.words, {
          opacity: 0.15, stagger: 0.1, ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "+=1200", pin: true, scrub: true },
        }),
      });
    });
  }, { scope: root });

  return (
    <section ref={root} className="grid min-h-screen place-items-center bg-[#e8ff52] px-6 text-[#10140a] sm:px-12">
      <p className="say max-w-5xl text-4xl font-semibold leading-tight tracking-tight sm:text-7xl">Nobody remembers a nice website. They remember how the storm felt.</p>
    </section>
  );
}
// #endregion

// #region work
const cases = [
  { name: "Lowland Beer", kind: "Name and film", art: "from-amber-200 to-yellow-700" },
  { name: "Museum of Fog", kind: "Website", art: "from-slate-200 to-slate-600" },
  { name: "Ferry 9", kind: "Identity", art: "from-sky-300 to-blue-900" },
  { name: "Radio Pit", kind: "Launch", art: "from-pink-300 to-red-800" },
];

function Work() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    gsap.matchMedia().add(wideMotionOk, () => {
      const track = root.current!.querySelector<HTMLElement>(".track")!;
      const distance = () => Math.max(0, track.scrollWidth - document.documentElement.clientWidth);
      const slide = gsap.to(track, {
        x: () => -distance(), ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: () => `+=${distance()}`, pin: true, scrub: 1, invalidateOnRefresh: true },
      });
      gsap.utils.toArray<HTMLElement>(".case").forEach((item) => {
        gsap.from(item.querySelector(".poster"), {
          scale: 0.8, rotation: 5, ease: "none",
          scrollTrigger: { trigger: item, containerAnimation: slide, start: "left right", end: "center center", scrub: true },
        });
      });
    });
  }, { scope: root });

  return (
    <section ref={root} id="work" className="flex min-h-screen items-center overflow-hidden py-16 md:py-0">
      <div className="track flex w-full flex-col gap-10 px-6 md:w-max md:flex-row md:px-12">
        {cases.map((item) => (
          <article key={item.name} className="case md:w-[56vw]">
            <div className={`poster h-[56vh] rounded-3xl bg-linear-to-br ${item.art}`} />
            <h2 className="mt-4 flex items-baseline justify-between text-3xl font-semibold">{item.name}<span className="text-base font-normal">{item.kind}</span></h2>
          </article>
        ))}
      </div>
    </section>
  );
}
// #endregion

export default function AgencyPage() {
  return (
    <div className="overflow-x-clip bg-[#10140a] text-[#f3f6e8]">
      <main>
        <Hero />
        <Statement />
        <Work />
        <section className="px-6 py-28 sm:px-12">
          <Reveal className="divide-y divide-white/20">
            {["Names", "Identity", "Films", "Websites"].map((name) => <p key={name} className="py-6 text-4xl font-semibold tracking-tight sm:text-6xl">{name}</p>)}
          </Reveal>
        </section>
      </main>
      <footer className="px-6 py-28 text-center sm:px-12">
        <SplitHeading className="text-[11vw] font-bold leading-none tracking-tighter">Bring an umbrella</SplitHeading>
        <a href="mailto:hello@example.com" className="mt-10 inline-block rounded-full bg-[#e8ff52] px-9 py-5 text-lg text-[#10140a]">Write to us</a>
      </footer>
    </div>
  );
}
