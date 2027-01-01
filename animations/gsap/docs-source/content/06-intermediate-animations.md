---
title: Intermediate animations
lead: Menus, dialogs, masks, and timelines where many elements work together.
group: Practical examples
---
## 1. Staggered text
::ex mid/stagger-text 280
build: A paragraph that rises line by line.
use: Intro texts and quotes.
props:
- `mask: "lines"` makes the clipping boxes for you.
- `autoSplit: true` splits again when the width or font changes.
- `return gsap.from(...)` lets SplitText clean up the old animation. The short arrow function returns it.
how: SplitText finds the real lines on the screen. The tween moves them with a stagger of 0.1 seconds.
custom: Use `type: "words"` and `split.words` with a stagger of 0.02 for a faster, lighter look.
mistake: Making the tween **outside** `onSplit`. After a resize, it would animate lines that do not exist anymore.
task: Make the lines come from above. Which value do you change?
::end

## 2. Navigation menu
::ex mid/nav-menu 160
build: A colored pill that moves behind the link under the pointer.
use: Desktop menus and tabs.
props:
- `offsetLeft` and `offsetWidth` tell us where the link is.
- `gsap.getProperty()` reads a current value.
- `overwrite: true` lets the pill change direction at any time.
how: On each enter we make one tween to the new place. The first time we use `set()`, so the pill does not fly in from the left.
custom: `back.out(1.4)` gives the pill a small bounce.
mistake: Moving the text color with a delay. The user should be able to read every link at every moment.
task: Keep the pill on the current page when the pointer leaves the menu.
::end

## 3. Mobile menu
::ex mid/mobile-menu 500
build: A full menu that opens like a curtain, with links that arrive one by one.
use: Phones and simple portfolio sites.
props:
- `clipPath: "inset(0% 0% 100% 0%)"` cuts everything away from the bottom.
- `timeScale(1.6).reverse()` closes faster than it opens.
- `inert` stops the keyboard and screen readers from reaching the closed menu.
how: At the start, the curtain and the icon move together. The links begin 0.25 seconds before the curtain ends. This overlap makes it feel fast.
custom: Open from the corner with `circle(0% at 90% 5%)` to `circle(150% at 90% 5%)`.
mistake: A closed menu whose links you can still reach with Tab. Use `inert`, and let Escape close it.
task: Stop the page behind the menu from scrolling when it is open. Hint: `overflow: hidden` on the body.
::end

## 4. Modal
::ex mid/modal 340
build: A dialog that rises, with a dark layer behind it.
use: Questions that need an answer now.
props:
- `<dialog>` with `showModal()` keeps the focus inside and blocks the page behind.
- `onReverseComplete` closes the real dialog only when the animation is finished.
- `onCancel` catches the Escape key, so it also uses the closing animation.
how: Open: first `showModal()`, then `play()`. Close: first `reverse()`, then `close()`.
custom: For a phone, use `yPercent: 100` and put the box at the bottom.
mistake: Calling `close()` at once. The dialog is gone before the animation can play.
task: Make the box shake a little when the user clicks outside, in place of closing.
::end

## 5. Image reveal
::ex mid/image-reveal 330
build: A color block covers the frame, then leaves and shows the picture.
use: Portfolio pictures and covers.
props:
- `transformOrigin` changes from `left` to `right`, so the block comes in on one side and goes out on the other.
- `.set()` shows the picture while it is covered.
how: Step 1: the block grows. Step 2: the picture is turned on. Step 3: the block shrinks and the picture zooms out, together.
custom: Use your brand color. For vertical movement, use `scaleY` with `top` and `bottom`.
mistake: Using this on every picture. It is strong. Two or three on a page are enough.
task: Start it with ScrollTrigger when the picture enters the screen.
::end

## 6. Clip-path
::ex mid/clip-path 360
build: Four ways to open a picture with a shape.
use: Pictures, page changes, and menus.
props:
- `inset(top right bottom left)` cuts from the sides.
- `circle(size at x y)` is a round window.
- `polygon()` is a list of points.
how: GSAP finds the numbers in both texts and changes them one by one.
custom: Move the center of the circle to the place of a button.
mistake: Using `from()` or `to()` alone with `inset()`. The browser shortens the current value and the shape opens crooked, so use `fromTo()` with all four numbers. Also, do not mix different shapes or a different number of points. `circle` to `inset` does not work, and 3 points to 4 points does not work.
task: Make a polygon that opens like a door from the left.
::end

## 7. Mask
::ex mid/mask 330
build: A card that appears with a soft edge, like fog that goes away.
use: Calm covers and quotes.
props:
- `"--edge"` is a CSS variable. GSAP can change it.
- `mask-image` shows black parts and hides transparent parts.
how: The variable moves from -30% to 100%. The gradient reads it, so the soft edge travels over the card.
custom: Change `100deg` for another direction. A bigger number than 30% makes a softer edge.
mistake: Very big masks on phones. The browser paints the area again on each frame. `clip-path` is lighter when you do not need a soft edge.
task: Use a `radial-gradient` so the card appears from the middle.
::end

## 8. Sequential steps
::ex mid/steps 330
build: Four steps that appear one after the other, with lines between them.
use: Order status and "how it works" sections.
props:
- `gsap.utils.toArray()` gives a normal list.
- `gsap.utils.selector(step)` searches only inside one step.
- `"<0.1"` lets the label start just after its dot.
how: The loop adds the same three tweens for each step to **one** timeline. Each step waits for the step before it.
custom: `tl.timeScale(1.5)` makes everything faster.
mistake: A sequence that is too long. Four steps are fine. For ten, let them overlap or start each one with scroll.
task: Stop at step 3 and make its dot pulse, because the order is still on the way.
::end

## 9. Coordinate many elements
::ex mid/coordination 360
build: A room card where the text, color, and shape change together.
use: Tabs, sliders, and product choices.
props:
- `.call()` runs a function at a moment in the timeline.
- `[]` is the list of values for that function. We need none.
- `"+=120"` turns the shape from where it is.
- `gsap.isTweening()` ignores clicks during the change.
how: At 0 seconds the old words leave and the color starts. At 0.3 the words are invisible, and React changes the text. At 0.4 the new words come in.
custom: Move the words in the direction of the click: to the left for "next", to the right for "back".
mistake: Changing the text at the start. The user sees the new text leave.
task: Add a small number, like 2 / 3, that changes with the same timing.
::end

## 10. Timelines made of timelines
::ex mid/timeline-card 340
build: A report card: panel, bars, and a counting number.
use: Dashboards and product pictures.
props:
- Each small function returns its own timeline.
- `.add(timeline, position)` puts it into the main one.
- `snap: { value: 1 }` keeps whole numbers.
how: The main timeline has only three lines. You can read the order like a sentence: panel, then chart, together with the number.
custom: Change one function without touching the others.
mistake: Forgetting `return`. Then `.add()` gets nothing, and the parts all play at once.
task: Add a small "+12%" badge that pops when the number is finished.
::end
