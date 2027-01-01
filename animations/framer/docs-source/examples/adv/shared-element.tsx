"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

const items = [
  { id: "sun", title: "Sunrise", color: "from-amber-200 to-rose-500" },
  { id: "sea", title: "Deep sea", color: "from-sky-300 to-indigo-900" },
  { id: "wood", title: "Forest", color: "from-lime-200 to-emerald-900" },
  { id: "dusk", title: "Dusk", color: "from-violet-300 to-slate-900" },
];
type Item = (typeof items)[number];

function Detail({ item, onClose }: { item: Item; onClose: () => void }) {
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeButton.current?.focus();
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="absolute inset-0 z-10 grid place-items-center p-6">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-white/95"
      />
      <article className="relative w-full max-w-sm">
        <motion.div
          layoutId={`art-${item.id}`} // same id as the small card
          style={{ borderRadius: 24 }}
          className={`h-56 bg-linear-to-br ${item.color}`}
        />
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.2 } }} exit={{ opacity: 0 }} className="flex justify-between pt-4">
          <h3 className="text-xl font-semibold">{item.title}</h3>
          <button ref={closeButton} onClick={onClose} className="underline">Close</button>
        </motion.div>
      </article>
    </div>
  );
}

export default function SharedElementGallery() {
  const [open, setOpen] = useState<Item | null>(null);

  return (
    <div className="relative grid min-h-screen place-items-center">
      <div className="grid grid-cols-2 gap-4">
        {items.map((item) => (
          <button key={item.id} aria-label={`Open ${item.title}`} onClick={() => setOpen(item)}>
            <motion.div
              layoutId={`art-${item.id}`}
              style={{ borderRadius: 16 }}
              className={`size-32 bg-linear-to-br ${item.color}`}
            />
          </button>
        ))}
      </div>
      <AnimatePresence>
        {open && <Detail key={open.id} item={open} onClose={() => setOpen(null)} />}
      </AnimatePresence>
    </div>
  );
}
