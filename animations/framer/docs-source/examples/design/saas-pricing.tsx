"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

const plans = [
  { name: "Starter", month: 12, year: 9 },
  { name: "Team", month: 29, year: 23 },
];

export default function PricingToggle() {
  const [yearly, setYearly] = useState(false);

  return (
    <div className="w-full max-w-md">
      <button
        role="switch"
        aria-checked={yearly}
        onClick={() => setYearly(!yearly)}
        className="mx-auto mb-6 flex items-center gap-3 text-sm"
      >
        Pay yearly
        <span className={`flex h-7 w-12 rounded-full p-1 transition-colors ${yearly ? "justify-end bg-emerald-600" : "bg-slate-300"}`}>
          <motion.span layout transition={{ type: "spring", stiffness: 500, damping: 34 }} className="size-5 rounded-full bg-white" />
        </span>
      </button>
      <div className="grid grid-cols-2 gap-4">
        {plans.map((plan) => {
          const price = yearly ? plan.year : plan.month;
          return (
            <section key={plan.name} className="rounded-2xl border border-slate-300 p-6">
              <h3>{plan.name}</h3>
              <p className="mt-2 flex h-12 overflow-hidden text-4xl font-semibold tabular-nums">
                $
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={price}
                    initial={{ y: yearly ? 40 : -40, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: yearly ? -40 : 40, opacity: 0 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {price}
                  </motion.span>
                </AnimatePresence>
              </p>
              <p className="text-sm text-slate-500">per person, each month</p>
            </section>
          );
        })}
      </div>
    </div>
  );
}
