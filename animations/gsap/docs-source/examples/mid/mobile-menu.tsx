"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useEffect, useRef, useState } from "react";

gsap.registerPlugin(useGSAP);

export default function MobileMenu() {
  const root = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline>(null);
  const [open, setOpen] = useState(false);

  useGSAP(() => {
    tl.current = gsap.timeline({ paused: true, defaults: { duration: 0.5, ease: "power3.inOut" } })
      .set(".menu", { visibility: "visible" })
      .fromTo(".menu", { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)" })
      .to(".top", { y: 4, rotation: 45, duration: 0.3 }, "<")
      .to(".bottom", { y: -4, rotation: -45, duration: 0.3 }, "<")
      .from(".link", { yPercent: 60, opacity: 0, ease: "power3.out", stagger: 0.06 }, "-=0.25");
  }, { scope: root });

  useEffect(() => {
    if (open) tl.current?.timeScale(1).play();
    else tl.current?.timeScale(1.6).reverse(); // leaving is faster
  }, [open]);

  return (
    <div
      ref={root}
      onKeyDown={(event) => event.key === "Escape" && setOpen(false)}
      className="relative h-[440px] w-72 overflow-hidden rounded-3xl border border-slate-300 bg-stone-100"
    >
      <header className="relative z-10 flex items-center justify-between p-5">
        <strong className={open ? "text-white" : ""}>Olive</strong>
        <button onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="olive-menu" aria-label={open ? "Close menu" : "Open menu"} className={`grid size-11 place-items-center rounded-full ${open ? "text-white" : ""}`}>
          <span className="grid gap-1.5"><span className="top block h-0.5 w-6 bg-current" /><span className="bottom block h-0.5 w-6 bg-current" /></span>
        </button>
      </header>
      <p className="px-5 pt-16 text-3xl font-semibold">Lunch from the garden.</p>
      <nav id="olive-menu" inert={!open} className="menu invisible absolute inset-0 flex flex-col justify-center gap-4 bg-emerald-900 px-6 text-3xl font-semibold text-white">
        {["Menu", "Garden", "Visit", "Book"].map((name) => <a key={name} href={`#${name}`} onClick={() => setOpen(false)} className="link w-fit">{name}</a>)}
      </nav>
    </div>
  );
}
