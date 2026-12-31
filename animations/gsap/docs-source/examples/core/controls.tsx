"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef } from "react";

gsap.registerPlugin(useGSAP);

export default function Controls() {
  const root = useRef<HTMLDivElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const tl = useRef<gsap.core.Timeline>(null);

  useGSAP(() => {
    tl.current = gsap.timeline({
      paused: true,
      onUpdate: () => { slider.current!.value = String(tl.current!.progress()); },
    })
      .to(".box", { x: 200, duration: 1 })
      .to(".box", { rotation: 180, borderRadius: 40, duration: 1 })
      .to(".box", { scale: 0.6, backgroundColor: "#f59e0b", duration: 1 });
  }, { scope: root });

  return (
    <div ref={root} className="w-80">
      <div className="box size-16 rounded-xl bg-emerald-600" />
      <div className="mt-8 flex flex-wrap gap-2">
        <button onClick={() => tl.current?.play()} className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white">play</button>
        <button onClick={() => tl.current?.pause()} className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white">pause</button>
        <button onClick={() => tl.current?.resume()} className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white">resume</button>
        <button onClick={() => tl.current?.reverse()} className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white">reverse</button>
        <button onClick={() => tl.current?.restart()} className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white">restart</button>
        <button onClick={() => tl.current?.timeScale(tl.current.timeScale() === 1 ? 0.3 : 1)} className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white">slow / normal</button>
      </div>
      <label className="mt-5 block text-sm">
        Move by hand
        <input
          ref={slider} type="range" min="0" max="1" step="0.001" defaultValue="0" className="mt-1 w-full accent-emerald-600"
          onChange={(event) => tl.current?.pause().progress(Number(event.target.value))}
        />
      </label>
    </div>
  );
}
