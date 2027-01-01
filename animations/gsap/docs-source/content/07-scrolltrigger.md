---
title: ScrollTrigger in detail
lead: Understand scroll positions, scrub, pin, and snap. This is the key to premium landing pages.
group: Scroll
---
::note The demos in this chapter scroll **inside their box**. Use **Open full page** to see them at full size.

## What is ScrollTrigger?

ScrollTrigger is a plugin that connects an animation, or a function, to the scroll position. It can do two different things:

1. **Start** an animation when an element enters the screen. The animation then plays by its own clock.
2. **Drive** an animation. The scroll position **is** the clock. This is called scrub.

```ts
gsap.registerPlugin(ScrollTrigger);

gsap.from(".photo", {
  y: 60,
  opacity: 0,
  scrollTrigger: {
    trigger: ".photo", // watch this element
    start: "top 80%",  // when does it start?
  },
});
```

## trigger, start, and end

`start` and `end` have two words. This is the part that confuses most people, so go slowly:

> `"top 80%"` = the **top of the trigger** meets the line at **80% of the screen**, measured from the top.

The first word is about the **element**. The second word is about the **screen**.

::svg startend

::demo scroll/start-end 420 full
::code scroll/start-end

| Value | In simple words |
|---|---|
| `"top bottom"` | The top of the element touches the bottom of the screen: it just appears |
| `"top 80%"` | It is a little inside the screen. Good for reveals |
| `"top center"` | Its top is in the middle of the screen |
| `"top top"` | It touches the top of the screen. Good for pin |
| `"bottom top"` | It has just left the screen at the top |
| `"top 80px"` | 80 pixels from the top, for example under a fixed menu |
| `"+=1000"` (only for `end`) | 1000 pixels of scrolling after the start |

Without your own values, `start` is `"top bottom"` (or `"top top"` with a pin), and `end` is `"bottom top"`.

## How positions are calculated

ScrollTrigger turns your words into plain numbers **one time**, not on each scroll. An example:

```text
The box begins 1500px from the top of the page.
The screen is 800px high.

start: "top 80%"
80% of 800      = 640
1500 - 640      = 860

The animation starts when the page is scrolled by 860px.
```

This is fast. On scroll, GSAP only compares two numbers. But it also means: if the page changes, the numbers must be calculated again. That is what `refresh()` does.

You can also calculate a value by yourself with a function. It runs again on each refresh:

```ts
end: () => `+=${track.scrollWidth - window.innerWidth}`
```

::note An element near the top or the bottom of the page may never reach its start or end line. Write `start: "clamp(top 80%)"` to keep the value inside the page.

## markers

`markers: true` draws the lines on the screen. The green line is the start, and the red line is the end. Use it every time you build something with scroll. Remove it before you publish.

## toggleActions

This is for animations that play by their own clock. There are four moments, always in this order:

```text
toggleActions: "onEnter  onLeave  onEnterBack  onLeaveBack"
                 down,     down,    up,          up,
                 comes in  goes out comes in     goes out
```

::demo scroll/toggle-actions 420 full
::code scroll/toggle-actions

For each moment you choose one word: `play`, `pause`, `resume`, `reverse`, `restart`, `reset`, `complete`, or `none`.

- `"play none none none"` is the default. It plays once. Best for most reveals.
- `"play none none reverse"` hides it again when you scroll back above it.

If it must happen only one time, `once: true` is even better. It removes the trigger after that.

## scrub

::demo scroll/scrub 420 full
::code scroll/scrub

| Value | Feeling |
|---|---|
| no scrub | Plays by its own clock |
| `scrub: true` | Exactly tied to the scroll |
| `scrub: 1` | Needs 1 second to catch up. Smooth with a mouse wheel |

With scrub, `duration` is not in seconds anymore. It is a **share**. If one tween has duration 1 and another has duration 3, the second one gets three times more scroll distance.

Use `ease: "none"` for simple scrubbed movement. The hand of the user is already the ease.

`toggleActions` does nothing when you use scrub. Choose one of them.

## pin and pinSpacing

Pin holds an element on the screen while the user keeps scrolling.

::demo scroll/pin 420 full
::code scroll/pin

- `pin: true` pins the trigger. `pin: ".other"` pins another element.
- `end: "+=1200"` says how long it stays.
- ScrollTrigger adds empty space after the element, so the next section waits. This is `pinSpacing`.
- `pinSpacing: false` adds no space. The next section then slides **over** the pinned one. See [section transitions](08-advanced-animations.html#14-section-transitions).

::note **Never animate the pinned element itself.** Pin `.stage` and animate things **inside** it. If you move the pinned element, the measures are wrong.

## snap

Snap helps the user stop at a good place.

::demo scroll/snap 420 full
::code scroll/snap

| Value | Meaning |
|---|---|
| `snap: 0.25` | Steps of 25% |
| `snap: 1 / (count - 1)` | One stop for each section |
| `snap: "labels"` | Stop at the labels of the timeline |
| `snap: { snapTo, duration, delay, ease }` | Full control |

Be careful. Snap takes control away from the user. Keep it short, and never use it for sections that are taller than the screen, because people cannot read them.

## toggleClass

::demo scroll/toggle-class 460 full
::code scroll/toggle-class

`toggleClass` adds a class while the trigger is active. It is good for simple CSS changes. In React, a class added by GSAP can be lost when React writes `className` again. If the class name depends on state, use `onToggle` with `setState`.

## Callbacks

::demo scroll/callbacks 420 full
::code scroll/callbacks

| Callback | When |
|---|---|
| `onEnter` | Going down, passes the start |
| `onLeave` | Going down, passes the end |
| `onEnterBack` | Going up, passes the end |
| `onLeaveBack` | Going up, passes the start |
| `onToggle` | Active changes to not active, or back |
| `onUpdate` | Every time the progress changes |
| `onRefresh` | After the positions are calculated |

Each one gets `self`. Useful parts are `self.progress` (0 to 1), `self.direction` (1 is down, -1 is up), `self.isActive`, and `self.getVelocity()`.

`ScrollTrigger.create({ ... })` makes a trigger without an animation, only for callbacks.

## Timelines with scroll

Put the `scrollTrigger` on the **timeline**, not on the tweens in it:

```ts
const tl = gsap.timeline({
  scrollTrigger: { trigger: ".stage", start: "top top", end: "+=2000", pin: true, scrub: 1 },
});

tl.from(".phone", { yPercent: 100 })
  .from(".text", { opacity: 0 })
  .to({}, { duration: 0.5 }); // an empty tween: time to read
```

A timeline has one clock. If a tween inside it has its own `scrollTrigger`, two clocks fight.

## Many triggers

One `gsap.from(".card", { scrollTrigger: { trigger: ".card" } })` starts **all** cards when the first card arrives. This is a very common surprise. You have two good choices.

**A loop**, when each element has its own story:

```ts
gsap.utils.toArray<HTMLElement>(".card").forEach((card) => {
  gsap.from(card, { y: 40, opacity: 0, scrollTrigger: { trigger: card, start: "top 85%" } });
});
```

**Batch**, for grids, where cards that arrive together should animate together:

::demo scroll/multiple 440 full
::code scroll/multiple

Create your triggers in the order of the page, from top to bottom. A pin makes the page longer, so the triggers below it must know about that space. If you cannot keep the order, use `refreshPriority`: a higher number is calculated first.

## Horizontal scrolling with pin

::demo scroll/horizontal 420 full
::code scroll/horizontal

How to think about it:

1. The track is wider than the screen. The extra width is the **distance**.
2. We pin the section for the same number of pixels.
3. One pixel down is one pixel to the left.

`containerAnimation` is for triggers **inside** the track. They move sideways, so their positions use `left` and `right`. It works only if the main tween has `ease: "none"`.

## invalidateOnRefresh

GSAP remembers the start and end values of a tween. After a resize, `x: () => -distance()` has a new answer, but the tween still has the old one. `invalidateOnRefresh: true` tells it to forget and calculate again. Use it whenever a value is a function that measures something.

## refresh() and pages that change

ScrollTrigger calculates again by itself when the page has loaded and when the window changes its size. It does **not** know when your React code adds something.

::demo scroll/dynamic 460 full
::code scroll/dynamic

Press the button. The markers move down with the badge, because we call `ScrollTrigger.refresh()` after the list changed.

Call it after:

- a list gets longer or shorter
- an accordion has finished opening
- data or a picture without a fixed size has arrived

Do not call it on every scroll or every frame. It measures the full page.

## Responsive ScrollTrigger

Old articles use `ScrollTrigger.matchMedia()`. It is **deprecated**. Use `gsap.matchMedia()`, which works for all GSAP code, not only for scroll.

::demo scroll/responsive 420 full
::code scroll/responsive

When a condition changes, GSAP reverts everything that was made for the old one and runs the function again. You write no resize code.

For only one size there is a short form:

```ts
gsap.matchMedia().add("(min-width: 768px)", () => {
  // pin only on big screens
});
```

## Common mistakes

| Problem | Reason and fix |
|---|---|
| It starts too early or too late | The page changed after measuring. Give images a size, or call `refresh()` |
| All cards start together | One trigger for many elements. Use a loop or `batch` |
| A pinned section jumps | The pinned element, or a parent, has a transform. Animate a child, and keep parents clean |
| The page scrolls sideways | Something waits outside the screen. Put `overflow-x: clip` on a parent |
| The trigger's start is wrong when the element moves with `y` | Use a parent that does not move as the trigger |
| Everything is late with scrub | A CSS `transition` is on the element. Remove it |

## Practice

::qa Say `start: "center 75%"` in simple words. => It starts when the middle of the element meets the line at 75% of the screen height.
::qa The element is 2000px from the top. The screen is 1000px high. At which scroll position does "top center" start? => 2000 - 500 = 1500 pixels.
::qa You want a headline to appear once, with a normal speed. scrub or toggleActions? => No scrub. Use `once: true`, or the default toggleActions.
::qa The horizontal section ends too early after a window resize. What is missing? => Functions for `x` and `end`, and `invalidateOnRefresh: true`.
