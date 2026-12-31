"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

export default function Fade() {
  const [visible, setVisible] = useState(true);

  return (
    <div className="flex h-44 flex-col items-center gap-5">
      <button
        onClick={() => setVisible(!visible)}
        className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white"
      >
        {visible ? "Hide" : "Show"} message
      </button>

      <AnimatePresence>
        {visible && (
          <motion.p
            key="message"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="rounded-xl bg-emerald-100 px-6 py-5 text-emerald-900"
          >
            Your order is on the way.
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
