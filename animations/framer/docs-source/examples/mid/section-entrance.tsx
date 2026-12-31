"use client";

import { motion, stagger, type Variants } from "motion/react";

const section: Variants = {
  hidden: {},
  show: { transition: { delayChildren: stagger(0.1) } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

export default function SectionEntrance() {
  return (
    <main>
      <p className="grid h-[70vh] place-items-center text-slate-500">Scroll to the section ↓</p>
      <motion.section
        variants={section}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.35 }}
        className="mx-auto max-w-lg px-6 pb-24"
      >
        <motion.p variants={rise} className="text-sm font-medium text-emerald-700">How it works</motion.p>
        <motion.h2 variants={rise} className="mt-2 text-3xl font-semibold tracking-tight">
          Plan the week in ten minutes
        </motion.h2>
        <motion.p variants={rise} className="mt-3 text-slate-600">
          Add your tasks, choose the three that matter, and share the plan with your team.
        </motion.p>
        <motion.button variants={rise} className="mt-6 rounded-lg bg-slate-900 px-5 py-2.5 text-white">
          Start planning
        </motion.button>
      </motion.section>
    </main>
  );
}
