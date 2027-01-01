"use client";

import { LazyMotion } from "motion/react";
import type { ReactNode } from "react";

const loadFeatures = () => import("./features").then((file) => file.default);

export function LazyProvider({ children }: { children: ReactNode }) {
  return (
    // strict: shows an error if someone uses the big motion component inside
    <LazyMotion features={loadFeatures} strict>
      {children}
    </LazyMotion>
  );
}
