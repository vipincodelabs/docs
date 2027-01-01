"use client";

import { motion } from "motion/react";

export default function KeyframeTimeline() {
  return (
    <div className="w-72">
      <motion.div
        className="size-14 bg-emerald-600"
        animate={{
          x: [0, 220, 220, 0, 0],
          rotate: [0, 0, 180, 180, 360],
          borderRadius: ["12%", "12%", "50%", "50%", "12%"],
        }}
        transition={{
          duration: 4,
          times: [0, 0.25, 0.5, 0.75, 1], // when each keyframe happens
          ease: "easeInOut",
          repeat: Infinity,
          repeatDelay: 0.5,
        }}
      />
    </div>
  );
}
