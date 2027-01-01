---
title: Intermediate animations
lead: Eleven parts of real websites, from menus and dialogs to counters and page changes.
group: Practical examples
---
## 1. Staggered children
::ex mid/stagger-list 340
build: Six feature boxes that arrive one after another.
use: Feature lists, card grids, menus, and search results on first load.
props:
- `delayChildren: stagger(0.07, { startDelay: 0.15 })` sets the rhythm in one place.
- The children have no `initial` or `animate`. They follow the parent.
how: The parent changes from `hidden` to `show`. Motion gives child 1 a delay of 0.15 seconds, child 2 0.22 seconds, and so on.
custom: Try `from: "center"` or `from: "last"`. For a grid, also try a smaller `y`.
mistake: A long wait. With 30 items and 0.1 seconds, the last item starts after three seconds. Keep the full group under about 0.6 seconds of delay.
task: Make the first box start last.
::end

## 2. Animated navigation menu
::ex mid/nav-menu 150
build: A menu with a gray shape that follows the pointer and a line that marks the current page.
use: Main navigation on desktop.
props:
- `layoutId="nav-hover"` makes one shape that travels between links.
- A second id, `nav-current`, is for the line.
- `aria-current="page"` tells screen readers which page is open.
how: React removes the shape from the old link and adds it to the new one. The same `layoutId` tells Motion to connect the two places.
custom: Remove the hover shape and keep only the line for a quiet look. Or use `borderRadius: 999` for a pill.
mistake: Putting `onMouseLeave` on each link. The shape then disappears between links. Put it on the `nav`.
task: Show the hover shape for keyboard focus too. Use `onFocus` and `onBlur`.
::end

## 3. Mobile navigation
::ex mid/mobile-nav 470
build: A full menu that opens like a curtain. The links follow and the icon becomes a cross.
use: Phones and small screens.
props:
- `clipPath: "inset(0 0 100% 0)"` hides everything from the bottom. `inset(0 0 0% 0)` shows all.
- `delayChildren` with `startDelay: 0.15` waits until the curtain is partly open.
- `aria-expanded` and the Escape key make it work for everyone.
how: `clipPath` cuts the panel but does not stretch it. If you used `scaleY`, the text would look squeezed.
custom: Slide from the right with `x: "100%"`. Or open a circle from the icon: `circle(0% at 90% 5%)` to `circle(150% at 90% 5%)`.
mistake: Different units on the two sides, like `100%` and `0`. Write `0%`. In a real full-screen menu, also stop the page behind from scrolling and move focus into the menu.
task: Open the menu from the top right corner with a circle.
::end

## 4. Modal and dialog
::ex mid/modal 360
build: A dialog with a dark background. It enters softly and leaves fast.
use: Confirm steps, short forms, and image previews.
props:
- `<dialog>` with `showModal()` keeps focus inside and makes the page behind inactive.
- The background only fades. The panel fades, grows from `0.95`, and moves up 16px.
- The exit has its own `duration: 0.15`.
how: Escape normally closes a dialog at once. We stop that with `preventDefault()` in `onCancel` and change our state. AnimatePresence then plays the exit. After that, `onExitComplete` puts focus back on the button.
custom: On phones, use `y: "100%"` to make a bottom sheet. For a calm look, remove the scale.
mistake: Putting the condition outside AnimatePresence. Using a `div` with no focus control. Starting at `scale: 0`, which is too much.
task: Turn it into a bottom sheet for screens under 640px.
::end

## 5. Accordion
::ex mid/accordion 340
build: Questions that open and close with a smooth height.
use: FAQ pages, filters, and settings.
props:
- `height: "auto"` works in Motion. Normal CSS transitions could not do this for a long time.
- `overflow-hidden` hides the text while the height is small.
- `initial={false}` stops the first item from animating on page load.
how: Motion measures the real height, animates to that number in pixels, and then sets the value back to `auto`. So the panel still fits if the text changes.
custom: Allow many open items by saving a list of numbers. For a softer start, delay the opacity by 0.1 seconds.
mistake: Padding on the animated element. The height cannot go below its padding, so it jumps at the end. Put padding on a child.
task: Add a fourth question and let two items be open together.
::end

## 6. Tab transitions
::ex mid/tabs 230
build: Tabs with a sliding line. The text moves left or right, the same way you go.
use: Settings, product details, and dashboards.
props:
- `custom={direction}` sends 1 or -1 to the variants.
- Variants can be functions: `(direction) => ({ x: direction * 40 })`.
- `mode="wait"` lets the old text leave first.
how: The leaving panel is already removed from React, so it cannot get new props. AnimatePresence has its own `custom`, and it gives the new direction to the leaving panel. That is why `custom` is in two places.
custom: For a simple app, remove `x` and only fade in 0.15 seconds.
mistake: Forgetting `custom` on AnimatePresence. Then the old panel leaves the wrong way when you change direction.
task: Add a fourth tab. Check that the arrow keys still go around.
::end

## 7. Image reveal
::ex mid/image-reveal 310
build: An image that is uncovered from the bottom while it slowly zooms out.
use: Portfolio pictures, article headers, and product photos.
props:
- `clipPath: "inset(100% 0% 0% 0%)"` cuts all of it away from the top edge down.
- The inside goes from `scale: 1.3` to `1`.
- The zoom is a little longer (1.4s) than the reveal (1.1s).
how: Two elements do two jobs. The outer one is the window. The inner one is the photo. Because they move differently, the picture feels deep.
custom: From the left, use `inset(0% 100% 0% 0%)`. From the center, use `inset(50% 50% 50% 50%)`.
mistake: Animating before the photo has loaded. The user sees an empty box open. For photos at the top of the page, use the priority options of `next/image`.
task: Make it open from the center to both sides.
::end

## 8. Section entrance
::ex mid/section-entrance 420 full
build: A section whose label, title, text, and button arrive in reading order.
use: Most sections on a landing page. This is your basic tool.
props:
- `whileInView="show"` is only on the section.
- `amount: 0.35` waits until about a third is visible.
- `once: true` keeps it calm when the user scrolls back.
how: The section watches the screen. When it is visible, the name `show` goes to all children, and `stagger(0.1)` spaces them.
custom: Use `y: 12` for a serious site and `y: 40` for a bold one. Change the numbers in one shared file.
mistake: A big `amount` on a tall section. If the section is taller than the screen, 80% of it can never be visible, and it stays hidden.
task: Add a second section that uses the same variants. Do not copy them. Import them.
::end

## 9. Scroll-triggered steps
::ex mid/scroll-triggered 420 full
build: Steps that come from the left and right each time you scroll to them.
use: How-it-works lists, timelines, and stories.
props:
- `margin: "0px 0px -25% 0px"` cuts 25% from the bottom of the screen area. The step starts when it is well inside.
- There is no `once`, so it plays again.
how: Motion uses the browser's IntersectionObserver. The browser reports when the element enters or leaves. There is no scroll event code, so it is cheap.
custom: Add `once: true` for a calmer page. For all steps from below, replace `x` with `y`.
mistake: Moving from the far right on a small screen. It can create a sideways scroll bar. Keep `x` small or use `overflow-x-clip` on the parent.
task: Add a line on the side that grows with the scroll. Hint: `useScroll` and `scaleY`.
::end

## 10. Animated counter
::ex mid/counter 170
build: Numbers that count up when you see them.
use: Two to four important numbers. Not every number on the page.
props:
- `animate(count, to, …)` animates a motion value, not an element.
- `useTransform` makes the text, with commas.
- `tabular-nums` gives each number the same width, so the text does not shake.
how: The motion value changes on every frame and writes the text directly to the page. React renders only once. The `sr-only` text gives screen readers the final number.
custom: For money, use `toLocaleString("en-US", { style: "currency", currency: "USD" })`. For decimals, use `toFixed(1)`.
mistake: `setCount(count + 1)` in a timer. It renders the component again and again. Also do not count for five seconds. People want the number.
task: Add a third number that counts **down** from 100 to 12.
::end

## 11. Page transitions
::ex mid/page-transition 360
build: Pages that change with a short fade and lift.
use: Small apps and portfolios. In Next.js you need one more step, shown in [chapter 8](08-motion-with-nextjs.html).
props:
- `key={page}` is what makes the change happen.
- `mode="wait"` plays exit first, then enter.
- `duration: 0.25` each way, so half a second in total.
how: When the key changes, React sees two different elements. AnimatePresence keeps the old page for its exit and then mounts the new one.
custom: Remove `y` for a simple fade. For a step-by-step form, use `x` and a direction, like the tabs.
mistake: Making it long. The user sees this on every click. Stay under half a second. Also move the scroll to the top and move focus to the new page.
task: Make the pages slide left or right, based on their order in the menu.
::end
