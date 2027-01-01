---
title: Animation fundamentals
lead: Learn what animation is, how Motion describes it, and why some movement feels natural.
group: Learn the basics
---
## What is animation?

Animation is a change that you can see over time. A box is on the left. Later it is on the right. If you show the places between them, the eye sees movement.

A screen usually draws 60 pictures each second. One picture is a **frame**. So the browser has about 16 milliseconds to prepare each frame.

::demo basics/what-is-animation 340
::code basics/what-is-animation

Both boxes get the same new `x`. The gray box has no steps between the two places. The green box is a `motion.div`, so Motion fills in the steps.

## Why do modern websites use animation?

A good animation answers a question for the user.

| User question | Animation that answers it |
|---|---|
| Did my click work? | The button gets a little smaller when pressed |
| Where did this come from? | A menu opens from the button that controls it |
| What changed? | A deleted row slides out and the list closes the gap |
| Where should I look first? | The headline arrives before the smaller text |
| Is it still working? | A loading sign keeps moving |

If your animation answers no question, ask if you need it. Sometimes the answer is "it gives the brand a feeling". That is a fine reason, but use it in a few places only.

## What is Motion, and how does it work?

Motion is an animation library. It was called **Framer Motion** before. The package is now `motion`, and React code imports from `motion/react`.

```bash
npm install motion
```

```tsx
import { motion } from "motion/react";

<motion.div animate={{ x: 100 }} />
```

Three things happen when this renders:

1. `motion.div` renders a normal `<div>`.
2. Motion compares the current value (`x: 0`) with your target (`x: 100`).
3. It runs the animation outside React. React does **not** render again for each frame.

When it can, Motion gives the work to the browser's own animation system. Values like `transform`, `opacity`, `filter`, and `clipPath` can then stay smooth even when your JavaScript is busy.

## How declarative animation works in React

**Imperative** code gives orders: "find the box, move it, wait, then change the color". **Declarative** code describes the result: "when open is true, the box is at 100".

```tsx
// You describe the result for each state.
<motion.div animate={{ x: open ? 100 : 0 }} />
```

You already write React this way. You change state, and React updates the page. With Motion you change state, and Motion finds the path from the old look to the new look.

::note **Good news about interruptions.** Click twice very fast and the box turns around from where it is now. You do not need to write code for that.

## initial, animate, and exit

These three props describe the life of an element.

| Prop | Meaning | When it runs |
|---|---|---|
| `initial` | The first look | Before the first paint |
| `animate` | The normal look | After mount, and each time its values change |
| `exit` | The last look | When React removes the element |

::demo basics/initial-animate-exit 300
::code basics/initial-animate-exit

React normally removes an element at once, so there is no time for an exit animation. `AnimatePresence` keeps the element on the page until `exit` finishes. The element needs a `key`.

## Animation properties

Almost any CSS value that has numbers or colors can animate.

| Kind | Examples | Cost for the browser |
|---|---|---|
| Transform | `x`, `y`, `scale`, `rotate` | Low |
| Opacity | `opacity` | Low |
| Effects | `filter`, `clipPath` | Medium. A big blur can be slow |
| Colors, shadow | `backgroundColor`, `boxShadow` | Medium. The browser paints again |
| Size and place | `width`, `height`, `top`, `margin` | High. The browser calculates the layout again |

Values without numbers between them, like `display: none` to `display: block`, cannot move smoothly. Use `opacity` with `AnimatePresence` for that.

## Duration, delay, easing, and spring

All four go in the `transition` prop. Time is in **seconds**, not milliseconds.

```tsx
<motion.div
  animate={{ opacity: 1 }}
  transition={{ duration: 0.4, delay: 0.1, ease: "easeOut" }}
/>
```

- **Duration** is how long it takes.
- **Delay** is how long it waits first.
- **Easing** is how the speed changes on the way.
- **Spring** uses physics instead of a fixed time.

::svg easing

::demo basics/easing-race 330
::code basics/easing-race

All dots take 1.2 seconds. They only feel different because their speed changes in different places.

| Use | Good choice |
|---|---|
| Something enters | `easeOut`: quick start, soft stop |
| Something leaves | `easeIn`, and make it shorter |
| Moves from A to B on the screen | `easeInOut` |
| Spinner or endless text | `linear` |
| Premium entrance | `[0.22, 1, 0.36, 1]`: very quick start, long soft stop |

## Tween or spring?

A **tween** has a fixed time. A **spring** has physics:

- `stiffness`: how strong the pull is. More means faster.
- `damping`: how much it is slowed. Less means more bounce.
- `mass`: how heavy it is. More means slower.

::demo basics/tween-vs-spring 480
::code basics/tween-vs-spring

**Try this:** set damping to 5, then to 50. Then press Move twice quickly. The spring keeps its speed when it turns around, so it feels like a real object.

| Tween | Spring |
|---|---|
| Fades, colors, long reveals | Buttons, drag, menus, tabs |
| You must match an exact time | The user can interrupt it |

If you want a spring but think in seconds, use `{ type: "spring", visualDuration: 0.4, bounce: 0.2 }`.

Without a `transition`, Motion chooses for you: a spring for `x`, `scale`, and other movement, and a short tween for `opacity` and colors.

## Transform properties

A transform changes how an element looks. It does **not** change its space in the layout. The elements around it do not move.

::demo basics/transforms 400
::code basics/transforms

| Property | What it does | Unit |
|---|---|---|
| `x`, `y` | Moves (translate) | Pixels, or `"50%"` of its own size |
| `scale`, `scaleX`, `scaleY` | Changes size | `1` is normal |
| `rotate` | Turns | Degrees |
| `skewX`, `skewY` | Leans | Degrees |
| `opacity` | Makes it see-through (this is not a transform) | `0` to `1` |

Use `originX` and `originY` (or Tailwind's `origin-left`) to choose the fixed point for scale and rotate.

## Animation timelines

A timeline tells you **what happens when**. One element can have many steps. We call them **keyframes**.

::demo basics/timeline 180
::code basics/timeline

`x` has five values, and `times` has five places from 0 to 1. The total is 4 seconds, so `0.25` means "at 1 second". Each list has the same length, so the steps stay together.

For several elements, a timeline can look like this. Draw one before you write code:

```text
time      0s      0.2s     0.4s     0.6s     0.8s
title     ████████████████
text              ████████████████
button                     ████████████████
```

The bars overlap. That is why it feels like one movement, not three.

## Animation states

Do not think in single animations. Think in **states**. A button can be idle, saving, or saved. Each state has a look, and Motion moves between the looks.

::demo basics/states 180
::code basics/states

The code never says "play animation". It only changes `status`. The `key={status}` makes each label a new element, so the old label leaves and the new one enters.

## What makes movement feel smooth and natural?

1. **It starts fast after an action.** Users wait for the first reaction, not for the end.
2. **It slows down softly.** Real things do not stop at once.
3. **Small things are faster than big things.** A button needs 0.15 to 0.25 seconds. A big panel needs 0.3 to 0.5 seconds.
4. **Leaving is faster than entering.** The user has already decided.
5. **The direction makes sense.** A panel that came from the right goes back to the right.
6. **It can be interrupted.** Never make the user wait for an animation.
7. **It has no lost frames.** Use transform and opacity first.

## Common mistakes

- Writing `duration: 300`. That is 300 seconds. Write `0.3`.
- Using `exit` without `AnimatePresence`. Nothing happens.
- Using `linear` for normal movement. It looks like a machine.
- Animating `left` or `width` when `x` or `scale` can do the job.

## Practice

::qa Make a box that fades in, moves up 30px, and takes half a second. => Use `initial={{ opacity: 0, y: 30 }}`, `animate={{ opacity: 1, y: 0 }}`, and `transition={{ duration: 0.5, ease: "easeOut" }}`.
::qa A menu opens in 0.3 seconds. How long should closing take? => About 0.15 to 0.2 seconds. The user wants to move on.
::qa Which one is better for a dragged card that you let go: tween or spring? => Spring. It continues with the speed of the hand.
::qa You set x to 200. Does the text next to the box move away? => No. A transform does not change the layout.
