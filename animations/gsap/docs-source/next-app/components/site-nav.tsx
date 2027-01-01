import { TransitionLink } from "@/components/animation/transition-provider";

export function SiteNav() {
  return (
    <nav className="mx-auto flex max-w-4xl gap-6 px-6 py-6">
      <TransitionLink href="/">Home</TransitionLink>
      <TransitionLink href="/about">About</TransitionLink>
    </nav>
  );
}
