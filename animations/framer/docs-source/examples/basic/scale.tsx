"use client";

import { motion } from "motion/react";
import { useState } from "react";

export default function LikeButton() {
  const [liked, setLiked] = useState(false);

  return (
    <button
      aria-pressed={liked}
      onClick={() => setLiked(!liked)}
      className="flex items-center gap-3 rounded-full border border-slate-300 px-6 py-3"
    >
      <motion.span
        key={String(liked)} // a new key replays the pop
        initial={{ scale: 0.5 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 500, damping: 14 }}
        className={`text-2xl leading-none ${liked ? "text-rose-600" : "text-slate-400"}`}
      >
        ♥
      </motion.span>
      {liked ? "Liked" : "Like"}
    </button>
  );
}
