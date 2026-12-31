"use client";

import { motion } from "motion/react";
import { useState } from "react";

export default function LayoutToggle() {
  const [open, setOpen] = useState(false);

  return (
    <motion.button
      layout
      onClick={() => setOpen(!open)}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      style={{ borderRadius: 20 }} // inline, so Motion can fix its shape while scaling
      className={`bg-emerald-700 p-6 text-left text-white ${open ? "h-52 w-80" : "h-20 w-48"}`}
    >
      <motion.span layout="position" className="block font-medium">
        {open ? "Click to shrink" : "Click to grow"}
      </motion.span>
    </motion.button>
  );
}
