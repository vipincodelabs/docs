"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

export default function ThreeMoments() {
  const [show, setShow] = useState(true);

  return (
    <div className="flex h-52 w-72 flex-col items-center justify-between">
      <AnimatePresence>
        {show && (
          <motion.div
            key="card"
            initial={{ opacity: 0, y: 40 }} // 1. where it starts
            animate={{ opacity: 1, y: 0 }}  // 2. where it rests
            exit={{ opacity: 0, y: -40 }}   // 3. where it goes when removed
            className="rounded-2xl bg-emerald-600 px-8 py-10 text-white"
          >
            Hello, I am a card
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setShow(!show)}
        className="mt-auto rounded-lg bg-slate-900 px-4 py-2 text-sm text-white"
      >
        {show ? "Remove card" : "Add card"}
      </button>
    </div>
  );
}
