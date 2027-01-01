"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

const faqs = [
  { q: "Can I cancel any time?", a: "Yes. Your plan stays active until the end of the month." },
  { q: "Do you offer a free trial?", a: "Yes. You get 14 days and we do not ask for a card." },
  { q: "Can I invite my team?", a: "Yes. Every paid plan includes at least five seats." },
];

export default function Accordion() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="h-72 w-full max-w-md divide-y divide-slate-200">
      {faqs.map((faq, i) => {
        const isOpen = open === i;
        return (
          <section key={faq.q}>
            <h3>
              <button
                id={`faq-button-${i}`}
                aria-expanded={isOpen}
                aria-controls={`faq-panel-${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full justify-between py-4 text-left font-medium"
              >
                {faq.q}
                <motion.span animate={{ rotate: isOpen ? 45 : 0 }} aria-hidden>+</motion.span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  key="panel"
                  id={`faq-panel-${i}`}
                  role="region"
                  aria-labelledby={`faq-button-${i}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  {/* Padding goes on this inner element, not on the animated one */}
                  <p className="pb-4 text-sm text-slate-600">{faq.a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        );
      })}
    </div>
  );
}
