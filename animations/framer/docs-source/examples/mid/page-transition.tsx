"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

const pages = {
  Home: "bg-emerald-100",
  Work: "bg-amber-100",
  Contact: "bg-sky-100",
};
type Page = keyof typeof pages;

export default function PageTransition() {
  const [page, setPage] = useState<Page>("Home");

  return (
    <div className="h-80 w-full max-w-md overflow-hidden rounded-2xl border border-slate-300">
      <nav className="flex gap-4 border-b border-slate-300 p-4 text-sm">
        {(Object.keys(pages) as Page[]).map((name) => (
          <button key={name} aria-current={page === name ? "page" : undefined} onClick={() => setPage(name)} className="aria-[current]:font-semibold">
            {name}
          </button>
        ))}
      </nav>

      <AnimatePresence mode="wait" initial={false}>
        <motion.main
          key={page} // new key = new page
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.25, ease: "easeInOut" }}
          className={`grid h-full place-items-center text-3xl font-semibold ${pages[page]}`}
        >
          {page}
        </motion.main>
      </AnimatePresence>
    </div>
  );
}
