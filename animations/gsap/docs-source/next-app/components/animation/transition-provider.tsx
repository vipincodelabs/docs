"use client";

import { gsap, motionOk, useGSAP } from "@/lib/gsap";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useRef, type ReactNode } from "react";

const TransitionContext = createContext<(href: string) => void>(() => {});

export function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const curtain = useRef<HTMLDivElement>(null);
  const covered = useRef(false);
  const { contextSafe } = useGSAP();

  // 1. Cover the old page, then ask Next.js for the new one
  const go = contextSafe((href: string) => {
    if (covered.current || href === pathname) return;
    if (!window.matchMedia(motionOk).matches) {
      router.push(href);
      return;
    }
    covered.current = true;
    gsap.fromTo(curtain.current,
      { yPercent: 100, autoAlpha: 1 },
      { yPercent: 0, duration: 0.5, ease: "power3.inOut", onComplete: () => router.push(href) });
  });

  // 2. The path changed, so the new page is here. Open the curtain.
  useGSAP(() => {
    if (!covered.current) return;
    gsap.to(curtain.current, {
      yPercent: -100,
      duration: 0.6,
      ease: "power3.inOut",
      onComplete: () => { covered.current = false; },
    });
  }, { dependencies: [pathname] });

  return (
    <TransitionContext value={go}>
      {children}
      <div ref={curtain} aria-hidden className="invisible fixed inset-0 z-50 bg-emerald-800" />
    </TransitionContext>
  );
}

export function TransitionLink({ href, children }: { href: string; children: ReactNode }) {
  const go = useContext(TransitionContext);
  // onNavigate runs only for normal clicks. "Open in a new tab" still works.
  return <Link href={href} onNavigate={(event) => { event.preventDefault(); go(href); }}>{children}</Link>;
}
