"use client";

import { motion } from "motion/react";

export default function CssAndMotion() {
  return (
    // Outer element: Motion controls the entrance and the lift (transform, opacity)
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6 }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
    >
      {/* Inner element: CSS controls simple color changes */}
      <a
        href="#"
        onClick={(e) => e.preventDefault()}
        className="flex w-72 items-center gap-4 rounded-2xl border border-slate-300 bg-white p-6 transition-colors duration-200 hover:border-emerald-600 hover:bg-emerald-50"
      >
        {/* CSS is great for endless loops with no logic */}
        <span className="size-3 animate-pulse rounded-full bg-emerald-600" />
        System is online
      </a>
    </motion.div>
  );
}
