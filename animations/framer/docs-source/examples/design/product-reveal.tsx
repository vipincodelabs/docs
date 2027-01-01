"use client";

import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";

const text = "A lamp that knows the time of day. Bright when you work. Warm when you rest.";

function Word({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.15, 1]);
  return <motion.span style={{ opacity }} className="mr-[0.25em] inline-block">{children}</motion.span>;
}

export default function ScrollReadText() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const words = text.split(" ");

  return (
    <main ref={ref} className="h-[280vh] bg-stone-950 text-stone-50">
      <div className="sticky top-0 flex h-screen items-center px-8">
        <p className="mx-auto max-w-2xl text-3xl font-medium leading-snug sm:text-5xl">
          {words.map((word, i) => (
            <Word key={i} progress={scrollYProgress} range={[(i / words.length) * 0.9, ((i + 1) / words.length) * 0.9]}>
              {word}
            </Word>
          ))}
        </p>
      </div>
    </main>
  );
}
