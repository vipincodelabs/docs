"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

// Next.js mounts a new template when the first part of the URL changes
// (/work → /about), so initial → animate runs again.
export default function Template({ children }: { children: ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      {children}
    </motion.div>
  );
}
