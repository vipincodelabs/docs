"use client";

import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from "motion/react";
import type { PointerEvent } from "react";

const spring = { stiffness: 250, damping: 22 };

/** Gives you a tilt style and the pointer events that control it. */
export function useTilt(max = 10) {
  const px = useMotionValue(0.5); // pointer place inside the card, from 0 to 1
  const py = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(py, [0, 1], [max, -max]), spring);
  const rotateY = useSpring(useTransform(px, [0, 1], [-max, max]), spring);
  const shineX = useTransform(px, (v) => v * 100);
  const shineY = useTransform(py, (v) => v * 100);
  const shine = useMotionTemplate`radial-gradient(circle at ${shineX}% ${shineY}%, rgb(255 255 255 / 0.45), transparent 55%)`;

  const handlers = {
    onPointerMove(event: PointerEvent<HTMLElement>) {
      if (event.pointerType !== "mouse") return;
      const box = event.currentTarget.getBoundingClientRect();
      px.set((event.clientX - box.left) / box.width);
      py.set((event.clientY - box.top) / box.height);
    },
    onPointerLeave() {
      px.set(0.5);
      py.set(0.5);
    },
  };

  return { style: { rotateX, rotateY }, shine, handlers };
}

export default function TiltCard() {
  const { style, shine, handlers } = useTilt(12);

  return (
    // Events are on the flat wrapper, so the measured box stays still
    <div {...handlers} style={{ perspective: 800 }}>
      <motion.div style={style} className="relative grid h-44 w-72 items-end overflow-hidden rounded-2xl bg-linear-to-br from-emerald-600 to-slate-900 p-6 text-white">
        <motion.div style={{ background: shine }} className="absolute inset-0" />
        <p className="relative font-medium">Member card</p>
      </motion.div>
    </div>
  );
}
