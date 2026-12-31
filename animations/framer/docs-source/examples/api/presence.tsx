"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";

export default function Notifications() {
  const nextId = useRef(3);
  const [items, setItems] = useState([1, 2]);

  return (
    <div className="h-72 w-72">
      <button
        onClick={() => setItems([nextId.current++, ...items].slice(0, 4))}
        className="mb-4 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white"
      >
        Add message
      </button>

      <ul className="relative space-y-2">
        <AnimatePresence mode="popLayout" initial={false}>
          {items.map((id) => (
            <motion.li
              key={id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, x: 60 }}
              className="flex w-full justify-between rounded-lg bg-emerald-100 px-4 py-2 text-emerald-900"
            >
              Message {id}
              <button aria-label={`Remove message ${id}`} onClick={() => setItems(items.filter((i) => i !== id))}>
                ✕
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}
