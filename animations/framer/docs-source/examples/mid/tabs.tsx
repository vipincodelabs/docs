"use client";

import { AnimatePresence, motion, type Variants } from "motion/react";
import { useState, type KeyboardEvent } from "react";

const tabs = [
  { name: "Overview", text: "See your whole project on one screen." },
  { name: "Activity", text: "Follow every change your team makes." },
  { name: "Settings", text: "Control roles, alerts, and billing." },
];

// custom is the direction: 1 = forward, -1 = back
const panel: Variants = {
  enter: (direction: number) => ({ x: direction * 40, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  leave: (direction: number) => ({ x: direction * -40, opacity: 0 }),
};

export default function Tabs() {
  const [[active, direction], setTab] = useState([0, 1]);

  const select = (next: number) => setTab([next, next > active ? 1 : -1]);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    const next = (active + step + tabs.length) % tabs.length;
    select(next);
    event.currentTarget.querySelectorAll("button")[next].focus();
  }

  return (
    <div className="w-80">
      <div role="tablist" aria-label="Project" onKeyDown={onKeyDown} className="flex border-b border-slate-200">
        {tabs.map((tab, i) => (
          <button
            key={tab.name}
            role="tab"
            id={`tab-${i}`}
            aria-selected={i === active}
            aria-controls="tab-panel"
            tabIndex={i === active ? 0 : -1}
            onClick={() => select(i)}
            className="relative px-4 py-3 text-sm"
          >
            {tab.name}
            {i === active && (
              <motion.span layoutId="tab-line" className="absolute inset-x-0 -bottom-px h-0.5 bg-emerald-700" />
            )}
          </button>
        ))}
      </div>

      <div id="tab-panel" role="tabpanel" aria-labelledby={`tab-${active}`} className="overflow-hidden py-6">
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.p
            key={active}
            custom={direction}
            variants={panel}
            initial="enter"
            animate="center"
            exit="leave"
            transition={{ duration: 0.2 }}
          >
            {tabs[active].text}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
