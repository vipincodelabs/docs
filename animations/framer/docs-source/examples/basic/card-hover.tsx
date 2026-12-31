"use client";

import { motion, type Variants } from "motion/react";

const card: Variants = { rest: { y: 0 }, hover: { y: -8 } };
const shadow: Variants = { rest: { opacity: 0 }, hover: { opacity: 1 } };
const image: Variants = { rest: { scale: 1 }, hover: { scale: 1.08 } };

export default function HoverCard() {
  return (
    <motion.article
      variants={card}
      initial="rest"
      animate="rest"
      whileHover="hover"
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
      className="relative w-72 rounded-2xl bg-white"
    >
      {/* Fade a ready-made shadow. Do not animate box-shadow itself. */}
      <motion.div variants={shadow} className="absolute inset-0 -z-10 rounded-2xl shadow-2xl" />

      <div className="overflow-hidden rounded-t-2xl">
        {/* Use a real <Image /> here in your project */}
        <motion.div variants={image} className="h-40 bg-linear-to-br from-emerald-300 to-sky-600" />
      </div>
      <div className="rounded-b-2xl border border-t-0 border-slate-200 p-5">
        <h3 className="font-semibold">Mountain cabin</h3>
        <p className="text-sm text-slate-500">Two nights from $180</p>
      </div>
    </motion.article>
  );
}
