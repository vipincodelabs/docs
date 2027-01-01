---
title: Performance and accessibility
lead: Smooth on slow phones, and comfortable for every person.
group: Quality
---
## The 16 millisecond budget

For 60 pictures each second, all work for one picture must fit into about 16 milliseconds. On a 120 Hz screen it is only 8. If it takes longer, a picture is lost and you see a jump.

## Use cheap properties

::demo perf/transform-vs-left 330
::code perf/transform-vs-left

Look closely at the slow words. `left` causes layout work on every frame, and the browser often puts text only on full pixels, so it makes small steps. `x` can stop between two pixels.

| Do not animate | Animate this |
|---|---|
| `left`, `top` | `x`, `y` |
| `width`, `height` | `scaleX`, `scaleY`, or `clipPath` |
| `boxShadow` | The `opacity` of a shadow layer |
| A big `filter: blur()` | A picture that is already blurred |

`height: "auto"` for an accordion is fine. It is short, and the user asked for it. Only do not do it for 50 elements.

## will-change

`will-change: transform` tells the browser to prepare a layer. It can help with one big moving element. On hundreds of elements it uses a lot of memory and makes things **slower**. GSAP already uses 3D transforms during a tween, so try without it first.

## Do not read and write in turns

Reading a size after a change makes the browser calculate the layout at once.

```ts
// Bad: read, write, read, write
cards.forEach((card) => {
  const height = card.offsetHeight;
  card.style.height = `${height + 10}px`;
});

// Good: first read everything, then write everything
const heights = cards.map((card) => card.offsetHeight);
cards.forEach((card, i) => { card.style.height = `${heights[i] + 10}px`; });
```

Never call `getBoundingClientRect()` in `onUpdate` if you can measure once before.

## Fast pointer effects

```ts
// Slow: a new tween for each mouse move
window.addEventListener("pointermove", (e) => gsap.to(".dot", { x: e.clientX }));

// Fast: one tween that gets new goals
const xTo = gsap.quickTo(".dot", "x", { duration: 0.4 });
window.addEventListener("pointermove", (e) => xTo(e.clientX));
```

## Make ScrollTrigger light

- Use `ScrollTrigger.batch()` for big grids.
- Use `once: true` for reveals. The trigger is removed after it played.
- One timeline with one trigger is better than ten tweens with ten triggers.
- Do not do heavy work in `onUpdate`. Never set React state there on every frame. Set it only when the value really changed.
- Call `refresh()` once after a change, not for each item.

## Many timelines

- Stop endless animations that nobody sees:

```ts
const spin = gsap.to(".wheel", { rotation: 360, repeat: -1, ease: "none", duration: 8, paused: true });

ScrollTrigger.create({
  trigger: ".wheel",
  onToggle: (self) => (self.isActive ? spin.play() : spin.pause()),
});
```

- Make timelines once, and play or reverse them.
- Load a heavy section only when it is needed: `next/dynamic` can load its code later.

## Less on phones

Phones are slower, the screen is small, and there is no hover.

| Desktop | Phone |
|---|---|
| Pinned horizontal gallery | A row that you swipe |
| Three parallax layers | One, or none |
| Letters | Lines |
| 100px distance | 24px distance |
| Custom cursor | Nothing |

Use `gsap.matchMedia()` for this. It cleans up when the screen turns.

## Reduced motion

Some people feel sick when big things move. They turn on "reduce motion" in their system. **GSAP does not follow this setting by itself.** You must do it.

::demo perf/reduced-motion 260
::code perf/reduced-motion

There are two good ways:

1. **Turn it off.** Put the animation in `matchMedia().add("(prefers-reduced-motion: no-preference)", ...)`. The page is simply finished. This is the easiest way.
2. **Make it calm.** Replace the big movement with a short fade.

Remove first: parallax, pinned stories, zoom, big rotation, and smooth scrolling. Small color changes and fades can stay.

::note Because you use `from()`, your CSS already shows the finished page. If the animation does not run, nothing is missing. This is a big reason to like `from()`.

To test it in Chrome: open DevTools, press Ctrl+Shift+P, and type "reduced motion".

## Accessibility check list

- **Text:** SplitText adds an `aria-label` for you. If the text has links in it, use `aria: "none"` and split only into words or lines.
- **Keyboard:** everything on hover also works on focus. Closed menus are `inert`.
- **Focus:** never move an element away while it has the focus.
- **Time:** the user can click during every animation.
- **Stop button:** movement that starts by itself and lasts more than 5 seconds needs a way to pause it.
- **Flashing:** nothing flashes more than three times in one second.
- **Reading order:** the HTML order makes sense without animation.

## Find the reason for a slow animation

1. Open DevTools and go to **Performance**.
2. Set the CPU to "4x slowdown".
3. Record 3 seconds of the slow part.
4. Look at the colors of the long blocks:
   - **Purple (layout):** you animate a size or a place, or you read sizes too often.
   - **Green (paint):** big shadows, blur, or a large area with changing colors.
   - **Yellow (JavaScript):** too much work in callbacks, or React renders on every frame.
5. Turn off half of the animations. Is it fast now? Then the problem is in the other half. Repeat.

You can also see where the browser paints: DevTools, **Rendering**, "Paint flashing".

## Before you publish

- No `markers: true`, no GSDevTools.
- Tested on a real, cheap phone.
- Tested with reduced motion and with only a keyboard.
- Resized the window in the middle of a pinned section.
- Went to another page and back. Everything still works.
- Pictures have a fixed size, so the ScrollTrigger positions are right.

## Practice

::qa A menu animates its width and is slow on phones. What do you try? => Use `clipPath` or `xPercent`, so there is no layout work on each frame.
::qa Does a site with GSAP automatically respect reduced motion? => No. You must use `gsap.matchMedia()`.
::qa The recording shows a lot of yellow while you scroll. What is a likely reason? => Work in `onUpdate`, for example React state on every frame.
