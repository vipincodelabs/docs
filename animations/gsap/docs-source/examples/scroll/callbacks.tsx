"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function ScrollCallbacks() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const log = (text: string) => {
      const line = document.createElement("li");
      line.textContent = text;
      root.current!.querySelector(".log")!.prepend(line);
    };
    ScrollTrigger.create({
      trigger: ".zone",
      start: "top 60%",
      end: "bottom 40%",
      onEnter: () => log("onEnter: going down, came in"),
      onLeave: () => log("onLeave: going down, went out"),
      onEnterBack: () => log("onEnterBack: going up, came in"),
      onLeaveBack: () => log("onLeaveBack: going up, went out"),
    });
  }, { scope: root });

  return (
    <div ref={root} className="px-6">
      <ol className="log fixed right-3 top-3 h-32 w-64 overflow-hidden rounded-lg bg-slate-900 p-3 font-mono text-[11px] leading-5 text-white" />
      <div className="h-[90vh]" />
      <div className="zone grid h-60 max-w-xs place-items-center rounded-2xl bg-amber-300 text-lg">The zone</div>
      <div className="h-[110vh]" />
    </div>
  );
}
