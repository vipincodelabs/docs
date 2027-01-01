"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { useRef, useState } from "react";

const chapters = [
  { title: "A seed", text: "Every tree starts small.", scale: 0.25, color: "#b45309" },
  { title: "A sapling", text: "Light and water do the work.", scale: 0.6, color: "#65a30d" },
  { title: "A tree", text: "Now it gives shade to others.", scale: 1, color: "#047857" },
];

export default function ScrollStory() {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    const next = Math.min(chapters.length - 1, Math.floor(progress * chapters.length));
    setActive(next); // React skips the render when the number is the same
  });

  const chapter = chapters[active];

  return (
    <main ref={ref} style={{ height: `${chapters.length * 100}vh` }}>
      <div className="sticky top-0 grid h-screen content-center justify-items-center gap-10 overflow-hidden">
        <div className="grid size-56 place-items-center">
          <motion.div
            initial={false}
            animate={{ scale: chapter.scale, backgroundColor: chapter.color }}
            transition={{ type: "spring", stiffness: 120, damping: 18 }}
            className="size-full rounded-full"
          />
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.25 }}
            className="text-center"
          >
            <h2 className="text-3xl font-semibold">{chapter.title}</h2>
            <p className="mt-2 text-slate-600">{chapter.text}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </main>
  );
}
