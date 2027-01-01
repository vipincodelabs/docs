---
title: Performance and best practices
lead: Make animations smooth on a cheap phone, and find the reason when they are not.
group: Build for real
---
## How the browser makes a frame

```text
JavaScript  →  Style  →  Layout  →  Paint  →  Composite
your code      CSS       sizes      pixels     put layers together
```

A change can start at different steps. The later it starts, the less work there is.

| You change | The browser must do | Examples |
|---|---|---|
| Size or place | Layout + paint + composite | `width`, `height`, `top`, `margin` |
| Looks | Paint + composite | `color`, `background`, `box-shadow` |
| Layer only | Composite | `transform`, `opacity` |

## GPU-friendly properties

The GPU is the part of the computer that is good at moving pictures. For `transform` and `opacity`, the browser can make a picture of the element once and let the GPU move it.

- **Best:** `x`, `y`, `scale`, `rotate`, `opacity`
- **Good, but test it:** `clipPath`, `filter`. A small blur is fine. A large blur on a big area is slow.
- **Be careful:** `width`, `height`, `top`, `left`, `padding`, `boxShadow`

Motion can run `x`, `scale`, `opacity`, `filter`, and `clipPath` in the browser's own animation system. You may read in old articles that you must write `transform: "translateX(100px)"` for this. With current Motion versions, `x` works just as well.

## Replace expensive animations

| In place of | Use |
|---|---|
| `left: 0 → 100` | `x: 0 → 100` |
| `width: 0% → 100%` for a bar | `scaleX: 0 → 1` with `origin-left` |
| `boxShadow` change | Fade a second element that already has the shadow |
| `width` and `height` of a card | The `layout` prop |
| `backgroundPosition` | Move an inner element with `x` |

Is `height: "auto"` in an accordion bad? No. It is a small area, a short time, and it starts on a click. The rule is "be careful", not "never".

## Avoid layout thrashing

When you change the page and then read a size, the browser must calculate the layout **right now**. If you do this in a loop, it happens many times in one frame. This is layout thrashing.

```ts
// Bad: change, read, change, read…
for (const card of cards) {
  card.style.width = "50%";
  total += card.offsetHeight; // the browser must calculate each time
}

// Good: read everything first, then change everything
const heights = cards.map((card) => card.offsetHeight);
for (const card of cards) card.style.width = "50%";
```

In your own frame code, use Motion's `frame`. It puts all reads before all changes:

```ts
import { frame } from "motion/react";

frame.read(() => { height = card.offsetHeight; });
frame.render(() => { box.style.transform = `translateY(${height}px)`; });
```

## Avoid unnecessary React renders

```tsx
// Bad: a React render for each mouse move
const [x, setX] = useState(0);
<div onPointerMove={(e) => setX(e.clientX)} style={{ transform: `translateX(${x}px)` }} />

// Good: no React render
const x = useMotionValue(0);
<motion.div onPointerMove={(e) => x.set(e.clientX)} style={{ x }} />
```

Ask yourself: **does the content change, or only the look?** Content belongs in state. Fast changes of the look belong in motion values.

Also use `useMotionValueEvent` to listen to scroll, and set state only when the answer changes, as in [scroll storytelling](09-advanced-patterns.html#scroll-based-storytelling).

## Mobile devices

- Test on a real, not very new phone. Your laptop hides problems.
- Use fewer moving things at once. Ten are often fine. A hundred are not.
- Turn off effects that need a mouse. Check `event.pointerType === "mouse"`.
- Use `h-dvh` or `h-svh` where the browser bar on phones changes the height.
- Do not blur large areas. This includes `backdrop-blur` on big moving panels.
- Use smaller distances and shorter scroll sections.

## Reach 60 frames per second

At 60 frames per second you have 16.7 milliseconds for one frame. Many new screens show 120, so you have 8.3. The browser needs some of that time too.

If other work blocks the page, frames are lost. To help:

1. Do not start heavy work at the same moment as an animation. Load data before, or after.
2. Split long JavaScript work into small parts.
3. Use React's `startTransition` for big updates that are not urgent.
4. Remove animated things that are off the screen. Endless loops cost battery.

## Use will-change correctly

`will-change: transform` tells the browser, "this will move soon, prepare a layer". A layer uses memory.

```tsx
<motion.div style={{ willChange: "transform" }} animate={{ x: 100 }} />
```

- Use it only on an element where you **saw** a problem and it helps.
- Do not put it on every card. Many layers can make the page slower.
- Use it for values that really change: `transform`, `opacity`, `filter`, `clipPath`. It does nothing useful for `width`.

## Accessibility checklist

- `<MotionConfig reducedMotion="user">` is at the top of the app.
- Scroll effects check `useReducedMotion()`.
- Nothing flashes more than three times in one second.
- Anything that moves by itself for more than five seconds can be paused.
- Every hover effect has a focus effect, and no information is only on hover.
- Dialogs keep focus inside, close with Escape, and give focus back.
- Split text has one clean version for screen readers.
- Everything that can be dragged also has buttons.

## Debug animation problems

**Step 1: make it slow.** Set the `duration` to 3, or use the Animations panel in Chrome DevTools at 10% speed. Most problems are then easy to see.

**Step 2: find the cause.**

| You see | Likely cause | Fix |
|---|---|---|
| No exit | The condition is around AnimatePresence, or there is no `key` | Move the condition inside, and add a key |
| Exit on the wrong item | The key is the array index | Use a real id |
| It jumps at the end of an accordion | Padding or margin on the animated element | Move it to a child |
| Text stretches | `layout` on the parent only | Add `layout="position"` to the text |
| Corners change during layout | The radius is in a CSS class | Put `borderRadius` in `style` |
| It is slow to react, or it shakes | A Tailwind `transition-*` class on the same element | Remove the class |
| `whileInView` never starts | It is clipped by a mask, or `amount` is too big | Watch the parent, or use a smaller `amount` |
| Sticky does not stick | A parent has `overflow: hidden` | Use `overflow: clip` |
| Scroll progress is wrong | The target is sticky, or its parent has no position | Measure the tall parent and add `relative` |
| It plays two times in development | React Strict Mode | Normal. Clean up in the effect |
| Nothing moves at all | Your system asks for reduced motion | Check the system settings |

**Step 3: measure it.** In Chrome DevTools:

1. Open **Performance** and set the CPU to 4x or 6x slower.
2. Record while the animation runs.
3. Look for red marks and long tasks. Purple is layout. Green is paint.
4. Open **Rendering** and turn on *Paint flashing*. Areas that flash all the time are painted again and again.

In React DevTools, turn on *Highlight updates*. If the whole page flashes when you move the mouse, use motion values.

## Practice

::qa A progress bar changes its width from 0% to 100%. Improve it. => Give it full width, set `transformOrigin: "left"`, and animate `scaleX` from 0 to 1.
::qa You add will-change to 200 cards and the phone gets slower. Why? => Each one can become its own layer, and layers use memory. Remove it and measure again.
::qa Name the cheapest properties to animate. => `transform` (this includes `x`, `y`, `scale`, `rotate`) and `opacity`.
