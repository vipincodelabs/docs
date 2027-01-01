"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef, useState } from "react";

gsap.registerPlugin(useGSAP);

export default function Scale() {
  const root = useRef<HTMLButtonElement>(null);
  const [liked, setLiked] = useState(false);

  useGSAP(() => {
    if (!liked) return;
    gsap.fromTo(".heart", { scale: 0.4 }, { scale: 1, duration: 0.7, ease: "elastic.out(1, 0.4)", transformOrigin: "50% 50%" });
  }, { scope: root, dependencies: [liked], revertOnUpdate: true });

  return (
    <button ref={root} onClick={() => setLiked(!liked)} aria-pressed={liked} className="flex items-center gap-3 rounded-full border border-slate-300 px-6 py-3 text-lg">
      <svg viewBox="0 0 24 24" className={`heart size-8 ${liked ? "fill-rose-500" : "fill-slate-300"}`} aria-hidden>
        <path d="M12 21s-8-5.2-8-11a4.6 4.6 0 0 1 8-3 4.6 4.6 0 0 1 8 3c0 5.8-8 11-8 11z" />
      </svg>
      {liked ? "Saved" : "Save"}
    </button>
  );
}
