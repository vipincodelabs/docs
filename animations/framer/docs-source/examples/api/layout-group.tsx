"use client";

import { LayoutGroup, motion } from "motion/react";
import { useState } from "react";

function Panel({ title }: { title: string }) {
  const [open, setOpen] = useState(false);

  return (
    <motion.div layout style={{ borderRadius: 14 }} className="overflow-hidden bg-emerald-100 text-emerald-950">
      <motion.button layout="position" aria-expanded={open} onClick={() => setOpen(!open)} className="w-full p-4 text-left">
        {title}
      </motion.button>
      {open && (
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="px-4 pb-4 text-sm">
          My own state changed, but the other panels also move smoothly.
        </motion.p>
      )}
    </motion.div>
  );
}

export default function GroupedPanels() {
  return (
    <LayoutGroup>
      <div className="h-80 w-72 space-y-3">
        <Panel title="Panel one" />
        <Panel title="Panel two" />
        <Panel title="Panel three" />
      </div>
    </LayoutGroup>
  );
}
