"use client";

import { motion, stagger, type Variants } from "motion/react";

const heading: Variants = {
  hidden: {},
  show: { transition: { delayChildren: stagger(0.025) } },
};

const letter: Variants = {
  hidden: { y: "110%", rotate: 8 },
  show: { y: 0, rotate: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

export function SplitText({ text }: { text: string }) {
  return (
    <motion.h2 variants={heading} initial="hidden" animate="show" className="text-5xl font-semibold tracking-tight">
      {/* Screen readers get one clean sentence */}
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {text.split(" ").map((word, w) => (
          // Each word is one unit, so a line never breaks inside a word
          <span key={w} className="mr-[0.25em] inline-flex overflow-hidden pb-2">
            {Array.from(word).map((char, c) => (
              <motion.span key={c} variants={letter} className="inline-block origin-bottom-left">
                {char}
              </motion.span>
            ))}
          </span>
        ))}
      </span>
    </motion.h2>
  );
}

export default function SplitTextExample() {
  return (
    <div className="max-w-lg">
      <SplitText text="Every letter arrives in order" />
    </div>
  );
}
