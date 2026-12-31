import { MotionProvider } from "@/components/motion/motion-provider";
import { RouteCurtain } from "@/components/motion/route-curtain";
import { SiteNav } from "@/components/site-nav";
import type { ReactNode } from "react";
import "./globals.css";

// This is still a Server Component.
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <MotionProvider>
          <RouteCurtain>
            <SiteNav />
            {children}
          </RouteCurtain>
        </MotionProvider>
      </body>
    </html>
  );
}
