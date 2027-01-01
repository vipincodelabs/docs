"use client";

import { motion, stagger, type Variants } from "motion/react";

const features = ["Fast setup", "Team roles", "Live reports", "Dark mode", "API access", "Daily backup"];

const grid: Variants = {
  hidden: {},
  show: { transition: { delayChildren: stagger(0.07, { startDelay: 0.15 }) } },
};

const tile: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
};

export default function FeatureGrid() {
  return (
    <motion.ul variants={grid} initial="hidden" animate="show" className="grid w-full max-w-md grid-cols-2 gap-3">
      {features.map((name) => (
        <motion.li key={name} variants={tile} className="rounded-xl bg-emerald-100 p-5 text-emerald-900">
          {name}
        </motion.li>
      ))}
    </motion.ul>
  );
}
