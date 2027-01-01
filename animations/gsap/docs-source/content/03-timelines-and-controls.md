---
title: Timelines and controls
lead: Put many movements in order, place each one exactly, and control them like a video.
group: Learn the basics
---
## Make a timeline

```ts
const tl = gsap.timeline({ defaults: { duration: 0.6, ease: "power3.out" } });

tl.from(".title", { y: 40, opacity: 0 })
  .from(".text", { y: 20, opacity: 0 })
  .from(".button", { scale: 0.8, opacity: 0 });
```

- `defaults` are given to every tween in the timeline. This keeps the code short.
- Without more information, each tween starts when the one before it ends.
- `.to()`, `.from()`, `.fromTo()`, and `.set()` work like the `gsap` versions.

## The position parameter

This is the most useful thing in GSAP. It is the last value in `.to()`, and it says **when** the tween starts.

::demo core/position 400
::code core/position

The green bars show each tween at its real place. The red line is the time now.

| You write | It starts |
|---|---|
| nothing | At the end of the timeline |
| `"+=0.5"` | 0.5 seconds after the end (a gap) |
| `"-=0.5"` | 0.5 seconds before the end (an overlap) |
| `"<"` | Together with the start of the last added tween |
| `"<0.25"` | 0.25 seconds after that start |
| `">"` | At the end of the last added tween |
| `4` | At exactly 4 seconds |
| `"myLabel"` | At a label |
| `"myLabel+=0.2"` | 0.2 seconds after a label |

::note **"The end" or "the last tween"?** `"-=0.5"` counts from the end of the **whole timeline**. `">"` and `"<"` count from the **last tween you added**. They are different when an earlier tween is very long.

## Labels

A label is a name for a moment.

::demo core/labels 300
::code core/labels

`tweenTo("done")` plays the timeline until the label. It also goes backward when that is needed. `seek("done")` jumps there without movement.

## Controls

Every tween and every timeline has the same controls.

::demo core/controls 350
::code core/controls

| Method | What it does |
|---|---|
| `play()` | Go forward from here |
| `pause()` | Stop here |
| `resume()` | Go on in the same direction as before |
| `reverse()` | Go backward from here |
| `restart()` | Go to the start and play |
| `seek(1.5)` | Jump to 1.5 seconds |
| `progress(0.5)` | Jump to the middle. With no number, it **reads** the value |
| `timeScale(2)` | Double speed. `0.5` is half speed |
| `kill()` | Stop and remove it |
| `revert()` | Remove it **and** put the old styles back |

`play()` and `resume()` look the same, but after `reverse()` they are not. `play()` always goes forward. `resume()` keeps going backward.

## Open and close with one timeline

This is a pattern for menus, dialogs, and cards. Make the timeline once, paused. Then play it or reverse it.

```tsx
const tl = useRef<gsap.core.Timeline>(null);

useGSAP(() => {
  tl.current = gsap.timeline({ paused: true })
    .to(".menu", { xPercent: 0, duration: 0.4 })
    .from(".link", { opacity: 0, stagger: 0.05 }, "-=0.2");
}, { scope: root });

const open = () => tl.current?.play();
const close = () => tl.current?.reverse();
```

If the user clicks in the middle, the timeline turns around from where it is. You need no extra code.

## Repeat and yoyo

::demo core/repeat 300
::code core/repeat

`repeat: 3` means 4 plays: the first one and 3 more. `yoyo: true` goes back instead of jumping to the start. `repeat: -1` never stops, so use it only for small things, like a loading sign.

## Keyframes: many steps for one element

```ts
gsap.to(".box", {
  keyframes: [
    { x: 100, duration: 0.5 },
    { y: 50, duration: 0.3 },
    { rotation: 90, duration: 0.4 },
  ],
});
```

This is short for three `.to()` calls on the same element.

## Timelines inside timelines

A big animation is easier when you cut it into small functions. Each one returns a timeline.

```ts
const intro = () => gsap.timeline().from(".logo", { scale: 0 });
const content = () => gsap.timeline().from(".card", { y: 40, opacity: 0, stagger: 0.1 });

gsap.timeline()
  .add(intro())
  .add(content(), "-=0.3");
```

The big timeline only says **when**. The small ones say **what**. You can test each one alone.

## Common mistakes

- **A `delay` on each tween.** Use the position parameter.
- **A new timeline on each click.** You get many timelines that fight. Make it once and keep it in a ref.
- **Wrong place for the position.** It is the **last** value, not inside the `{ }`.
- **`tl.to(...)` in a click handler of a finished timeline.** It is added at the end each time, so the timeline becomes longer and longer.

## Debug a timeline

- Play it slowly: `tl.timeScale(0.2)`.
- Stop at one place: `tl.pause(1.2)`.
- Use the free `GSDevTools` plugin. It shows a bar with play, speed, and a slider. Remove it before you publish.

## Practice

::qa The title takes 1 second. The text must start 0.3 seconds after the title starts. What do you write? => `tl.from(".title", { ... }).from(".text", { ... }, "<0.3")`
::qa Three elements must start at the same moment, but they do different things. => Give the second and the third tween the position `"<"`.
::qa The close animation must be faster than the open animation. => `tl.timeScale(1.6).reverse()`, and `tl.timeScale(1).play()` for opening.
::qa How many times does repeat: 2 play? => Three times.
