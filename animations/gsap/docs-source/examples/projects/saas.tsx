"use client";

import { useRef } from "react";
import { Counter, Reveal, SplitHeading, ease, gsap, motionOk, time, useGSAP, wideMotionOk } from "./motion-kit";

// #region hero
function Dashboard() {
  return (
    <div aria-hidden className="board mx-auto mt-14 w-full max-w-4xl rounded-t-2xl border border-b-0 border-slate-200 bg-white p-6 text-left">
      <div className="flex justify-between"><strong>This week</strong><span className="toast rounded-full bg-lime-200 px-3 py-1 text-sm">Invoice 204 was paid</span></div>
      <div className="mt-6 grid gap-6 sm:grid-cols-[1fr_2fr]">
        <div className="space-y-3">{["Studio Nine", "Harbor Cafe", "Ada Print"].map((name) => <div key={name} className="client rounded-xl bg-slate-100 p-3 text-sm">{name}</div>)}</div>
        <div className="flex h-44 items-end gap-3">{[35, 55, 45, 70, 60, 90, 78].map((height, i) => <div key={i} className="bar flex-1 rounded-t-md bg-blue-700" style={{ height: `${height}%` }} />)}</div>
      </div>
    </div>
  );
}

function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    gsap.matchMedia().add(motionOk, () => {
      gsap.timeline({ defaults: { duration: time.base, ease: ease.out } })
        .from(".text", { y: 20, autoAlpha: 0, stagger: 0.1 }, 0.4)
        .from(".board", { y: 80, autoAlpha: 0, duration: time.slow }, 0.5)
        .addLabel("fill", "-=0.4")
        .from(".client", { x: -20, autoAlpha: 0, stagger: 0.08 }, "fill")
        .from(".bar", { scaleY: 0, transformOrigin: "bottom", stagger: 0.05 }, "fill")
        .from(".toast", { scale: 0.8, autoAlpha: 0, ease: "back.out(2)" }, "-=0.1");
    });
  }, { scope: root });

  return (
    <section ref={root} className="overflow-hidden bg-[#eef3fb] px-6 pt-8 text-center">
      <header className="mx-auto flex max-w-5xl items-center justify-between text-left"><strong className="text-lg">Paidly</strong><a href="#price" className="rounded-full border border-slate-400 px-4 py-2 text-sm">Pricing</a></header>
      <SplitHeading as="h1" className="mx-auto mt-20 max-w-3xl text-5xl font-semibold leading-[0.95] tracking-tight sm:text-7xl">Send the invoice. Forget the rest.</SplitHeading>
      <p className="text mx-auto mt-5 max-w-md text-lg text-slate-600">Paidly reminds your clients politely, until the money is there.</p>
      <a href="#price" className="text mt-7 inline-block rounded-full bg-blue-700 px-7 py-3.5 text-white">Start free</a>
      <Dashboard />
    </section>
  );
}
// #endregion

// #region feature
const steps = [
  { title: "Write it once", text: "Your prices and your clients are already there." },
  { title: "We send reminders", text: "Friendly on day 7. Clear on day 14." },
  { title: "Money arrives", text: "You get one message, and that is it." },
];

function Features() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    gsap.matchMedia().add(wideMotionOk, () => {
      const texts = gsap.utils.toArray<HTMLElement>(".step");
      gsap.set(texts.slice(1), { opacity: 0.25 });

      const tl = gsap.timeline({
        defaults: { duration: 0.5, ease: "power2.inOut" },
        scrollTrigger: { trigger: root.current, start: "top top", end: "+=1800", pin: true, scrub: 0.8 },
      });
      tl.to({}, { duration: 0.4 }); // time to read the first step
      texts.slice(1).forEach((text, i) => {
        tl.to(texts[i], { opacity: 0.25 })
          .to(text, { opacity: 1 }, "<")
          .to(".paper", { yPercent: -100 * (i + 1) }, "<")
          .to({}, { duration: 0.5 }); // time to read
      });
    });
  }, { scope: root });

  return (
    <section ref={root} className="flex min-h-screen items-center py-20">
      <div className="mx-auto grid w-full max-w-5xl items-center gap-12 px-6 md:grid-cols-2">
        <ol className="space-y-10">
          {steps.map((step) => <li key={step.title} className="step"><h2 className="text-3xl font-semibold tracking-tight">{step.title}</h2><p className="mt-2 text-lg text-slate-600">{step.text}</p></li>)}
        </ol>
        <div aria-hidden className="hidden h-96 overflow-hidden rounded-3xl md:block">
          {["bg-blue-700 text-white", "bg-lime-200", "bg-slate-900 text-white"].map((color, i) => (
            <div key={color} className={`paper grid h-full place-items-center text-5xl font-semibold ${color}`}>{["$1,200", "Day 7", "Paid"][i]}</div>
          ))}
        </div>
      </div>
    </section>
  );
}
// #endregion

export default function SaasPage() {
  return (
    <div className="bg-white text-slate-900">
      <main>
        <Hero />
        <Features />
        <section className="bg-slate-900 px-6 py-24 text-white">
          <Reveal className="mx-auto grid max-w-5xl gap-10 sm:grid-cols-3">
            {[{ to: 9200, suffix: "", text: "small companies" }, { to: 11, suffix: " days", text: "faster payment" }, { to: 98, suffix: "%", text: "of invoices paid" }].map((stat) => (
              <div key={stat.text}><p className="text-5xl font-semibold"><Counter to={stat.to} suffix={stat.suffix} /></p><p className="mt-2 text-slate-300">{stat.text}</p></div>
            ))}
          </Reveal>
          <p className="mx-auto mt-10 max-w-5xl text-sm text-slate-400">Example numbers for this course.</p>
        </section>
        <section id="price" className="px-6 py-24 text-center">
          <SplitHeading className="text-4xl font-semibold tracking-tight sm:text-5xl">One price for everyone</SplitHeading>
          <Reveal className="mx-auto mt-10 max-w-sm">
            <div className="rounded-3xl border border-slate-300 p-9"><p className="text-6xl font-semibold">$12</p><p className="mt-2 text-slate-600">each month, all features</p><a href="#start" className="mt-7 block rounded-full bg-blue-700 py-3.5 text-white">Start free</a></div>
          </Reveal>
        </section>
      </main>
    </div>
  );
}
