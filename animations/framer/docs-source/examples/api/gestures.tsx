"use client";

import { motion } from "motion/react";

export default function GestureButton() {
  return (
    <motion.button
      whileHover={{ scale: 1.06 }}
      whileFocus={{ scale: 1.06 }}
      whileTap={{ scale: 0.95 }}
      transition={{ type: "spring", stiffness: 400, damping: 22 }}
      className="rounded-xl bg-emerald-700 px-7 py-3.5 text-white"
    >
      Hover, Tab to, or press me
    </motion.button>
  );
}
