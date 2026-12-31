"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import { useState, type PointerEvent } from "react";

export default function CustomCursor() {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const smooth = { stiffness: 500, damping: 40 };
  const cursorX = useSpring(x, smooth);
  const cursorY = useSpring(y, smooth);
  const [state, setState] = useState<"hidden" | "dot" | "view">("hidden");

  function onPointerMove(event: PointerEvent) {
    if (event.pointerType !== "mouse") return; // fingers do not need a cursor
    x.set(event.clientX);
    y.set(event.clientY);
    const overCard = (event.target as Element).closest("[data-cursor='view']");
    setState(overCard ? "view" : "dot");
  }

  return (
    <main
      onPointerMove={onPointerMove}
      onPointerLeave={() => setState("hidden")}
      className="grid min-h-screen place-items-center"
    >
      <a href="#" onClick={(e) => e.preventDefault()} data-cursor="view" className="grid h-48 w-80 place-items-center rounded-3xl bg-linear-to-br from-sky-200 to-emerald-600 text-xl font-semibold">
        Project one
      </a>

      <motion.div aria-hidden style={{ x: cursorX, y: cursorY }} className="pointer-events-none fixed left-0 top-0 z-50">
        <motion.div
          initial={false}
          animate={state}
          variants={{ hidden: { scale: 0 }, dot: { scale: 0.18 }, view: { scale: 1 } }}
          transition={{ type: "spring", stiffness: 350, damping: 28 }}
          className="-ml-10 -mt-10 grid size-20 place-items-center rounded-full bg-slate-900 text-sm text-white"
        >
          <motion.span animate={{ opacity: state === "view" ? 1 : 0 }}>View</motion.span>
        </motion.div>
      </motion.div>
    </main>
  );
}
