"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollToPlugin);

const parts = ["Story", "Menu", "Visit"];

export default function ScrollTo() {
  const root = useRef<HTMLDivElement>(null);
  const { contextSafe } = useGSAP({ scope: root });

  const go = contextSafe((event: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault();
    gsap.to(window, {
      scrollTo: { y: `#${id}`, offsetY: 64, autoKill: true },
      duration: 1,
      ease: "power2.inOut",
      // Move the keyboard focus too, like a normal link does
      onComplete: () => document.getElementById(id)?.focus({ preventScroll: true }),
    });
  });

  return (
    <div ref={root}>
      <nav className="sticky top-0 z-10 flex h-16 items-center justify-center gap-8 bg-slate-900 text-white">
        {parts.map((part) => <a key={part} href={`#${part}`} onClick={(event) => go(event, part)}>{part}</a>)}
      </nav>
      {parts.map((part, i) => (
        <section key={part} id={part} tabIndex={-1} className={`grid h-screen place-items-center text-4xl font-semibold outline-none ${["bg-amber-100", "bg-emerald-100", "bg-rose-100"][i]}`}>{part}</section>
      ))}
    </div>
  );
}
