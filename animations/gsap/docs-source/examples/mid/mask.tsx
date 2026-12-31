"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef } from "react";

gsap.registerPlugin(useGSAP);

export default function Mask() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    // GSAP can animate a CSS variable. The mask below reads it.
    gsap.fromTo(root.current, { "--edge": "-30%" }, { "--edge": "100%", duration: 1.8, ease: "power2.inOut" });
  }, { scope: root });

  return (
    <div
      ref={root}
      className="grid h-64 w-80 place-items-center rounded-2xl bg-emerald-800 text-3xl font-semibold text-white"
      style={{ maskImage: "linear-gradient(100deg, #000 var(--edge), transparent calc(var(--edge) + 30%))" }}
    >
      Morning fog
    </div>
  );
}
