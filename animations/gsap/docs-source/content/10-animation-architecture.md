---
title: Animation in large projects
lead: Reusable hooks, small components, and a clear place for every animation.
group: React and Next.js
---
## One place for each thing

```text
src/
  lib/
    gsap.ts                 register plugins, defaults, media queries
  components/
    animation/
      reveal.tsx            enters with scroll
      split-heading.tsx     headline by lines
      counter.tsx           counting number
      transition-provider.tsx
  features/
    home/
      hero.tsx              its own special timeline
      story.tsx             its own pin and scroll timeline
```

Three levels help you decide where code goes:

| Level | Example | Where |
|---|---|---|
| **Rules** | Times, eases, media queries | `lib/gsap.ts` |
| **Shared parts** | Reveal, headline, counter | `components/animation` |
| **Special moments** | The hero timeline | In the section itself |

If you use something twice, copy it. If you need it a third time, make it shared.

## Start with tokens

A **token** is a name for a value that you use everywhere.

::region projects/motion-kit tokens

Now nobody writes `0.55` here and `0.62` there. If the brand wants slower movement, you change one line.

## A reusable component

::region projects/motion-kit reveal

It animates its **direct children**. So the user of this component writes no class names and no refs:

```tsx
<Reveal className="grid grid-cols-3 gap-6">
  <Card />
  <Card />
  <Card />
</Reveal>
```

::region projects/motion-kit heading

Notice `once: true` with `autoSplit`. After the headline was seen, a resize does not hide it again, because GSAP keeps the progress of the returned animation.

::region projects/motion-kit counter

The real number is in the HTML for screen readers. The moving number is `aria-hidden`.

## A reusable hook

A component adds a `<div>`. If you do not want that, for example in a `<ul>`, use a hook:

::demo react/use-reveal 440 full
::code react/use-reveal

| Use a component when | Use a hook when |
|---|---|
| You want to use it in a Server Component | You are already in a Client Component |
| An extra `<div>` is fine | The HTML must stay the same |

## The plan for one page

Each section is one component with one `useGSAP`. The page only puts them in order:

```tsx
export default function HomePage() {
  return (
    <main>
      <Hero />      {/* entrance timeline */}
      <Story />     {/* pin and scrub */}
      <Features />  {/* Reveal */}
      <Join />      {/* Reveal */}
    </main>
  );
}
```

React runs the hooks of `Hero`, `Story`, and `Features` in this order. So the ScrollTriggers are also created from top to bottom, as ScrollTrigger needs it.

## When sections must talk to each other

Most sections do not need this. If they do, for example when a preloader must finish before the hero starts, give the state to both:

```tsx
export function Home() {
  const [ready, setReady] = useState(false);

  return (
    <>
      <Preloader onDone={() => setReady(true)} />
      <Hero play={ready} />
    </>
  );
}

function Hero({ play }: { play: boolean }) {
  const root = useRef<HTMLElement>(null);
  const tl = useRef<gsap.core.Timeline>(null);

  useGSAP(() => {
    tl.current = gsap.timeline({ paused: true }).from(".title", { yPercent: 100 });
  }, { scope: root });

  useGSAP(() => {
    if (play) tl.current?.play();
  }, { dependencies: [play] });

  return <section ref={root}><h1 className="title">Hello</h1></section>;
}
```

## Smooth scrolling libraries

Many agency sites use smooth scrolling. GSAP has its own plugin, `ScrollSmoother`, which is now free. [Lenis](https://github.com/darkroomengineering/lenis) is a popular small library. Both can work with ScrollTrigger.

Ask first if you need it. It changes how the page feels under the hand, and some people do not like that. `scrub: 1` already makes the **animations** smooth, while the scroll stays normal. Always turn it off for reduced motion.

## Rules for a team

1. No free numbers for time and ease. Use the tokens.
2. Every scroll movement is inside `gsap.matchMedia()`.
3. Every `useGSAP` with class names has a `scope`.
4. No `markers: true` in the main branch.
5. The page must look finished without JavaScript animation.

## Practice

::qa You copy the same fade-up code for the fifth time. What do you do? => Make a `Reveal` component or a `useReveal` hook and use it everywhere.
::qa The hero timeline is special and used one time. Where does it go? => In the hero component. Shared code should be used by more than one place.
::qa Why does Reveal work in a Server Component page? => The page only passes `children` to it. The Client Component `Reveal` runs the GSAP code.
