import { TransitionProvider } from "@/components/animation/transition-provider";
import { SiteNav } from "@/components/site-nav";
import type { ReactNode } from "react";
import "./globals.css";

// This is still a Server Component.
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <TransitionProvider>
          <SiteNav />
          {children}
        </TransitionProvider>
      </body>
    </html>
  );
}
