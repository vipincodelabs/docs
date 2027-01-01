"use client";

import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react";
import { useState, type PointerEvent } from "react";

const work = [
  { name: "Nordic Air", type: "Brand", color: "from-sky-200 to-indigo-700" },
  { name: "Olive & Co", type: "Website", color: "from-lime-200 to-emerald-800" },
  { name: "Museum of Light", type: "Campaign", color: "from-amber-200 to-rose-700" },
];

export default function AgencyWorkList() {
  const [active, setActive] = useState<number | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const smoothX = useSpring(x, { stiffness: 250, damping: 28 });
  const smoothY = useSpring(y, { stiffness: 250, damping: 28 });

  function onPointerMove(event: PointerEvent<HTMLUListElement>) {
    if (event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    x.set(event.clientX - box.left);
    y.set(event.clientY - box.top);
  }

  return (
    <ul onPointerMove={onPointerMove} onPointerLeave={() => setActive(null)} className="relative w-full max-w-lg">
      {work.map((project, i) => (
        <li key={project.name} onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)} className="border-b border-slate-300">
          <motion.a
            href="#"
            onClick={(e) => e.preventDefault()}
            animate={{ opacity: active === null || active === i ? 1 : 0.35, x: active === i ? 12 : 0 }}
            transition={{ duration: 0.25 }}
            className="flex items-baseline justify-between py-6"
          >
            <span className="text-3xl font-medium tracking-tight">{project.name}</span>
            <span className="text-sm text-slate-500">{project.type}</span>
          </motion.a>
        </li>
      ))}
      <motion.li aria-hidden style={{ x: smoothX, y: smoothY }} className="pointer-events-none absolute left-0 top-0 list-none">
        <AnimatePresence>
          {active !== null && (
            <motion.div
              key={active}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.25 }}
              className={`absolute left-4 top-4 h-28 w-40 rounded-xl bg-linear-to-br ${work[active].color}`}
            />
          )}
        </AnimatePresence>
      </motion.li>
    </ul>
  );
}
