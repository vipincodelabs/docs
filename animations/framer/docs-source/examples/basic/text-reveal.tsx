"use client";

import { motion } from "motion/react";

const lines = ["We make slow", "things feel fast."];

export default function LineReveal() {
  return (
    <h2 className="text-4xl font-semibold tracking-tight">
      {lines.map((line, i) => (
        // The outer span is the window. It hides everything outside it.
        <span key={line} className="block overflow-hidden pb-1">
          <motion.span
            className="block"
            initial={{ y: "110%" }}
            animate={{ y: 0 }}
            transition={{ duration: 0.8, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </h2>
  );
}
