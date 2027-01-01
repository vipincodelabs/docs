"use client";

import { ease } from "@/lib/motion";
import { useAnimate, useReducedMotion } from "motion/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useRef, type ComponentProps, type MouseEvent, type ReactNode } from "react";

const CurtainContext = createContext<(href: string) => void>(() => {});

export function RouteCurtain({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const covered = useRef(false);

  // Step 1: cover the old page. Step 2: change the route.
  async function go(href: string) {
    if (covered.current) return;
    if (reduce) return router.push(href);
    covered.current = true;
    await animate(scope.current, { y: ["100%", "0%"] }, { duration: 0.45, ease: ease.inOut });
    router.push(href);
  }

  // Step 3: the pathname changed, so the new page is ready. Lift the curtain.
  useEffect(() => {
    if (!covered.current) return;
    covered.current = false;
    animate(scope.current, { y: ["0%", "-100%"] }, { duration: 0.55, ease: ease.inOut });
  }, [pathname, animate, scope]);

  return (
    <CurtainContext value={go}>
      {children}
      <div
        ref={scope}
        aria-hidden
        style={{ transform: "translateY(100%)" }}
        className="pointer-events-none fixed inset-0 z-50 bg-emerald-800"
      />
    </CurtainContext>
  );
}

export function CurtainLink({ href, onClick, ...props }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  const go = useContext(CurtainContext);
  const pathname = usePathname();

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    // Let the browser handle Ctrl+click, middle click, and "open in new tab"
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (href !== pathname) go(href);
  }

  return <Link href={href} onClick={handleClick} {...props} />;
}
