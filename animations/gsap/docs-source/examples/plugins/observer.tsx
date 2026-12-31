"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { Observer } from "gsap/Observer";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, Observer);

const quotes = ["Swipe me left", "Or drag with a mouse", "One move, one card"];

export default function ObserverDemo() {
  const root = useRef<HTMLDivElement>(null);
  const move = useRef<(step: number) => void>(null);

  useGSAP(() => {
    let index = 0;
    const track = root.current!.querySelector(".track");

    move.current = (step) => {
      if (gsap.isTweening(track)) return; // ignore input during a move
      const next = gsap.utils.clamp(0, quotes.length - 1, index + step);
      if (next === index) {
        gsap.fromTo(track, { x: 0 }, { x: step * -20, duration: 0.15, yoyo: true, repeat: 1 }); // a small "no more" bump
        return;
      }
      index = next;
      gsap.to(track, { xPercent: -100 * index, duration: 0.6, ease: "power3.inOut" });
    };

    Observer.create({
      target: root.current,
      type: "touch,pointer",
      lockAxis: true,
      dragMinimum: 20,
      onLeft: () => move.current?.(1),
      onRight: () => move.current?.(-1),
    });
  }, { scope: root });

  return (
    <div className="w-80">
      <div ref={root} className="cursor-grab touch-pan-y select-none overflow-hidden rounded-2xl">
        <div className="track flex">
          {quotes.map((quote, i) => (
            <p key={quote} className={`grid h-44 w-full shrink-0 place-items-center text-xl font-semibold ${["bg-amber-200", "bg-emerald-200", "bg-rose-200"][i]}`}>{quote}</p>
          ))}
        </div>
      </div>
      <div className="mt-4 flex justify-center gap-2">
        <button onClick={() => move.current?.(-1)} className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white">Back</button>
        <button onClick={() => move.current?.(1)} className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white">Next</button>
      </div>
    </div>
  );
}
