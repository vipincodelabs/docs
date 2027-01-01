"use client";

import { AnimatePresence, MotionConfig, motion, useMotionValueEvent, useScroll } from "motion/react";
import { useRef, useState } from "react";
import { Counter, Group, Item, ease, spring, time, useScrollMove } from "./motion-kit";

// #region nav
function Nav() {
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);

  useMotionValueEvent(scrollY, "change", (now) => {
    const before = scrollY.getPrevious() ?? 0;
    setHidden(now > before && now > 120); // hide going down, show going up
  });

  return (
    <motion.header
      initial={false}
      animate={{ y: hidden ? "-110%" : "0%" }}
      transition={{ duration: 0.3, ease: ease.out }}
      onFocusCapture={() => setHidden(false)} // keyboard users must see it
      className="fixed inset-x-0 top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4 sm:px-12"
    >
      <strong>Ledgerly</strong>
      <nav aria-label="Main" className="flex items-center gap-6 text-sm">
        <a href="#features" className="max-sm:hidden">Features</a>
        <a href="#pricing">Pricing</a>
        <a href="#pricing" className="rounded-lg bg-indigo-700 px-4 py-2 text-white">Start free</a>
      </nav>
    </motion.header>
  );
}
// #endregion

// #region hero
const invoices = [
  { name: "Blue Bakery", amount: "$1,240", state: "Paid" },
  { name: "North Studio", amount: "$3,800", state: "Paid" },
  { name: "Kite Travel", amount: "$960", state: "Sent" },
];

function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const mockY = useScrollMove(scrollYProgress, [0, 1], [0, -60]);

  return (
    <section ref={ref} className="grid items-center gap-14 overflow-hidden bg-indigo-50 px-6 pb-24 pt-36 sm:px-12 lg:min-h-screen lg:grid-cols-2">
      <motion.div initial="hidden" animate="show" variants={{ show: { transition: { delayChildren: 0.1 } } }}>
        <Item>
          <h1 className="text-5xl font-semibold leading-[1.05] tracking-tight sm:text-7xl">Get paid without asking twice</h1>
        </Item>
        <motion.p
          variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, delay: 0.2, ease: ease.out } } }}
          className="mt-6 max-w-md text-lg text-slate-600"
        >
          Ledgerly sends your invoices, reminds your clients, and shows you what is still open.
        </motion.p>
        <motion.div
          variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, delay: 0.3, ease: ease.out } } }}
          className="mt-8"
        >
          <motion.a href="#pricing" whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }} className="inline-block rounded-lg bg-indigo-700 px-6 py-3.5 text-white">Start free</motion.a>
        </motion.div>
      </motion.div>

      {/* Outer: scroll. Inner: entrance. Two jobs, two elements. */}
      <motion.div style={{ y: mockY }}>
        <motion.div
          initial={{ opacity: 0, y: 70 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.35, ease: ease.out }}
          className="rounded-3xl bg-white p-6 shadow-xl shadow-indigo-900/10 sm:p-8"
        >
          <p className="text-sm text-slate-500">Received this month</p>
          <p className="mb-6 text-4xl font-semibold"><Counter to={18460} prefix="$" /></p>
          {invoices.map((invoice, i) => (
            <motion.div
              key={invoice.name}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.9 + i * 0.12, ease: ease.out }}
              className="flex justify-between border-t border-slate-200 py-4"
            >
              <span>{invoice.name}</span>
              <span className="tabular-nums">{invoice.amount} <span className="ml-3 text-sm text-slate-500">{invoice.state}</span></span>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>
    </section>
  );
}
// #endregion

// #region features
const features = [
  { title: "Reminders that sound like you", text: "Write one message. We send it at the right time, with the right name and amount.", wide: true },
  { title: "One-click payment", text: "Clients pay by card or bank from the email." },
  { title: "Tax time, done", text: "Export the full year as one clean file." },
  { title: "Know what comes next", text: "See which invoices are late, which are close, and how much money should arrive next week.", wide: true },
];

function Features() {
  return (
    <section id="features" className="px-6 py-28 sm:px-12">
      <h2 className="mb-12 max-w-xl text-4xl font-semibold tracking-tight">Less chasing. More working.</h2>
      <Group className="grid gap-5 lg:grid-cols-3">
        {features.map((feature) => (
          <Item key={feature.title} className={`rounded-2xl p-8 ${feature.wide ? "bg-indigo-900 text-white lg:col-span-2" : "bg-slate-100"}`}>
            <h3 className="text-xl font-semibold">{feature.title}</h3>
            <p className="mt-3 max-w-md opacity-80">{feature.text}</p>
          </Item>
        ))}
      </Group>
    </section>
  );
}
// #endregion

// #region pricing
const plans = [
  { name: "Solo", month: 12, year: 9, points: ["20 invoices", "Reminders"] },
  { name: "Studio", month: 32, year: 25, points: ["No invoice limit", "Five seats", "Tax export"] },
];

function Pricing() {
  const [billing, setBilling] = useState<"month" | "year">("month");

  return (
    <section id="pricing" className="bg-slate-100 px-6 py-28 sm:px-12">
      <div className="mx-auto max-w-3xl">
        <h2 className="text-4xl font-semibold tracking-tight">Pay for what you use</h2>
        <div className="my-8 inline-flex rounded-full bg-slate-200 p-1 text-sm">
          {(["month", "year"] as const).map((option) => (
            <button key={option} aria-pressed={billing === option} onClick={() => setBilling(option)} className="relative px-5 py-2">
              {billing === option && <motion.span layoutId="billing" transition={spring.snappy} style={{ borderRadius: 99 }} className="absolute inset-0 bg-white" />}
              <span className="relative">Pay by {option}</span>
            </button>
          ))}
        </div>
        <Group className="grid gap-5 sm:grid-cols-2">
          {plans.map((plan) => (
            <Item key={plan.name} className="rounded-2xl bg-white p-8">
              <h3 className="font-medium">{plan.name}</h3>
              <p className="my-3 flex h-14 overflow-hidden text-5xl font-semibold tabular-nums">
                $
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span key={plan[billing]} initial={{ y: 48, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -48, opacity: 0 }} transition={{ duration: 0.3, ease: ease.out }}>
                    {plan[billing]}
                  </motion.span>
                </AnimatePresence>
              </p>
              <p className="text-sm text-slate-500">each month</p>
              <ul className="my-6 space-y-2">{plan.points.map((point) => <li key={point}>✓ {point}</li>)}</ul>
              <button className="w-full rounded-lg bg-indigo-700 py-3 text-white">Choose {plan.name}</button>
            </Item>
          ))}
        </Group>
      </div>
    </section>
  );
}
// #endregion

// #region faq
const faqs = [
  { q: "Do my clients need an account?", a: "No. They open the email and pay." },
  { q: "Can I bring my old invoices?", a: "Yes. Upload a CSV file and we match the columns for you." },
  { q: "What happens if I stop?", a: "You can export everything. We keep your data for 90 days." },
];

function Faq() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section className="mx-auto max-w-3xl px-6 py-28">
      <h2 className="mb-8 text-4xl font-semibold tracking-tight">Good questions</h2>
      {faqs.map((faq, i) => (
        <div key={faq.q} className="border-b border-slate-300">
          <h3>
            <button aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)} className="flex w-full justify-between py-5 text-left text-lg">
              {faq.q}
              <motion.span aria-hidden animate={{ rotate: open === i ? 45 : 0 }} transition={{ duration: time.fast }}>+</motion.span>
            </button>
          </h3>
          <AnimatePresence initial={false}>
            {open === i && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: ease.out }} className="overflow-hidden">
                <p className="pb-6 text-slate-600">{faq.a}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </section>
  );
}
// #endregion

export default function SaasPage() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="bg-white text-slate-900">
        <Nav />
        <main>
          <Hero />
          <Features />
          <Pricing />
          <Faq />
        </main>
        <footer className="border-t border-slate-200 px-6 py-10 text-sm text-slate-500 sm:px-12">Ledgerly is a made-up product for this course.</footer>
      </div>
    </MotionConfig>
  );
}
