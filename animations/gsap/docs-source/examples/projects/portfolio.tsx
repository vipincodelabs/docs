"use client";

import { useRef } from "react";
import { Reveal, SplitHeading, ease, gsap, motionOk, time, useGSAP } from "./motion-kit";

const projects = [
  { name: "Tide Tables", kind: "App design", year: "2026", art: "from-cyan-200 to-blue-800" },
  { name: "Mill & Co", kind: "Online shop", year: "2025", art: "from-amber-200 to-orange-700" },
  { name: "Quiet Hours", kind: "Brand", year: "2025", art: "from-violet-200 to-slate-800" },
  { name: "Plot 14", kind: "Website", year: "2024", art: "from-lime-200 to-emerald-800" },
];

// #region hero
function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    gsap.matchMedia().add(motionOk, () => {
      gsap.timeline({ defaults: { duration: time.base, ease: ease.out } })
        .from(".top > *", { y: -16, autoAlpha: 0, stagger: 0.08 })
        .from(".fact", { y: 20, autoAlpha: 0, stagger: 0.08 }, 0.7);

      gsap.to(".face", {
        yPercent: 25, rotation: 8, ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
      });
    });
  }, { scope: root });

  return (
    <section ref={root} className="mx-auto flex min-h-screen max-w-5xl flex-col justify-between px-6 py-8">
      <header className="top flex justify-between"><strong>Nora Vale</strong><a href="#work" className="underline underline-offset-4">Work</a></header>
      <div className="grid items-center gap-10 sm:grid-cols-[1fr_auto]">
        <SplitHeading as="h1" delay={0.2} className="text-5xl font-semibold leading-[0.95] tracking-tight sm:text-7xl">I design calm screens for busy people.</SplitHeading>
        <div className="face size-40 rounded-[3rem] bg-linear-to-br from-rose-300 to-orange-500 sm:size-52" role="img" aria-label="Colored shape in place of a photo" />
      </div>
      <ul className="flex flex-wrap gap-x-10 gap-y-2 text-stone-600">
        {["Based in Leeds", "Ten years of product design", "Free from March"].map((fact) => <li key={fact} className="fact">{fact}</li>)}
      </ul>
    </section>
  );
}
// #endregion

// #region work
function Work() {
  const root = useRef<HTMLElement>(null);

  useGSAP((_, contextSafe) => {
    const mm = gsap.matchMedia();
    // Only for a real mouse. Touch users see the small pictures in the list.
    mm.add("(hover: hover) and (min-width: 768px)", () => {
      const list = root.current!.querySelector<HTMLElement>(".list")!;
      gsap.set(".preview", { xPercent: -50, yPercent: -50 });
      const xTo = gsap.quickTo(".preview", "x", { duration: 0.5, ease: "power3" });
      const yTo = gsap.quickTo(".preview", "y", { duration: 0.5, ease: "power3" });

      const move = (event: PointerEvent) => {
        const box = list.getBoundingClientRect();
        xTo(event.clientX - box.left);
        yTo(event.clientY - box.top);
      };
      const over = contextSafe!((event: PointerEvent) => {
        const index = (event.target as HTMLElement).closest<HTMLElement>("[data-index]")?.dataset.index;
        if (index === undefined) return;
        gsap.to(".preview", { autoAlpha: 1, scale: 1, duration: 0.3, ease: "power2.out", overwrite: "auto" });
        gsap.to(".strip", { yPercent: Number(index) * -100, duration: 0.5, ease: "power3.out", overwrite: true });
      });
      const leave = contextSafe!(() => { gsap.to(".preview", { autoAlpha: 0, scale: 0.8, duration: 0.25, overwrite: "auto" }); });

      list.addEventListener("pointermove", move);
      list.addEventListener("pointerover", over);
      list.addEventListener("pointerleave", leave);
      return () => {
        list.removeEventListener("pointermove", move);
        list.removeEventListener("pointerover", over);
        list.removeEventListener("pointerleave", leave);
      };
    });
  }, { scope: root });

  return (
    <section ref={root} id="work" className="mx-auto max-w-5xl px-6 py-24">
      <SplitHeading className="text-4xl font-semibold tracking-tight">Selected work</SplitHeading>
      <div className="list relative mt-10">
        <Reveal stagger={0.08}>
          {projects.map((project, i) => (
            <a key={project.name} href={`#${project.name}`} data-index={i} className="flex items-center gap-5 border-t border-stone-300 py-7 last:border-b">
              <span className={`size-14 shrink-0 rounded-xl bg-linear-to-br md:hidden ${project.art}`} />
              <span className="text-2xl font-medium sm:text-4xl">{project.name}</span>
              <span className="ml-auto text-right text-sm text-stone-600">{project.kind}<br />{project.year}</span>
            </a>
          ))}
        </Reveal>
        <div aria-hidden className="preview pointer-events-none invisible absolute left-0 top-0 h-52 w-72 overflow-hidden rounded-2xl">
          <div className="strip h-full">{projects.map((project) => <div key={project.name} className={`h-full bg-linear-to-br ${project.art}`} />)}</div>
        </div>
      </div>
    </section>
  );
}
// #endregion

export default function Portfolio() {
  return (
    <div className="bg-[#f8f5f0] text-stone-900">
      <main>
        <Hero />
        <Work />
        <section className="mx-auto max-w-5xl px-6 py-24">
          <Reveal className="grid gap-8 sm:grid-cols-3">
            {[["Listen", "I talk to five users before I draw."], ["Draw", "You see real screens in week one."], ["Stay", "I help until the thing is live."]].map(([title, text]) => (
              <div key={title}><h3 className="text-xl font-semibold">{title}</h3><p className="mt-2 text-stone-600">{text}</p></div>
            ))}
          </Reveal>
        </section>
      </main>
      <footer className="bg-stone-900 px-6 py-28 text-center text-stone-50">
        <SplitHeading className="text-5xl font-semibold tracking-tight">Tell me about your project</SplitHeading>
        <a href="mailto:hello@example.com" className="mt-8 inline-block rounded-full bg-stone-50 px-8 py-4 text-stone-900">hello@example.com</a>
      </footer>
    </div>
  );
}
