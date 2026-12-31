"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

type Status = "idle" | "saving" | "saved";

const label: Record<Status, string> = {
  idle: "Save changes",
  saving: "Saving…",
  saved: "Saved ✓",
};

export default function SaveButton() {
  const [status, setStatus] = useState<Status>("idle");

  async function save() {
    setStatus("saving");
    await new Promise((done) => setTimeout(done, 1200)); // pretend to call an API
    setStatus("saved");
    await new Promise((done) => setTimeout(done, 1200));
    setStatus("idle");
  }

  return (
    <motion.button
      onClick={save}
      disabled={status !== "idle"}
      initial={false}
      animate={{ backgroundColor: status === "saved" ? "#059669" : "#0f172a" }}
      className="h-12 w-44 overflow-hidden rounded-xl text-white"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={status}
          className="block"
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -16, opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          {label[status]}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}
