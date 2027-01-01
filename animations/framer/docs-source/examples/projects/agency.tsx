"use client";

import { MotionConfig, motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Group, Item, Lines, ease, useScrollMove } from "./motion-kit";

// #region intro
/** A short curtain. It never blocks the page for more than one second. */
function Curtain() {
  const reduce = useReducedMotion();
  if (reduce) return null;
  return (
    <motion.div
      aria-hidden
      initial={{ y: 0 }}
      animate={{ y: "-100%" }}
      transition={{ duration: 0.8, ease: ease.inOut }}
      className="pointer-events-none fixed inset-0 z-50 bg-[#ff5a36]"
    />
  );
}
// #endregion

// #region hero
function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const leftX = useScrollMove(scrollYProgress, [0, 1], ["0%", "-18%"]);
  const rightX = useScrollMove(scrollYProgress, [0, 1], ["0%", "18%"]);

  return (
    <section ref={ref} className="flex min-h-screen flex-col justify-between overflow-hidden px-6 py-8 sm:px-12">
      <div className="flex justify-between"><strong>Loud Room</strong><a href="#work" className="underline underline-offset-4">Our work</a></div>
      <h1 className="text-[17vw] font-bold uppercase leading-[0.85] tracking-tighter">
        <motion.span style={{ x: leftX }} className="block"><Lines lines={["Brands"]} delay={0.5} /></motion.span>
        <motion.span style={{ x: rightX }} className="block text-right"><Lines lines={["that talk"]} delay={0.6} /></motion.span>
      </h1>
      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1, duration: 0.6 }} className="max-w-sm text-lg">
        We are twelve people who make names, websites, and films for companies with something to say.
      </motion.p>
    </section>
  );
}
// #endregion

// #region statement
const statement = "Most brands whisper. We help them find a voice, and then we turn it up.".split(" ");

function Word({ word, progress, index }: { word: string; progress: MotionValue<number>; index: number }) {
  const start = (index / statement.length) * 0.85;
  const opacity = useTransform(progress, [start, start + 0.12], [0.15, 1]);
  return <motion.span style={{ opacity }} className="mr-[0.25em] inline-block">{word}</motion.span>;
}

function Statement() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  return (
    <section ref={ref} className="relative h-[220vh] bg-[#171310] text-[#f6efe4]">
      <div className="sticky top-0 flex h-screen items-center px-6 sm:px-12">
        <p className="max-w-5xl text-4xl font-semibold leading-tight tracking-tight sm:text-7xl">
          {statement.map((word, i) => <Word key={i} word={word} index={i} progress={scrollYProgress} />)}
        </p>
      </div>
    </section>
  );
}
// #endregion

// #region work
const cases = [
  { name: "Salt Museum", kind: "Identity", art: "from-cyan-100 to-blue-800" },
  { name: "Pepper Radio", kind: "Launch film", art: "from-yellow-200 to-red-700" },
  { name: "Oat Club", kind: "Packaging", art: "from-orange-100 to-amber-800" },
  { name: "Night Bus", kind: "Website", art: "from-fuchsia-300 to-indigo-950" },
];

function Work() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);

  useEffect(() => {
    const measure = () => track.current && setDistance(Math.max(0, track.current.scrollWidth - document.documentElement.clientWidth));
    const observer = new ResizeObserver(measure);
    observer.observe(document.documentElement);
    if (track.current) observer.observe(track.current);
    return () => observer.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const x = useTransform(() => -distance * scrollYProgress.get());

  return (
    <section id="work" ref={section} style={{ height: `calc(100vh + ${distance}px)` }} className="relative">
      <div className="sticky top-0 flex h-screen items-center overflow-hidden">
        <motion.div ref={track} style={{ x }} className="flex w-max gap-8 px-6 sm:px-12">
          {cases.map((item) => (
            <article key={item.name} className="w-[78vw] max-w-xl">
              <div className={`h-[58vh] rounded-3xl bg-linear-to-br ${item.art}`} />
              <h3 className="mt-4 flex justify-between text-2xl font-semibold">{item.name}<span className="text-base font-normal">{item.kind}</span></h3>
            </article>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
// #endregion

// #region footer
function Footer() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const y = useScrollMove(scrollYProgress, [0, 1], ["-40%", "0%"], "0%");

  return (
    // The content starts higher and settles, so the page seems to lift off it
    <footer ref={ref} className="h-[80vh] overflow-hidden bg-[#ff5a36]">
      <motion.div style={{ y }} className="flex h-full flex-col justify-between px-6 py-12 sm:px-12">
        <p className="max-w-sm text-lg">Loud Room is a made-up agency for this course.</p>
        <a href="mailto:hello@example.com" className="text-[13vw] font-bold leading-none tracking-tighter">Say hello</a>
      </motion.div>
    </footer>
  );
}
// #endregion

export default function AgencyPage() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="bg-[#f6efe4] text-[#171310]">
        <Curtain />
        <main>
          <Hero />
          <Statement />
          <Work />
          <section className="px-6 py-28 sm:px-12">
            <Group className="divide-y divide-[#171310]/30">
              {["Naming", "Identity", "Websites", "Film"].map((service) => (
                <Item key={service} className="py-6 text-4xl font-semibold tracking-tight sm:text-6xl">{service}</Item>
              ))}
            </Group>
          </section>
        </main>
        <Footer />
      </div>
    </MotionConfig>
  );
}
