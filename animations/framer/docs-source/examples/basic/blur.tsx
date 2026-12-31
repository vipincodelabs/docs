"use client";

import { motion } from "motion/react";

export default function BlurReveal() {
  return (
    <motion.h2
      initial={{ opacity: 0, filter: "blur(12px)", y: 16 }}
      animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="max-w-md text-center text-4xl font-semibold tracking-tight"
    >
      Clear ideas start a little blurry.
    </motion.h2>
  );
}
