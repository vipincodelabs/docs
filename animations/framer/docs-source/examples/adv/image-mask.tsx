"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

export default function CircleMask() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const clipPath = useTransform(
    scrollYProgress,
    [0, 0.8],
    ["circle(12% at 50% 50%)", "circle(75% at 50% 50%)"],
  );

  return (
    <main ref={ref} className="h-[260vh] bg-slate-950">
      <div className="sticky top-0 h-screen overflow-hidden">
        <h2 className="absolute inset-x-0 top-16 text-center text-3xl font-semibold text-white">Scroll to open the window</h2>
        {/* Replace this div with a full-size <Image /> */}
        <motion.div
          style={{ clipPath }}
          className="absolute inset-0 grid place-items-center bg-linear-to-tr from-orange-300 via-rose-500 to-violet-800"
        >
          <span className="text-4xl font-semibold text-white">Hello</span>
        </motion.div>
      </div>
    </main>
  );
}
