"use client";

import { MotionConfig, motion, useMotionTemplate, useScroll, useSpring, useTransform } from "motion/react";
import { useRef, useState } from "react";
import { Counter, Group, Item, Lines, ease, spring, useScrollMove } from "./motion-kit";

// #region lamp
/** The one visual idea of the page: a lamp whose light changes. */
function Lamp({ glow = "#ffc46b", className = "" }: { glow?: string; className?: string }) {
  return (
    <div aria-hidden className={`relative aspect-square ${className}`}>
      <motion.div initial={false} animate={{ backgroundColor: glow }} transition={{ duration: 0.8 }} className="absolute inset-[4%] rounded-full opacity-60 blur-3xl" />
      <motion.div initial={false} animate={{ backgroundColor: glow }} transition={{ duration: 0.8 }} className="absolute inset-x-[22%] top-[16%] aspect-square rounded-full" />
      <div className="absolute bottom-[8%] left-1/2 h-[24%] w-[5%] -translate-x-1/2 bg-[#d9cfc0]" />
      <div className="absolute bottom-[6%] left-1/2 h-[4%] w-[36%] -translate-x-1/2 rounded-full bg-[#d9cfc0]" />
    </div>
  );
}
// #endregion

// #region hero
function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const lampY = useScrollMove(scrollYProgress, [0, 1], ["0%", "22%"]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.55], [1, 0]);

  return (
    <section ref={ref} className="relative grid min-h-screen items-center overflow-hidden px-6 py-24 sm:px-12 lg:grid-cols-2">
      <motion.div style={{ opacity: textOpacity }} className="relative z-10">
        <h1 className="text-6xl font-medium leading-none tracking-tighter sm:text-8xl"><Lines lines={["Light that", "follows you"]} delay={0.5} /></h1>
        <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.95, ease: ease.out }} className="mt-6 max-w-sm text-lg text-[#c9bda9]">
          Sol changes through the day, so your evenings feel like evenings.
        </motion.p>
        <motion.a href="#buy" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 1.05, ease: ease.out }} className="mt-8 inline-block rounded-full bg-[#ffc46b] px-7 py-3.5 font-medium text-[#1c1712]">
          Order Sol, $180
        </motion.a>
      </motion.div>
      <motion.div style={{ y: lampY }}>
        {/* First the light turns on. Then the words arrive. */}
        <motion.div initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.4, ease: ease.out }}>
          <Lamp className="mx-auto w-full max-w-lg" />
        </motion.div>
      </motion.div>
    </section>
  );
}
// #endregion

// #region day
const hours = [
  { name: "Morning", glow: "#fff1cf", text: "Cool and bright. It helps you wake up." },
  { name: "Afternoon", glow: "#ffd98f", text: "Clear and steady. It is made for work." },
  { name: "Evening", glow: "#ff9a4d", text: "Low and warm. It tells your body to rest." },
];

function DayPicker() {
  const [active, setActive] = useState(1);

  return (
    <section className="grid items-center gap-12 px-6 py-28 sm:px-12 lg:grid-cols-2">
      <Lamp glow={hours[active].glow} className="mx-auto w-full max-w-md" />
      <Group>
        <Item><h2 className="mb-8 text-5xl font-medium tracking-tight">Try the day</h2></Item>
        {hours.map((hour, i) => (
          <Item key={hour.name}>
            <button aria-pressed={active === i} onClick={() => setActive(i)} className="relative w-full border-b border-white/20 py-5 text-left">
              <motion.span initial={false} animate={{ x: active === i ? 12 : 0, opacity: active === i ? 1 : 0.6 }} transition={spring.snappy} className="block">
                <strong className="text-2xl font-medium">{hour.name}</strong>
                <span className="mt-1 block text-[#c9bda9]">{hour.text}</span>
              </motion.span>
              {active === i && <motion.span layoutId="hour-line" transition={spring.snappy} className="absolute inset-x-0 -bottom-px h-0.5 bg-[#ffc46b]" />}
            </button>
          </Item>
        ))}
      </Group>
    </section>
  );
}
// #endregion

// #region window
function Room() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 160, damping: 32 });
  const inset = useTransform(smooth, [0, 0.7], [28, 0]);
  const radius = useTransform(smooth, [0, 0.7], [40, 0]);
  const clipPath = useMotionTemplate`inset(${inset}% round ${radius}px)`;
  const captionOpacity = useTransform(smooth, [0.65, 0.85], [0, 1]);

  return (
    <section ref={ref} className="relative h-[230vh]">
      <div className="sticky top-0 h-screen overflow-hidden">
        {/* Replace this div with a full-size photo of a room */}
        <motion.div style={{ clipPath }} className="absolute inset-0 grid place-items-center bg-linear-to-t from-[#4a2412] via-[#c9682c] to-[#ffd08a]">
          <motion.h2 style={{ opacity: captionOpacity }} className="px-6 text-center text-5xl font-medium tracking-tight text-[#1c1712] sm:text-7xl">One lamp. The whole room.</motion.h2>
        </motion.div>
      </div>
    </section>
  );
}
// #endregion

// #region facts
function Facts() {
  return (
    <section className="px-6 py-28 sm:px-12">
      <Group className="grid gap-12 sm:grid-cols-3">
        {[
          { to: 25, suffix: " years", text: "of life from each light" },
          { to: 9, suffix: " watts", text: "at full power" },
          { to: 100, suffix: "%", text: "of parts can be repaired" },
        ].map((fact) => (
          <Item key={fact.text}>
            <p className="text-6xl font-medium tracking-tight"><Counter to={fact.to} suffix={fact.suffix} /></p>
            <p className="mt-2 text-[#c9bda9]">{fact.text}</p>
          </Item>
        ))}
      </Group>
    </section>
  );
}
// #endregion

// #region buy
function Buy() {
  return (
    <section id="buy" className="grid min-h-[80vh] place-items-center bg-[#ffc46b] px-6 text-center text-[#1c1712]">
      <div>
        <h2 className="text-6xl font-medium tracking-tighter sm:text-8xl"><Lines lines={["Turn it on"]} /></h2>
        <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} transition={spring.snappy} className="mt-10 rounded-full bg-[#1c1712] px-9 py-4 text-lg text-[#f7efe2]">Order Sol, $180</motion.button>
        <p className="mt-6 text-sm">Sol is a made-up product for this course.</p>
      </div>
    </section>
  );
}
// #endregion

export default function PremiumPage() {
  return (
    <MotionConfig reducedMotion="user">
      <main className="bg-[#1c1712] text-[#f7efe2]">
        <Hero />
        <DayPicker />
        <Room />
        <Facts />
        <Buy />
      </main>
    </MotionConfig>
  );
}
