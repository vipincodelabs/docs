"use client";

import { AnimatePresence, motion, stagger, type Variants } from "motion/react";
import { useEffect, useState } from "react";

const ease = [0.22, 1, 0.36, 1] as const;

const panel: Variants = {
  closed: { clipPath: "inset(0 0 100% 0)", transition: { duration: 0.35, ease } },
  open: {
    clipPath: "inset(0 0 0% 0)",
    transition: { duration: 0.5, ease, delayChildren: stagger(0.06, { startDelay: 0.15 }) },
  },
};

const row: Variants = {
  closed: { opacity: 0, y: 24 },
  open: { opacity: 1, y: 0, transition: { duration: 0.4, ease } },
};

export default function MobileNav() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="relative h-[420px] w-72 overflow-hidden rounded-3xl border border-slate-300 bg-white">
      <header className="relative z-10 flex items-center justify-between p-5">
        <strong className={open ? "text-white" : ""}>Studio</strong>
        <button
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen(!open)}
          className={`grid size-10 place-items-center ${open ? "text-white" : ""}`}
        >
          <motion.span animate={open ? { rotate: 45, y: 4 } : { rotate: 0, y: 0 }} className="col-start-1 row-start-1 mb-2 h-0.5 w-6 bg-current" />
          <motion.span animate={open ? { rotate: -45, y: -4 } : { rotate: 0, y: 0 }} className="col-start-1 row-start-1 mt-2 h-0.5 w-6 bg-current" />
        </button>
      </header>
      <p className="p-5 text-slate-500">Page content</p>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-menu"
            aria-label="Mobile"
            variants={panel}
            initial="closed"
            animate="open"
            exit="closed"
            className="absolute inset-0 flex flex-col justify-end gap-3 bg-emerald-900 p-6 text-3xl text-white"
          >
            {["Work", "Services", "About", "Contact"].map((link) => (
              <motion.a key={link} variants={row} href="#" onClick={(e) => { e.preventDefault(); setOpen(false); }}>
                {link}
              </motion.a>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </div>
  );
}
