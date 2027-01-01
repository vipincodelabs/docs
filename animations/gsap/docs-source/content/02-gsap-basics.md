---
title: GSAP basics
lead: Install GSAP and learn its main methods, targets, values, easing, stagger, and callbacks.
group: Learn the basics
---
## What is GSAP, and how does it work?

GSAP means **GreenSock Animation Platform**. It is a JavaScript library that changes values over time. It works with any framework, and with any number: CSS, SVG, canvas, or a plain object.

```ts
gsap.to(".box", { x: 200, duration: 1 });
```

GSAP does this:

1. It finds all elements that match `.box`.
2. When the tween starts, it reads the current `x`. For example `0`.
3. On each frame it asks: how much time has passed? What does the ease say?
4. It writes the new value into the `style` of the element.

React does not render again. That is good, because rendering 60 times each second is slow.

## Is it free?

Yes. Since version 3.13, GSAP **and all its plugins** are free, also for commercial work. Older articles say that SplitText, DrawSVG, and some others need a paid "Club" account. That is not true anymore.

There is one limit in the [license](https://gsap.com/standard-license): you may not use GSAP to build a visual, no-code animation tool that competes with Webflow, the company that owns GSAP. Normal websites and apps are fine.

## Install GSAP

```bash
npm install gsap @gsap/react
```

`gsap` is the library with all plugins. `@gsap/react` gives you the `useGSAP()` hook.

This is the pattern for every React example in this course:

```tsx
"use client"; // Next.js: this code runs in the browser

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef } from "react";

gsap.registerPlugin(useGSAP);

export function Box() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.to(".box", { x: 200 });
  }, { scope: root }); // ".box" is searched only inside root

  return <div ref={root}><div className="box">Hi</div></div>;
}
```

Two rules for now. [Chapter 9](09-gsap-with-nextjs.html) explains why.

- Put your GSAP code in `useGSAP`, not in `useEffect`.
- Always give a `scope` when you use class names.

## to, from, fromTo, and set

::demo core/methods 400
::code core/methods

| Method | You give | Use it when |
|---|---|---|
| `gsap.to()` | The end | The element is on the page and must change |
| `gsap.from()` | The start | An element enters. Your CSS is already the end |
| `gsap.fromTo()` | The start and the end | It must always look the same, also when clicked again |
| `gsap.set()` | A value, no time | You prepare something before it moves |

::note **Why is `from()` dangerous on click?** It uses the **current** value as the end. If you click in the middle of the movement, the current value is half way. So the element ends in the wrong place. For things that can start again, use `fromTo()`.

`from()` also shows its start values at once. This is called `immediateRender`. It is normally what you want.

## Targets

A target is what you animate. All of these work:

```ts
gsap.to(".card", { y: 20 });              // class name: all matching elements
gsap.to(boxRef.current, { y: 20 });       // one element from a React ref
gsap.to([titleRef.current, ".card"], { y: 20 }); // a mix

const score = { value: 0 };
gsap.to(score, { value: 100, onUpdate: () => console.log(score.value) }); // a plain object
```

GSAP warns in the console when it finds no target. Read that message first when nothing moves.

## Tween properties

The second part of a tween holds two kinds of things.

**What changes:** `x`, `opacity`, `backgroundColor`, `borderRadius`, `"--my-variable"`, and so on. Write CSS names in camelCase.

**How it changes:**

| Property | Meaning | Default |
|---|---|---|
| `duration` | Seconds | `0.5` |
| `delay` | Wait first | `0` |
| `ease` | Speed curve | `"power1.out"` |
| `stagger` | Time between elements | `0` |
| `repeat` | Extra plays. `-1` is forever | `0` |
| `yoyo` | Go back on each second play | `false` |
| `paused` | Do not start by itself | `false` |
| `overwrite` | What to do with older tweens on the same element | `false` |

Values can be smart too:

::demo core/values 280
::code core/values

| Value | Meaning |
|---|---|
| `x: "+=50"` | 50 more than now |
| `x: () => window.innerWidth / 2` | Calculate it when the tween starts |
| `x: (i) => i * 20` | A different value for each element |
| `x: "random(-50, 50)"` | A random number for each element |
| `x: "50vw"` | Units work too |

## Overwrite

What if two tweens change `x` of the same box at the same time? They fight, and the box shakes.

- `overwrite: "auto"` stops only the parts that fight.
- `overwrite: true` stops all older tweens of this element.

Use one of them for hover, click, and pointer animations.

## Easing

The [race in chapter 1](01-animation-fundamentals.html#duration-delay-easing-and-stagger) shows the main eases. Each family has three types: `.in`, `.out`, and `.inOut`.

```ts
ease: "power3.out"            // strong soft stop
ease: "back.out(1.7)"         // goes a little too far, then comes back
ease: "elastic.out(1, 0.4)"   // like a rubber band
ease: "steps(5)"              // jumps in 5 steps
ease: "none"                  // the same speed all the time
```

Set your favorite one time for the whole app:

```ts
gsap.defaults({ duration: 0.6, ease: "power3.out" });
```

## Stagger

::demo core/stagger 330
::code core/stagger

| You write | Meaning |
|---|---|
| `stagger: 0.1` | 0.1 seconds between each element |
| `stagger: { each: 0.1, from: "center" }` | The same, but start in the middle |
| `stagger: { amount: 0.8 }` | 0.8 seconds **in total**, for any number of elements |
| `stagger: { grid: "auto", from: "center" }` | A wave in two directions |

Use `amount` when you do not know how many elements there are. With `each: 0.1`, 50 cards need 5 seconds. That is too long.

## Callbacks

A callback is a function that GSAP calls at a special moment.

::demo core/callbacks 250
::code core/callbacks

| Callback | When it runs |
|---|---|
| `onStart` | When it starts to move |
| `onUpdate` | On every frame |
| `onRepeat` | Each time it plays again |
| `onComplete` | At the end |
| `onReverseComplete` | When it is back at the start after `reverse()` |

::note Do not call `setState` in `onUpdate`. React would render 60 times each second. Write to the element with a ref.

## registerPlugin

Plugins add new skills. You must tell GSAP about each one, once:

```ts
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
```

Do it at the top of the file, outside the component. Without it, a build tool can think that the plugin is not used and remove it. Doing it twice is safe.

## Common mistakes

- **Nothing moves.** The class name is wrong, or the element is not on the page yet. Look at the console.
- **CSS `transition` on the same element.** CSS and GSAP both try to move it, so it feels slow. Remove `transition` from elements that GSAP moves. In Tailwind this means classes like `transition` and `transition-all`.
- **Animating `display`.** It cannot move smoothly. Use `autoAlpha`.
- **`rotate: 90`.** Write `rotation: 90`.

## Practice

::qa Write a tween: all `.card` elements rise 40px and fade in, 0.1 seconds apart. => `gsap.from(".card", { y: 40, opacity: 0, duration: 0.6, ease: "power3.out", stagger: 0.1 })`
::qa A button starts the same animation on each click. to, from, or fromTo? => `fromTo()`. The start and the end are always the same.
::qa 200 dots must appear in one second in total. How? => `stagger: { amount: 1 }`.
::qa What is the difference between opacity: 0 and autoAlpha: 0? => Both make it invisible. `autoAlpha` also sets `visibility: hidden`, so nobody can click or tab to it.
