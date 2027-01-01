"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState, useSyncExternalStore } from "react";

export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (notify) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", notify);
      return () => media.removeEventListener("change", notify);
    },
    () => window.matchMedia(query).matches,
    () => false, // the server does not know the screen size
  );
}

export default function ResponsivePanel() {
  const [open, setOpen] = useState(false);
  const isWide = useMediaQuery("(min-width: 640px)");

  // Wide screen: a side panel. Small screen: a bottom sheet.
  const hidden = isWide ? { x: "100%", y: 0 } : { x: 0, y: "100%" };

  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden">
      <button onClick={() => setOpen(!open)} className="rounded-lg bg-slate-900 px-4 py-2 text-white">
        {open ? "Close" : "Open"} filters
      </button>
      <AnimatePresence>
        {open && (
          <motion.aside
            key="filters"
            aria-label="Filters"
            initial={hidden}
            animate={{ x: 0, y: 0 }}
            exit={hidden}
            transition={{ type: "spring", stiffness: 320, damping: 36 }}
            className={`absolute bg-emerald-800 p-6 text-white ${isWide ? "inset-y-0 right-0 w-56" : "inset-x-0 bottom-0 h-40"}`}
          >
            {isWide ? "Side panel" : "Bottom sheet"}
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}
