"use client";

import { stagger, useAnimate } from "motion/react";
import { useEffect } from "react";

const bars = [45, 70, 55, 90, 65, 100];

export default function ReportIntro() {
  const [scope, animate] = useAnimate<HTMLDivElement>();

  useEffect(() => {
    const ease = [0.22, 1, 0.36, 1] as const;
    const controls = animate([
      [".panel", { opacity: [0, 1], y: [30, 0] }, { duration: 0.6, ease }],
      [".title", { opacity: [0, 1], x: [-16, 0] }, { duration: 0.4, ease, at: "-0.3" }], // overlap by 0.3s
      [".bar", { scaleY: [0, 1] }, { duration: 0.6, ease, delay: stagger(0.06), at: "-0.2" }],
      [".badge", { scale: [0, 1] }, { type: "spring", bounce: 0.5, duration: 0.5, at: "-0.3" }],
    ]);
    return () => controls.stop();
  }, [animate]);

  return (
    <div ref={scope}>
      <div className="panel relative w-80 rounded-2xl bg-slate-900 p-6 text-white opacity-0">
        <h3 className="title font-medium opacity-0">Monthly sales</h3>
        <div className="mt-6 flex h-32 items-end gap-3">
          {bars.map((height, i) => (
            <div key={i} style={{ height: `${height}%`, transform: "scaleY(0)" }} className="bar flex-1 origin-bottom rounded-t bg-emerald-400" />
          ))}
        </div>
        <span style={{ transform: "scale(0)" }} className="badge absolute -right-3 -top-3 rounded-full bg-amber-300 px-3 py-1 text-sm font-semibold text-slate-900">
          +24%
        </span>
      </div>
    </div>
  );
}
