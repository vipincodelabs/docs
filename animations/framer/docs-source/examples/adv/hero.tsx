"use client";

import { motion, type Variants } from "motion/react";

const ease = [0.22, 1, 0.36, 1] as const;

// custom = the place in the story, in seconds
const rise: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: (delay: number) => ({ opacity: 1, y: 0, transition: { duration: 0.7, delay, ease } }),
};

const line: Variants = {
  hidden: { y: "110%" },
  show: (delay: number) => ({ y: 0, transition: { duration: 0.9, delay, ease } }),
};

export default function Hero() {
  return (
    <motion.section
      initial="hidden"
      animate="show"
      className="grid min-h-screen content-center gap-8 overflow-hidden bg-[#f4f1ea] px-8 py-12 text-slate-900"
    >
      <h1 className="text-5xl font-semibold leading-tight tracking-tight sm:text-7xl">
        <span className="block overflow-hidden pb-2"><motion.span variants={line} custom={0.1} className="block">Meetings that</motion.span></span>
        <span className="block overflow-hidden pb-2"><motion.span variants={line} custom={0.2} className="block">end on time.</motion.span></span>
      </h1>
      <motion.p variants={rise} custom={0.5} className="max-w-md text-lg text-slate-600">
        Tempo writes the agenda, watches the clock, and sends the notes.
      </motion.p>
      <motion.div variants={rise} custom={0.6}>
        <button className="rounded-full bg-slate-900 px-7 py-3.5 text-white">Try it free</button>
      </motion.div>
      <motion.div
        variants={{
          hidden: { opacity: 0, y: 80, scale: 0.96 },
          show: { opacity: 1, y: 0, scale: 1, transition: { duration: 1.1, delay: 0.7, ease } },
        }}
        className="h-56 rounded-3xl bg-linear-to-br from-orange-300 to-rose-700"
      />
    </motion.section>
  );
}
