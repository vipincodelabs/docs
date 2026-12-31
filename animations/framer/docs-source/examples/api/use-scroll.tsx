"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

export default function ScrollTarget() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    // 0 = box top meets screen bottom, 1 = box bottom meets screen top
    offset: ["start end", "end start"],
  });

  const rotate = useTransform(scrollYProgress, [0, 1], [-90, 90]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.5, 1, 0.5]);

  return (
    <main className="flex h-[250vh] items-center justify-center">
      <p className="absolute top-8 text-slate-500">Scroll down, then up ↕</p>
      <div ref={ref}>
        <motion.div style={{ rotate, scale }} className="size-40 rounded-3xl bg-emerald-600" />
      </div>
    </main>
  );
}
