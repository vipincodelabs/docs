"use client";

import { motion, stagger, type Variants } from "motion/react";
import { useState } from "react";

const card: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, when: "beforeChildren", delayChildren: stagger(0.08) },
  },
};

const row: Variants = {
  hidden: { opacity: 0, x: -12 },
  visible: { opacity: 1, x: 0 },
};

// A function variant: each bar sends its own number with custom
const bar: Variants = {
  hidden: { scaleX: 0 },
  visible: (value: number) => ({ scaleX: value, transition: { duration: 0.6, ease: "easeOut" } }),
};

const skills = [
  { name: "Layout", value: 0.9 },
  { name: "Motion", value: 0.7 },
  { name: "Testing", value: 0.5 },
];

export default function SkillCard() {
  const [run, setRun] = useState(0);

  return (
    <div className="w-72">
      <motion.section key={run} variants={card} initial="hidden" animate="visible" className="rounded-2xl bg-slate-900 p-6 text-white">
        <h3 className="mb-4 font-medium">Skills</h3>
        {skills.map((skill) => (
          <motion.div key={skill.name} variants={row} className="mb-3 text-sm">
            {skill.name}
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-700">
              <motion.div variants={bar} custom={skill.value} className="h-full origin-left bg-emerald-400" />
            </div>
          </motion.div>
        ))}
      </motion.section>
      <button onClick={() => setRun(run + 1)} className="mt-4 text-sm underline">Play again</button>
    </div>
  );
}
