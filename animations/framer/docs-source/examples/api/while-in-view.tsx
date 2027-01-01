"use client";

import { motion } from "motion/react";

export default function InViewCards() {
  return (
    <main className="mx-auto max-w-sm space-y-16 px-6 py-24">
      <p className="text-center text-slate-500">Scroll down ↓</p>
      {["First", "Second", "Third", "Fourth"].map((name) => (
        <motion.article
          key={name}
          initial={{ opacity: 0, y: 48 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="rounded-2xl bg-emerald-700 p-12 text-center text-xl text-white"
        >
          {name} card
        </motion.article>
      ))}
    </main>
  );
}
