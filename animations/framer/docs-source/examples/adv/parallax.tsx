"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

export default function ParallaxHero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });

  // Far things move slowly. Near things move fast.
  const skyY = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
  const hillsY = useTransform(scrollYProgress, [0, 1], ["0%", "25%"]);
  const titleY = useTransform(scrollYProgress, [0, 1], ["0%", "120%"]);
  const titleOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  return (
    <main>
      <section ref={ref} className="relative h-screen overflow-hidden">
        <motion.div style={{ y: skyY }} className="absolute inset-0 bg-linear-to-b from-indigo-900 via-rose-400 to-amber-200" />
        <motion.div style={{ y: hillsY }} className="absolute inset-x-0 bottom-0">
          <svg viewBox="0 0 1200 300" preserveAspectRatio="none" className="h-56 w-full fill-indigo-950/70" aria-hidden>
            <path d="M0 300V160L200 60l220 130L640 40l260 150 300-110v220z" />
          </svg>
        </motion.div>
        <motion.h1 style={{ y: titleY, opacity: titleOpacity }} className="absolute inset-x-0 top-1/4 text-center text-5xl font-semibold text-white">
          Above the hills
        </motion.h1>
        <svg viewBox="0 0 1200 160" preserveAspectRatio="none" className="absolute inset-x-0 -bottom-px h-24 w-full fill-slate-950" aria-hidden>
          <path d="M0 160V90L160 30l240 80L700 20l220 80 280-60v120z" />
        </svg>
      </section>
      <section className="grid h-screen place-items-center bg-slate-950 text-xl text-white">The next section</section>
    </main>
  );
}
