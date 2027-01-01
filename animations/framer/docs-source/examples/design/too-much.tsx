"use client";

import { motion } from "motion/react";
import { useState } from "react";

const ease = [0.22, 1, 0.36, 1] as const;

function Noisy() {
  return (
    <>
      <motion.h3 initial={{ x: -200, rotate: -20 }} animate={{ x: 0, rotate: 0 }} transition={{ type: "spring", bounce: 0.7 }} className="text-2xl font-semibold">Simple payroll</motion.h3>
      <motion.p initial={{ x: 200, scale: 0.3 }} animate={{ x: 0, scale: 1 }} transition={{ type: "spring", bounce: 0.6, delay: 0.5 }} className="my-3 text-slate-600">Pay your team in three clicks.</motion.p>
      <motion.button animate={{ scale: [1, 1.15, 1], rotate: [0, 4, -4, 0] }} transition={{ repeat: Infinity, duration: 0.9 }} className="rounded-lg bg-emerald-700 px-5 py-2.5 text-white">Start now</motion.button>
    </>
  );
}

function Calm() {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }}>
      <h3 className="text-2xl font-semibold">Simple payroll</h3>
      <p className="my-3 text-slate-600">Pay your team in three clicks.</p>
      <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="rounded-lg bg-emerald-700 px-5 py-2.5 text-white">Start now</motion.button>
    </motion.div>
  );
}

export default function NoisyVsCalm() {
  const [run, setRun] = useState(0);

  return (
    <div className="w-full max-w-xl">
      <div className="grid gap-4 overflow-hidden sm:grid-cols-2">
        <section className="h-52 overflow-hidden rounded-2xl border border-slate-300 p-6"><p className="mb-3 text-sm text-rose-700">Too much</p><Noisy key={`noisy-${run}`} /></section>
        <section className="h-52 rounded-2xl border border-slate-300 p-6"><p className="mb-3 text-sm text-emerald-700">Enough</p><Calm key={`calm-${run}`} /></section>
      </div>
      <button onClick={() => setRun(run + 1)} className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white">Play both again</button>
    </div>
  );
}
