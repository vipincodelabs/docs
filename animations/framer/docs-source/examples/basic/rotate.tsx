"use client";

import { motion } from "motion/react";
import { useState } from "react";

export default function RotateExamples() {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex items-center gap-12">
      {/* A: rotate between two states */}
      <button
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex items-center gap-3 rounded-lg border border-slate-300 px-4 py-2"
      >
        Details
        <motion.svg animate={{ rotate: open ? 180 : 0 }} viewBox="0 0 24 24" className="size-5" aria-hidden>
          <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" />
        </motion.svg>
      </button>

      {/* B: rotate forever */}
      <motion.div
        role="status"
        aria-label="Loading"
        animate={{ rotate: 360 }}
        transition={{ duration: 0.9, ease: "linear", repeat: Infinity }}
        className="size-10 rounded-full border-4 border-emerald-200 border-t-emerald-700"
      />
    </div>
  );
}
