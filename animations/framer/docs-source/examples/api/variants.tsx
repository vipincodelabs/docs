"use client";

import { motion, stagger, type Variants } from "motion/react";
import { useState } from "react";

const list: Variants = {
  closed: {},
  open: { transition: { delayChildren: stagger(0.08) } },
};

const item: Variants = {
  closed: { opacity: 0, x: -24 },
  open: { opacity: 1, x: 0 },
};

export default function VariantList() {
  const [open, setOpen] = useState(true);

  return (
    <div className="w-64">
      <button
        onClick={() => setOpen(!open)}
        className="mb-4 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white"
      >
        Set to “{open ? "closed" : "open"}”
      </button>

      {/* Only the parent gets animate. The label flows down to the children. */}
      <motion.ul variants={list} initial="closed" animate={open ? "open" : "closed"} className="space-y-2">
        {["Design", "Build", "Test", "Ship"].map((text) => (
          <motion.li key={text} variants={item} className="rounded-lg bg-emerald-100 px-4 py-2 text-emerald-900">
            {text}
          </motion.li>
        ))}
      </motion.ul>
    </div>
  );
}
