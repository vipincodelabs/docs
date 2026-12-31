---
title: Motion with Next.js
lead: Use Motion the right way in the App Router, with server pages, small client parts, and safe page transitions.
group: Build for real
---
The files in this chapter come from one small Next.js app. It is in `docs-source/next-app`, and it builds with Next.js 16.

## Install Motion

```bash
npx create-next-app@latest my-site --typescript --tailwind --app
cd my-site
npm install motion
```

If an old project has `framer-motion`, remove it, install `motion`, and change the imports from `"framer-motion"` to `"motion/react"`.

## Server Components and Client Components

In the App Router, every component is a **Server Component** at first. It runs on the server and sends HTML. It cannot use state, effects, or events.

Motion needs the browser. So animated parts must be **Client Components**.

| Server Component | Client Component |
|---|---|
| Reads data and secrets | Uses `useState`, `useScroll`, `onClick` |
| Sends no component JavaScript | Sends its JavaScript to the browser |
| The default | Has `"use client"` on the first line |

A Client Component is **also** rendered on the server for the first HTML. "Client" does not mean "only in the browser".

## Two ways to use motion components

**Way 1: your own client file.** Use this for everything with hooks or events.

::next components/motion/reveal.tsx

**Way 2: `motion/react-client`.** Use this for a simple animation inside a Server Component.

::next app/page.tsx

From a Server Component, you can only pass **plain data** as props. Objects, numbers, and text are fine. Functions are not. So `onClick`, function variants, and `stagger()` need way 1. (`stagger()` gives back a function.)

## Reusable variants

Keep times, curves, and variants in one file.

::next lib/motion.ts

Now one change here changes the whole site.

## Reusable components with server children

A Client Component can receive Server Components as `children`. This is the most important trick in this chapter. The wrapper moves, and the content stays on the server.

::next app/work/page.tsx

This page loads data on the server. Only `RevealList`, `RevealItem`, and the link send JavaScript.

## One provider for the whole app

::next components/motion/motion-provider.tsx
::next app/layout.tsx

The layout has no `"use client"`. It only uses client components, and that is allowed.

## Organize a large project

```text
app/
  layout.tsx            server: providers and menu
  template.tsx          client: page entrance
  work/page.tsx         server: loads data
components/
  motion/               small general parts: reveal, provider, curtain
  sections/             hero, pricing, footer: they use the parts above
lib/
  motion.ts             times, curves, variants
```

Three simple rules:

1. Numbers like `0.45` live in `lib/motion.ts` only.
2. `components/motion` knows nothing about your content.
3. Pages stay on the server. Push `"use client"` down to the smallest part.

## Page transitions: the simple way

Next.js has a special file, `template.tsx`. It looks like a layout, but Next.js mounts a new one when its part of the URL changes.

::next app/template.tsx

This gives every main page a soft entrance. A template only watches **its own level**. The root template runs for `/work` to `/about`, but not for `/work` to `/work/harbor`. For that, add `app/work/template.tsx` too.

There is no exit animation here. Next.js replaces the old page itself, so `AnimatePresence` around `children` in a layout is not reliable. Some tutorials fix this with private Next.js code. That can break when you update.

## Route-based animation with an exit

A safe way to get an exit is a **curtain**. We do not animate the old page. We cover it, change the route, and uncover the new page.

::next components/motion/route-curtain.tsx

Follow one click:

1. `CurtainLink` stops the normal click and calls `go("/work")`.
2. The curtain moves up from `100%` to `0%`. The page is covered.
3. `router.push` changes the route.
4. `usePathname` gives the new path. The effect runs, and the curtain leaves at the top.

Some details matter here. Ctrl+click still opens a new tab. People who prefer reduced motion get a normal page change. The back button also works normally, with no curtain. And `CurtainLink` uses the real `Link`, so Next.js still loads pages early.

::note **What about View Transitions?** Browsers have a new way to animate between pages, and Motion has `AnimateView` for it in `motion/react-animate-view`. It uses React's `ViewTransition`. Next.js support for this is still changing, so read the current Next.js docs before you use it in a real project.

## Animate layouts

A layout stays mounted when you go to another page inside it. This is perfect for a menu line that slides between links.

::next components/site-nav.tsx

`layoutId` works here because the menu does not disappear between pages. If you put this menu inside each page, the line would jump.

## Mounting and unmounting

- **Mount** is when React adds a component. `initial` to `animate` runs.
- **Unmount** is when React removes it. `exit` runs, but only inside `AnimatePresence`.
- In development, React's Strict Mode mounts effects two times. Always clean up:

```tsx
useEffect(() => {
  const controls = animate(count, 100);
  return () => controls.stop(); // stop when the component leaves
}, [count]);
```

- Changing `key` is a mount and an unmount together. It is an easy way to play an animation again.

## Send less JavaScript

1. Keep pages as Server Components.
2. Use CSS for simple hover colors.
3. Use `LazyMotion` with the small `m` component. The start size is then about 5kb, and the features load later.

::next components/motion/features.ts
::next components/motion/lazy-provider.tsx

Inside `LazyProvider`, write `m.div` in place of `motion.div`:

::next components/heavy-scene.tsx

`domAnimation` has animations, variants, exit, and gestures. Use `domMax` if you also need drag and layout animations. This only helps if you do **not** import the normal `motion` component in the same page.

## Lazy load an animated component

For a heavy part low on the page, load the whole file later.

::next components/scene-loader.tsx

`ssr: false` is allowed only inside a Client Component. Without it, the part is still in the first HTML, and that is better for most content.

## Hydration problems

**Hydration** is when React in the browser takes over the HTML from the server. Both must be the same. If not, you see a hydration error.

| Cause | Fix |
|---|---|
| `Math.random()` or `Date.now()` in `initial` | Use fixed numbers, or make them in `useEffect` |
| `window.innerWidth` while rendering | Use CSS breakpoints, or a safe hook. See [responsive animations](09-advanced-patterns.html#responsive-animations) |
| `typeof window !== "undefined" ? a : b` in JSX | Render the same thing first, then change it in `useEffect` |
| `<div>` inside `<p>` | Use `motion.span` in text |

Also remember that `initial={{ opacity: 0 }}` is in the server HTML. If JavaScript is slow or fails, the text stays hidden. So for the most important text, animate only `y`, or keep it visible from the start.

## Performance checklist for Next.js

- `next build` runs with no errors, and you test with `next start`, not only `next dev`.
- `"use client"` is in small files, not in `page.tsx` or `layout.tsx`.
- The main image uses `next/image` and is not hidden for a long time.
- Things that load late have a reserved space.

## Practice

::qa A page loads data and has a fade-in list. Which file needs "use client"? => Only the list wrapper. The page stays on the server and passes its content as children.
::qa Why can you not pass stagger() from a Server Component? => It returns a function. Functions cannot be sent from the server to the client. Put the variants in a client file.
::qa Add app/work/template.tsx. When does it run? => When you move between pages inside `/work`, such as from `/work` to `/work/harbor`.
