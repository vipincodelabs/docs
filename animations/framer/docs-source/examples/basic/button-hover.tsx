"use client";

import { motion, type Variants } from "motion/react";

const fill: Variants = { rest: { scaleX: 0 }, hover: { scaleX: 1 } };
const arrow: Variants = { rest: { x: 0 }, hover: { x: 6 } };

export default function HoverButton() {
  return (
    <motion.a
      href="#"
      onClick={(event) => event.preventDefault()}
      initial="rest"
      animate="rest"
      whileHover="hover"
      whileFocus="hover"
      whileTap={{ scale: 0.97 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="relative inline-flex overflow-hidden rounded-full bg-slate-900 px-7 py-3.5 text-white"
    >
      <motion.span
        variants={fill}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0 origin-left bg-emerald-700"
      />
      <span className="relative flex gap-2">
        View the work
        <motion.span variants={arrow} aria-hidden>→</motion.span>
      </span>
    </motion.a>
  );
}
