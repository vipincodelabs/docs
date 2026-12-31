"use client";

import * as m from "motion/react-m";

export default function HeavyScene() {
  return (
    <m.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, rotate: 360 }}
      transition={{ duration: 1.2 }}
      className="size-40 bg-emerald-600"
    />
  );
}
