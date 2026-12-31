---
title: GSAP with React and Next.js
lead: Use useGSAP, clean up correctly, and keep your pages fast with the App Router.
group: React and Next.js
---
## The problem

React and GSAP both want to change the page.

- **React** says: "The page looks like my state."
- **GSAP** says: "I write styles directly on the element."

This works very well with one rule: **React owns what is on the page. GSAP owns how it moves.** Do not let both control the same style of the same element.

## Install

```bash
npm install gsap @gsap/react
```

Make one file that registers everything. All components import from it:

::next lib/gsap.ts

Now nobody can forget `registerPlugin`, and all animations have the same default speed.

## Server and Client Components

In the App Router, a component is a **Server Component** by default. It runs on the server and sends HTML. GSAP needs a browser, so it must be in a **Client Component**. You write `"use client"` at the top.

| | Server Component | Client Component |
|---|---|---|
| Reads data | Yes | Not directly |
| Uses hooks, refs, and GSAP | No | Yes |
| Sends JavaScript to the browser | No | Yes |

Do **not** put `"use client"` on the whole page. Make a small animated wrapper and give it the server content as `children`:

::next components/animation/reveal.tsx

The page stays on the server:

::next app/page.tsx

::note A Client Component is **also** rendered on the server the first time, to make HTML. But `useGSAP` runs only in the browser. So do not use `window` directly in the body of the component. Use it inside `useGSAP` or in a click handler.

## useGSAP

`useGSAP` is like `useEffect`, but made for GSAP. It does three things for you:

1. It runs **before the browser paints**, so the user does not see a jump.
2. It remembers every tween, timeline, ScrollTrigger, and SplitText that you make in it.
3. When the component leaves, it reverts all of them.

```tsx
useGSAP(() => {
  gsap.from(".item", { y: 20, opacity: 0, stagger: 0.1 });
}, {
  scope: root,             // class names are searched only in here
  dependencies: [items],   // run again when items changes
  revertOnUpdate: true,    // first clean up the old animation, then run again
});
```

| Option | Without it |
|---|---|
| `scope` | `".item"` finds elements on the **whole** page, also in other components |
| `dependencies` | It runs only once, after the first render |
| `revertOnUpdate` | Old animations stay when it runs again. They are cleaned up only when the component leaves |

## Why is cleanup so important?

::demo react/cleanup 300
::code react/cleanup

React removed the pink box, but its tween still runs. After 20 page changes, 20 tweens work for nothing. A ScrollTrigger that stays is even worse: a pin or an empty space can stay on the next page.

## React Strict Mode

In development, React mounts each component **two times**: mount, unmount, mount. This helps you find missing cleanup. Without cleanup, a `from()` tween breaks:

1. First mount: `from({ opacity: 0 })` sets the opacity to 0.
2. Second mount: a new `from()` reads the current opacity, which is 0, as the **end**.
3. Result: it moves from 0 to 0. Your element stays invisible.

With `useGSAP`, the first tween is reverted before the second mount. The problem is gone. Do not turn Strict Mode off.

## gsap.context()

`useGSAP` uses `gsap.context()` inside. You need it yourself only outside React, or to understand old code:

```tsx
useLayoutEffect(() => {
  const ctx = gsap.context(() => {
    gsap.to(".box", { x: 100 });
  }, root);          // root is the scope
  return () => ctx.revert(); // cleanup
}, []);
```

`revert()` also puts the old inline styles back. `kill()` only stops the movement. For cleanup you want `revert()`.

## Click handlers and contextSafe

The context remembers only what is made **while** `useGSAP` runs. A click comes later. Wrap the handler with `contextSafe`:

```tsx
const { contextSafe } = useGSAP({ scope: root });

const jump = contextSafe(() => {
  gsap.to(".box", { y: -20, yoyo: true, repeat: 1 }); // cleaned up, and uses the scope
});

return <button onClick={jump}>Jump</button>;
```

If you add listeners by yourself, use the second value of the function, and remove the listeners in the cleanup:

```tsx
useGSAP((context, contextSafe) => {
  const move = contextSafe!(() => { /* gsap code */ });
  window.addEventListener("resize", move);
  return () => window.removeEventListener("resize", move);
}, { scope: root });
```

## Refs or class names?

| Use | When |
|---|---|
| A ref | One element, or an element that you also need in other code |
| A class name with `scope` | Many elements, or children inside a component |

A list of 20 cards with 20 refs is a lot of code. One class name and a `scope` is simple and safe.

## Animate with state

::demo react/state 260
::code react/state

State changes, React renders, and then `useGSAP` runs because `plan` is in the dependencies. The first tween uses `to()`, so it continues from the current place.

## Lists that change

::demo react/dynamic-list 380
::code react/dynamic-list

**Entering:** a mark (`data-seen`) tells us which rows are new. Without it, every row would play again.

**Leaving:** React removes an element at once, so there is no time for an animation. We do it the other way around: animate first, then change the state in `onComplete`.

## Hide the flash at the start

Next.js sends finished HTML. The user can see the headline **before** the JavaScript arrives. Then GSAP starts, and the headline jumps to its start position. This is called a flash.

Fix it in two steps. First, hide it with CSS:

::next app/globals.css

Then show it in the same moment when the animation is ready:

::next components/animation/split-heading.tsx

The media query is important. Without JavaScript, or with reduced motion, nothing is hidden.

::note Use this only for elements that animate at the start. Text at the top of the page should appear quickly, because Google measures it (Largest Contentful Paint). Keep that entrance short.

## Page transitions

The App Router has no built-in exit animation. A simple and stable way is a **curtain**:

1. The user clicks. A colored layer covers the page.
2. When the page is covered, we call `router.push()`.
3. The path changes. The new page is there, and the layer leaves.

::next components/animation/transition-provider.tsx

`onNavigate` runs only for normal clicks inside the app. The provider is in the layout, so it is not removed when the page changes:

::next app/layout.tsx

Next.js still loads the link early (prefetch), so the wait is short. Keep the curtain under one second. The browser's own **View Transitions API** is another way to do this. It is worth a look for simple fades.

## Pin and React

When GSAP pins an element, it puts a new `<div>` around it. React does not know about this `<div>`. With `useGSAP` this is safe, because GSAP removes it before React removes the component. Two rules:

- Do not show and hide a pinned element with `{open && <Pinned />}` next to elements that React moves around. Put a normal `<div>` around it.
- Do not pin an element whose parent has a transform. The pinned element is then fixed to the parent, not to the screen.

## Common mistakes

- **`"use client"` is missing.** You see an error about hooks in a Server Component.
- **`useEffect` with no cleanup.** Things play twice, or disappear in development.
- **No scope.** An animation in one card moves all cards on the page.
- **Tailwind `-translate-x-1/2` and GSAP `x` together.** GSAP reads the CSS value once and changes it to pixels. After a resize it is wrong. Use `gsap.set(el, { xPercent: -50 })` instead.
- **State in `onUpdate`.** Use a ref.

## Practice

::qa Your element stays invisible in development but works after the build. Why? => Strict Mode mounts twice, and a `from()` tween is not cleaned up. Use `useGSAP`.
::qa A page reads data from a database and has one animated list. Where do you put "use client"? => Only in the small wrapper, like `Reveal`. The page stays a Server Component.
::qa A tween in onClick uses ".box" and moves boxes in other components. Fix it. => Wrap the handler in `contextSafe` from `useGSAP({ scope: root })`.
