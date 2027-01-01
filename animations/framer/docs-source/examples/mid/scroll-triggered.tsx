"use client";

import { motion } from "motion/react";

const steps = ["Create an account", "Import your data", "Invite your team", "Share the first report"];

export default function StepsTimeline() {
  return (
    <main className="mx-auto max-w-md px-6 py-[50vh]">
      <ol className="space-y-24">
        {steps.map((step, i) => {
          const fromLeft = i % 2 === 0;
          return (
            <motion.li
              key={step}
              initial={{ opacity: 0, x: fromLeft ? -40 : 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ margin: "0px 0px -25% 0px" }} // no once: it plays every time
              transition={{ duration: 0.5, ease: "easeOut" }}
              className={`w-4/5 rounded-2xl bg-emerald-100 p-6 text-emerald-950 ${fromLeft ? "" : "ml-auto"}`}
            >
              <span className="text-sm">Step {i + 1}</span>
              <p className="text-lg font-medium">{step}</p>
            </motion.li>
          );
        })}
      </ol>
    </main>
  );
}
