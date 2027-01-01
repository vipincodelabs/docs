"use client";

import { motion } from "motion/react";

const ease = [0.76, 0, 0.24, 1] as const;

export default function ImageReveal() {
  return (
    <motion.figure
      initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
      animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
      transition={{ duration: 1.1, ease }}
      className="h-64 w-full max-w-md overflow-hidden rounded-2xl"
    >
      {/* Replace this div with <Image fill className="object-cover" ... /> */}
      <motion.div
        initial={{ scale: 1.3 }}
        animate={{ scale: 1 }}
        transition={{ duration: 1.4, ease }}
        className="size-full bg-linear-to-br from-amber-200 via-rose-400 to-indigo-700"
      />
    </motion.figure>
  );
}
