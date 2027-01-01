"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

export default function SlideToast() {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative grid h-64 w-full max-w-md place-items-center overflow-hidden rounded-2xl bg-slate-100">
      <button onClick={() => setOpen(!open)} className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white">
        {open ? "Close" : "Open"} toast
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            key="toast"
            role="status"
            initial={{ y: "120%" }} // below its final place
            animate={{ y: 0 }}      // slide up
            exit={{ y: "120%" }}    // slide down
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-x-4 bottom-4 rounded-xl bg-white p-4 shadow-lg"
          >
            Link copied to clipboard
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
