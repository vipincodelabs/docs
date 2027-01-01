"use client";

import { motion } from "motion/react";
import { useState } from "react";

const options = ["Day", "Week", "Month"];

export default function SegmentedControl() {
  const [active, setActive] = useState("Day");

  return (
    <div className="flex rounded-full bg-slate-200 p-1">
      {options.map((option) => (
        <button
          key={option}
          aria-pressed={active === option}
          onClick={() => setActive(option)}
          className="relative px-6 py-2 text-sm"
        >
          {active === option && (
            <motion.span
              layoutId="segment-pill" // same id in every button = one shared element
              transition={{ type: "spring", stiffness: 400, damping: 32 }}
              style={{ borderRadius: 999 }}
              className="absolute inset-0 bg-white shadow"
            />
          )}
          <span className="relative">{option}</span>
        </button>
      ))}
    </div>
  );
}
