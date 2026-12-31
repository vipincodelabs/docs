"use client";

import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";

const sections = [
  { title: "Plan", color: "bg-emerald-700" },
  { title: "Build", color: "bg-sky-800" },
  { title: "Ship", color: "bg-amber-700" },
];

type StackSectionProps = { title: string; color: string; index: number; progress: MotionValue<number> };

function StackSection({ title, color, index, progress }: StackSectionProps) {
  const steps = sections.length - 1;
  const isLast = index === steps;
  // This section shrinks only while the next one covers it
  // Scroll ranges must stay between 0 and 1, so the last section uses the full range
  const range = isLast ? [0, 1] : [index / steps, (index + 1) / steps];
  const scale = useTransform(progress, range, [1, isLast ? 1 : 0.88]);
  const opacity = useTransform(progress, range, [1, isLast ? 1 : 0.35]);

  return (
    <div className="sticky top-0 h-screen">
      <motion.section
        style={{ scale, opacity }}
        className={`grid h-full place-items-center rounded-3xl text-5xl font-semibold text-white ${color}`}
      >
        {title}
      </motion.section>
    </div>
  );
}

export default function SmoothSections() {
  const ref = useRef<HTMLElement>(null);
  // Measure the parent. Sticky children move, so they are bad targets.
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  return (
    <main ref={ref} className="relative bg-slate-950">
      {sections.map((section, i) => (
        <StackSection key={section.title} {...section} index={i} progress={scrollYProgress} />
      ))}
    </main>
  );
}
