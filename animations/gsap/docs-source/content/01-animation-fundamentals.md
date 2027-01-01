---
title: Animation fundamentals
lead: Learn the words first: tween, timeline, easing, and stagger. Then all of GSAP becomes easier.
group: Learn the basics
---
## What is a tween?

A **tween** is one change over time. The name comes from "in between". You give the end, and GSAP fills in all the places between.

A tween needs three things:

1. **Who** moves? This is the target.
2. **What** changes? For example `x` or `opacity`.
3. **How long** does it take?

::demo basics/tween 260
::code basics/tween

The box is the target. `x` and `rotation` change. It takes 2 seconds.

## What is a timeline?

A **timeline** is a box that holds many tweens. It knows when each one starts. Think of a film editor: each clip has a place on one long line.

## Tween or timeline?

::demo basics/tween-vs-timeline 380
::code basics/tween-vs-timeline

| Question | Tween | Timeline |
|---|---|---|
| How many movements? | One | Two or more |
| Can it move many elements? | Yes, in the same way | Yes, each in its own way |
| Can you pause and reverse it? | Yes | Yes, all parts together |
| Example | A button gets smaller | A menu opens, then its links appear |

You could also use many tweens with a `delay` on each one. But if you make the first one longer, you must fix every other delay. In a timeline, the rest moves by itself.

## Duration, delay, easing, and stagger

::demo basics/timing 430
::code basics/timing

- **Duration** is how long one movement takes. GSAP uses **seconds**. The default is `0.5`.
- **Delay** is how long it waits before it starts.
- **Stagger** is the time between the start of one element and the start of the next.
- **Easing** is how the speed changes on the way.

::svg easing

::demo basics/easing-race 440
::code basics/easing-race

All dots take 1.5 seconds. Only the speed on the way is different.

| Situation | Good ease |
|---|---|
| Something enters | `power2.out` or `power3.out` |
| Something leaves | `power2.in`, and make it shorter |
| Something moves from A to B on the screen | `power2.inOut` |
| Movement tied to scroll, or a spinner | `none` |
| A small, happy element | `back.out(1.7)` |

The number is the strength. `power1` is soft, `power4` is strong. GSAP uses `power1.out` when you write no ease.

## One by one, or together?

- **Sequence:** the next one starts when the last one ends.
- **Parallel:** all start at the same time.
- **Overlap:** the next one starts a little before the last one ends.

::demo basics/order 300
::code basics/order

Press all three buttons. Overlap often looks best, because it feels like one movement and not like a list.

## CSS transforms

A transform changes how an element looks. It does **not** change its space on the page. The elements around it stay where they are.

::demo basics/transforms 330
::code basics/transforms

| GSAP name | CSS meaning | Note |
|---|---|---|
| `x`, `y` | `translate` in pixels | |
| `xPercent`, `yPercent` | `translate` in percent of its own size | Good for menus and slides |
| `scale`, `scaleX`, `scaleY` | `scale` | `1` is normal |
| `rotation` | `rotate` | Not `rotate`. The name is `rotation` |
| `skewX`, `skewY` | `skew` | |
| `rotationX`, `rotationY` | 3D turn | Add `transformPerspective` |
| `transformOrigin` | The fixed point | For example `"left center"` |
| `autoAlpha` | `opacity` plus `visibility` | At 0, nobody can click it |

`x` and `xPercent` work together. So you can center an element with `xPercent: -50` and still move it with `x`.

## The life of an animation

::demo basics/lifecycle 270
::code basics/lifecycle

1. **Create.** You call `gsap.to()`. GSAP makes a tween.
2. **Start.** GSAP reads the current values of the element. `onStart` runs.
3. **Update.** On each frame GSAP writes new values. `onUpdate` runs.
4. **Complete.** The last values are set. `onComplete` runs.
5. **Kill or revert.** The tween is removed. In React this must happen when the component leaves the page.

## What does the browser do?

Most screens draw 60 pictures each second. So there are about **16 milliseconds** for each picture. The browser can do up to four jobs:

```text
JavaScript  ->  Layout           ->  Paint        ->  Composite
new values      sizes and places     colors, text     put layers together
```

| You change | Jobs it needs | Speed |
|---|---|---|
| `x`, `y`, `scale`, `rotation`, `opacity` | Mostly composite | Fast |
| `backgroundColor`, `boxShadow` | Paint, composite | Medium |
| `width`, `height`, `top`, `margin` | Layout, paint, composite | Slow |

GSAP uses one clock for all animations. It calls your browser once for each frame (`requestAnimationFrame`) and updates everything together.

## What makes movement feel natural and premium?

::demo basics/natural 400
::code basics/natural

1. **A soft stop.** Real things do not stop at once.
2. **A small distance.** 20 to 40 pixels is often enough.
3. **A clear order.** The most important thing comes first.
4. **Overlap.** The parts belong together.
5. **The right time.** Small things: 0.15 to 0.3 seconds. Big things: 0.6 to 1.2 seconds.
6. **The same style everywhere.** Use two or three eases on the whole site.
7. **Quiet places.** If everything moves, nothing is special.

## Common mistakes

- `duration: 500`. That is 500 seconds. Write `0.5`.
- `ease: "none"` for normal movement. It looks like a machine.
- Moving `left` or `width` when `x` or `scale` can do it.

## Practice

::qa Five cards must appear one after the other, all in the same way. Tween or timeline? => One tween with `stagger`. All cards do the same thing.
::qa A box opens, then a title fades in, then a button pops. Tween or timeline? => A timeline. The parts do different things in order.
::qa You set `x: 100` on a card. Does the card next to it move? => No. A transform does not change the layout.
::qa Which ease fits a menu that slides in? => `power3.out`: a quick start and a soft stop.
