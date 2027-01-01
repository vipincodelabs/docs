"use client";

import { list, rise } from "@/lib/motion";
import { motion, type HTMLMotionProps } from "motion/react";

export function RevealList(props: HTMLMotionProps<"ul">) {
  return (
    <motion.ul
      variants={list}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
      {...props}
    />
  );
}

export function RevealItem(props: HTMLMotionProps<"li">) {
  return <motion.li variants={rise} {...props} />;
}
