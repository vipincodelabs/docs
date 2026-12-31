"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef } from "react";

gsap.registerPlugin(useGSAP);

const links = ["Work", "Studio", "Journal", "Contact"];

export default function NavMenu() {
  const root = useRef<HTMLElement>(null);
  const { contextSafe } = useGSAP({ scope: root });

  const moveTo = contextSafe((link: HTMLElement) => {
    const isHidden = gsap.getProperty(".pill", "opacity") === 0;
    const place = { x: link.offsetLeft, width: link.offsetWidth };
    if (isHidden) gsap.set(".pill", place); // first time: appear here, do not fly in
    gsap.to(".pill", { ...place, opacity: 1, duration: 0.35, ease: "power3.out", overwrite: true });
  });
  const hide = contextSafe(() => gsap.to(".pill", { opacity: 0, duration: 0.2, overwrite: true }));

  return (
    <nav ref={root} onPointerLeave={hide} className="relative flex rounded-full bg-slate-900 p-1.5 text-sm text-white">
      <span className="pill absolute left-0 top-1.5 h-9 w-0 rounded-full bg-emerald-600 opacity-0" />
      {links.map((link) => (
        <a
          key={link}
          href={`#${link}`}
          onPointerEnter={(event) => moveTo(event.currentTarget)}
          onFocus={(event) => moveTo(event.currentTarget)}
          onBlur={hide}
          className="relative flex h-9 items-center px-4"
        >
          {link}
        </a>
      ))}
    </nav>
  );
}
