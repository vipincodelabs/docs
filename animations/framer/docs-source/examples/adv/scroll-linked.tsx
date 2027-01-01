"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

export default function GrowingFrame() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  const scale = useTransform(scrollYProgress, [0, 0.7], [0.45, 1]);
  const borderRadius = useTransform(scrollYProgress, [0, 0.7], [48, 0]);
  const textOpacity = useTransform(scrollYProgress, [0.65, 0.85], [0, 1]);

  return (
    <main>
      <p className="grid h-[60vh] place-items-center text-slate-500">Scroll down ↓</p>
      {/* A tall section gives us scroll distance. The sticky child stays on screen. */}
      <section ref={ref} className="relative h-[250vh]">
        <div className="sticky top-0 grid h-screen place-items-center overflow-hidden">
          <motion.div
            style={{ scale, borderRadius }}
            className="grid size-full place-items-center bg-linear-to-br from-emerald-500 to-sky-800"
          >
            <motion.p style={{ opacity: textOpacity }} className="text-4xl font-semibold text-white">
              Now you see everything
            </motion.p>
          </motion.div>
        </div>
      </section>
      <p className="grid h-[60vh] place-items-center text-slate-500">The page continues</p>
    </main>
  );
}
