"use client";

import { motion } from "motion/react";
import { usePathname } from "next/navigation";
import { CurtainLink } from "./motion/route-curtain";

const links = [
  { href: "/", label: "Home" },
  { href: "/work", label: "Work" },
  { href: "/about", label: "About" },
];

export function SiteNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Main" className="flex gap-2 p-6">
      {links.map(({ href, label }) => {
        const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <CurtainLink key={href} href={href} aria-current={active ? "page" : undefined} className="relative px-3 py-2">
            {label}
            {active && <motion.span layoutId="nav-line" className="absolute inset-x-3 bottom-0 h-0.5 bg-emerald-700" />}
          </CurtainLink>
        );
      })}
    </nav>
  );
}
