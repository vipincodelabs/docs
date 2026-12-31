"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

const morph = { type: "spring", stiffness: 420, damping: 34 } as const;

export default function MorphingPlayer() {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex h-72 w-full items-start justify-center rounded-3xl bg-slate-200 pt-6">
      <motion.button
        layout
        transition={morph}
        whileTap={{ scale: 0.98 }}
        aria-expanded={open}
        aria-label={open ? "Close player" : "Open player"}
        onClick={() => setOpen(!open)}
        style={{ borderRadius: 32 }}
        className={`relative flex items-start overflow-hidden bg-slate-950 text-left text-white ${open ? "h-44 w-80 p-5" : "h-12 w-52 p-2"}`}
      >
        <motion.span
          layout
          transition={morph}
          style={{ borderRadius: open ? 14 : 8 }}
          className={`block bg-linear-to-br from-fuchsia-300 to-orange-500 ${open ? "size-16" : "size-8"}`}
        />
        <AnimatePresence initial={false}>
          {open && (
            <motion.span
              key="info"
              initial={{ opacity: 0, filter: "blur(6px)" }}
              animate={{ opacity: 1, filter: "blur(0px)", transition: { delay: 0.12, duration: 0.25 } }}
              exit={{ opacity: 0, transition: { duration: 0.08 } }}
              className="absolute inset-x-5 bottom-5 flex justify-between text-sm"
            >
              <span><strong className="block text-base">Night Drive</strong>The Slow Lanes</span>
              <span className="self-end tabular-nums">2:41</span>
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );
}
