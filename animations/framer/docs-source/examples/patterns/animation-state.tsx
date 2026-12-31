"use client";

import { MotionConfig, motion, type Variants } from "motion/react";
import { useReducer } from "react";

type State = "idle" | "loading" | "success" | "error";
type Action = "SUBMIT" | "OK" | "FAIL" | "RESET";

// Only the moves written here are possible.
const machine: Record<State, Partial<Record<Action, State>>> = {
  idle: { SUBMIT: "loading" },
  loading: { OK: "success", FAIL: "error" },
  success: { RESET: "idle" },
  error: { SUBMIT: "loading", RESET: "idle" },
};

const reducer = (state: State, action: Action): State => machine[state][action] ?? state;

const card: Variants = {
  idle: { x: 0, borderColor: "#cbd5e1" },
  loading: { x: 0, borderColor: "#94a3b8" },
  success: { x: 0, borderColor: "#059669" },
  error: { x: [0, -8, 8, -5, 5, 0], borderColor: "#e11d48" },
};

const bar: Variants = {
  idle: { scaleX: 0 },
  loading: { scaleX: 0.7, transition: { duration: 1.5 } },
  success: { scaleX: 1 },
  error: { scaleX: 0 },
};

export default function StateMachineCard() {
  const [state, send] = useReducer(reducer, "idle");

  return (
    <MotionConfig transition={{ duration: 0.4, ease: "easeOut" }}>
      <motion.div variants={card} initial={false} animate={state} className="w-80 rounded-2xl border-2 p-6">
        <p role="status">State: <strong>{state}</strong></p>
        <div className="my-4 h-2 overflow-hidden rounded-full bg-slate-200">
          <motion.div variants={bar} className="h-full origin-left bg-emerald-600" />
        </div>
        <div className="flex gap-2 text-sm">
          {(["SUBMIT", "OK", "FAIL", "RESET"] as const).map((action) => (
            <button key={action} disabled={!machine[state][action]} onClick={() => send(action)} className="rounded-lg border border-slate-300 px-3 py-1.5 disabled:opacity-30">
              {action}
            </button>
          ))}
        </div>
      </motion.div>
    </MotionConfig>
  );
}
