"use client";

import { motion } from "motion/react";
import { useState } from "react";

const links = ["Home", "Work", "About", "Contact"];

export default function NavMenu() {
  const [current, setCurrent] = useState("Home");
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <nav aria-label="Main" onMouseLeave={() => setHovered(null)} className="flex gap-1">
      {links.map((link) => (
        <a
          key={link}
          href="#"
          aria-current={current === link ? "page" : undefined}
          onClick={(event) => {
            event.preventDefault();
            setCurrent(link);
          }}
          onMouseEnter={() => setHovered(link)}
          className="relative px-4 py-2 text-sm"
        >
          {hovered === link && (
            <motion.span
              layoutId="nav-hover"
              transition={{ type: "spring", stiffness: 450, damping: 36 }}
              style={{ borderRadius: 8 }}
              className="absolute inset-0 bg-slate-200"
            />
          )}
          {current === link && (
            <motion.span layoutId="nav-current" className="absolute inset-x-4 bottom-0 h-0.5 bg-emerald-700" />
          )}
          <span className="relative">{link}</span>
        </a>
      ))}
    </nav>
  );
}
