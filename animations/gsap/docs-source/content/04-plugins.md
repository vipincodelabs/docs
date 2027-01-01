---
title: GSAP plugins
lead: Nine plugins that solve special problems: scroll, text, drag, layout, paths, and more.
group: Learn the basics
---
## Before you start

All these plugins are in the normal `gsap` package, and all are free now. Import and register the ones you use:

```ts
import { Flip } from "gsap/Flip";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(Flip, SplitText);
```

| Your problem | Plugin |
|---|---|
| Start or move something with scroll | ScrollTrigger |
| Scroll the page smoothly to a place | ScrollToPlugin |
| Animate letters, words, or lines | SplitText |
| Let the user drag things | Draggable |
| Animate a change of layout | Flip |
| Know the direction of a swipe or wheel | Observer |
| Move along a curve | MotionPathPlugin |
| Your own speed curve | CustomEase |
| Draw an SVG line | DrawSVGPlugin |

## ScrollTrigger

**The problem:** an animation plays when the page loads, but the user has not scrolled there yet.

**When to use it:** reveals, parallax, pinned sections, and stories.

::demo plugins/scroll-trigger 380 full
::code plugins/scroll-trigger

**How it works:** ScrollTrigger measures where `.photo` is on the page. It calculates one scroll position for the start and one for the end. When you scroll past them, it plays or reverses the tween.

**Common mistake:** measuring too early. If images load later, the page becomes longer and the positions are wrong. Set `width` and `height` on images. [Chapter 7](07-scrolltrigger.html) teaches everything about this plugin.

## ScrollToPlugin

**The problem:** a link jumps to a section, and the user does not see where it went.

**When to use it:** a menu on a long page, or a "back to top" button.

::demo plugins/scroll-to 420 full
::code plugins/scroll-to

**How it works:** it tweens the scroll position of `window`. `offsetY` leaves space for the fixed menu. `autoKill` stops the tween when the user scrolls by hand.

**Common mistake:** CSS `scroll-behavior: smooth` on the page at the same time. Both try to scroll. Use one. For simple links, the CSS version alone is often enough.

## SplitText

**The problem:** you want to animate letters, but a heading is one element.

**When to use it:** short headlines and strong statements.

::demo plugins/split-text 260
::code plugins/split-text

**How it works:** it puts each line, word, or letter in its own `<div>`. You get them as `split.lines`, `split.words`, and `split.chars`. It also adds an `aria-label`, so a screen reader reads the normal sentence.

| Option | Meaning |
|---|---|
| `type: "lines, words"` | What to split. Ask only for what you need |
| `mask: "lines"` | Adds a clipping box, so the text can rise from nothing |
| `autoSplit: true` | Splits again when the web font arrives or the width changes |
| `onSplit` | Make your animation here, and **return** it |
| `split.revert()` | Gives the normal text back |

**Common mistake:** splitting into lines before the font is loaded. The lines then break in the wrong place. Use `autoSplit: true` with `onSplit`.

## Draggable

**The problem:** the user wants to move things with a mouse or a finger.

**When to use it:** sliders, boards, maps, and before/after pictures.

::demo plugins/draggable 380
::code plugins/draggable

**How it works:** it listens to the pointer and changes `x` and `y`. `bounds` is a wall. `inertia` keeps the speed of the hand after you let go. It needs `InertiaPlugin`.

**Common mistake:** no other way to do the job. Some people use only a keyboard. If dragging changes the order of a list, also add "up" and "down" buttons.

## Flip

**The problem:** layout changes jump. You cannot tween from one grid place to another, because CSS decides the place.

**When to use it:** filters, a card that opens, or an element that moves to a new parent.

::demo plugins/flip 440
::code plugins/flip

**How it works:** the name means **F**irst, **L**ast, **I**nvert, **P**lay.

1. `Flip.getState()` remembers the old places.
2. You change the page in any way you like.
3. `Flip.from()` moves each element back to its old place with a transform, and then lets it travel to the new one.

**Common mistake in React:** calling `Flip.from()` directly after `setState`. The page has not changed yet. Do it in `useGSAP` with the state as a dependency, as in the example.

## Observer

**The problem:** you want to know "did the user swipe left?", without writing code for touch, mouse, and wheel.

**When to use it:** swipe sliders and full-screen slides.

::demo plugins/observer 380
::code plugins/observer

**How it works:** it collects events from different devices and calls simple functions like `onLeft`, `onRight`, `onUp`, and `onDown`. It does not animate. You do that.

**Common mistake:** using `type: "wheel"` with `preventDefault: true` on a full page. The user cannot scroll normally anymore, and that is annoying. Always add buttons as well.

## MotionPathPlugin

**The problem:** `x` and `y` make straight lines. You want a curve.

**When to use it:** maps, routes, and playful pictures.

::demo plugins/motion-path 350
::code plugins/motion-path

**How it works:** it reads the `d` of an SVG path and finds the point for each moment. `align` puts the element on the path. `autoRotate` turns it in the right direction.

**Common mistake:** no `alignOrigin: [0.5, 0.5]`. Then the top left corner follows the line, not the middle.

## CustomEase

**The problem:** the normal eases do not match your brand.

**When to use it:** for one or two special curves that you use on the whole site.

::demo plugins/custom-ease 300
::code plugins/custom-ease

**How it works:** the text is a curve. Four numbers work like `cubic-bezier()` in CSS. An SVG path can do more, like going too far and coming back. You can draw one in the [ease visualizer](https://gsap.com/docs/v3/Eases/).

**Common mistake:** creating it inside a component that renders often. Create it once, at the top of a file.

## DrawSVGPlugin

**The problem:** you want a line that looks like someone is drawing it.

**When to use it:** check marks, signatures, icons, and diagrams.

::demo plugins/draw-svg 330
::code plugins/draw-svg

**How it works:** it changes `stroke-dasharray` and `stroke-dashoffset` for you. `"0%"` is nothing, `"100%"` is the full line, and `"20% 80%"` is only the middle part.

**License:** this plugin needed a paid account before. Now it is free, like the others.

**Common mistake:** a shape with `fill` but no `stroke`. DrawSVG draws only strokes.

## Practice

::qa A product grid gets a filter. Which plugin? => Flip.
::qa A headline must rise line by line, and it must still work after a window resize. => SplitText with `type: "lines"`, `mask: "lines"`, `autoSplit: true`, and a returned animation in `onSplit`.
::qa Your plugin works in development but not after the build. What do you check first? => `gsap.registerPlugin()`. Without it, the build tool may remove the plugin.
