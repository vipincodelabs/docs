"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";

const slides = [
  { title: "Research", color: "bg-emerald-700" },
  { title: "Sketch", color: "bg-amber-600" },
  { title: "Build", color: "bg-sky-800" },
  { title: "Launch", color: "bg-rose-800" },
];

export default function HorizontalScroll() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);

  // How far must the track move? Its full width minus the screen width.
  useEffect(() => {
    const measure = () => {
      if (track.current) setDistance(track.current.scrollWidth - document.documentElement.clientWidth);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(document.documentElement);
    if (track.current) observer.observe(track.current);
    return () => observer.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const x = useTransform(() => -distance * scrollYProgress.get());

  return (
    <main>
      <p className="grid h-[50vh] place-items-center text-slate-500">Scroll down. The cards go sideways.</p>
      {/* Extra height = distance, so 1px of scroll moves the track 1px */}
      <section ref={section} style={{ height: `calc(100vh + ${distance}px)` }} className="relative">
        <div className="sticky top-0 flex h-screen items-center overflow-hidden">
          <motion.div ref={track} style={{ x }} className="flex w-max gap-6 px-8">
            {slides.map((slide) => (
              <article key={slide.title} className={`flex h-72 w-80 items-end rounded-3xl p-8 text-3xl font-semibold text-white ${slide.color}`}>
                {slide.title}
              </article>
            ))}
          </motion.div>
        </div>
      </section>
      <p className="grid h-[50vh] place-items-center text-slate-500">Back to normal scrolling</p>
    </main>
  );
}
