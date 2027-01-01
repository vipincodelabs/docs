---
title: Basic animations
lead: Eight small animations. You will use them inside almost every bigger one.
group: Practical examples
---
Each example has the same parts: what we build, where to use it, the full code, how it works, how to change it, and common mistakes. Copy any file into `components/` in a Next.js project that uses Tailwind CSS.

## 1. Fade in and fade out
::ex basic/fade 240
build: A message that softly appears and softly goes away.
use: Messages, tooltips, images that just loaded, and small content changes.
props: 
- `initial` and `exit` both use `opacity: 0`, so it leaves the way it came.
- `duration: 0.4` is calm. For a tooltip, use `0.15`.
- `key="message"` helps AnimatePresence follow the element.
how: When `visible` becomes false, React wants to remove the paragraph. AnimatePresence keeps it, runs `exit`, and then lets React remove it.
custom: Add `y: 8` to `initial` for a soft lift. Or make only the exit quick with `exit={{ opacity: 0, transition: { duration: 0.15 } }}`.
mistake: An element with `opacity: 0` is still on the page and can still be clicked. Remove it with AnimatePresence, do not only hide it.
task: Make the message leave twice as fast as it enters.
::end

## 2. Slide up and slide down
::ex basic/slide 310
build: A toast that comes up from the bottom and goes back down.
use: Toasts, cookie notes, bottom sheets, and mobile menus.
props:
- `y: "120%"` means 120% of the toast's own height. It works for any text length.
- `ease: [0.22, 1, 0.36, 1]` starts fast and stops softly.
- `overflow-hidden` on the parent hides the toast while it is outside.
how: Percent values in `y` use the size of the element itself. At `100%` it sits just below its place. The extra 20% covers the space at the bottom.
custom: To come from the top, use `y: "-120%"` and `top-4`. To come from the right, use `x: "120%"`.
mistake: Using `y: 500`. A small toast then travels too far and too fast. Also, do not animate `bottom`. It makes the browser calculate the layout on each frame.
task: Close the toast by itself after three seconds. Remember to clear the timer in `useEffect`.
::end

## 3. Scale
::ex basic/scale 160
build: A like button. The heart pops when you press it.
use: Likes, badges, check marks, and small rewards.
props:
- `scale: 0.5` to `1` gives the pop.
- `stiffness: 500` is quick. `damping: 14` allows a small bounce past 1.
- `key={String(liked)}` makes a new heart each time.
how: A new key tells React "this is a different element". React mounts it again, so `initial` runs again.
custom: For a calm version, set `damping: 30`. For a stronger one, use keyframes: `animate={{ scale: [1, 1.4, 1] }}`.
mistake: Starting big things from `scale: 0`. A whole card that grows from nothing looks strange. Start big things at `0.95`.
task: Make the heart also turn from `-20` degrees to `0`.
::end

## 4. Rotate
::ex basic/rotate 160
build: An arrow that turns when opened, and a loading circle that turns forever.
use: Accordions, menus, refresh buttons, and loaders.
props:
- `rotate: open ? 180 : 0` follows the state.
- `ease: "linear"` with `repeat: Infinity` gives an even spin.
how: For the loader, `360` looks the same as `0`. So the jump back to the start cannot be seen.
custom: For a plus sign that becomes a cross, turn it `45` degrees. For a gear, repeat with `repeatType: "reverse"`.
mistake: Using `easeInOut` for a loader. It slows down on each turn and looks broken. Also give a loader a label, because screen readers cannot see it.
task: Make a refresh button that turns one full circle on each click. Hint: keep a number in state and add 360.
::end

## 5. Blur and reveal
::ex basic/blur 180
build: A headline that becomes clear, like a camera that finds its focus.
use: One important headline or image. It is strong, so use it once on a page.
props:
- `filter: "blur(12px)"` to `"blur(0px)"`. Both sides must have the same form.
- A small `y` gives the blur a direction.
how: Motion reads the numbers inside the text `blur(12px)` and changes them over time. The browser draws a new blur on each step.
custom: Use `blur(4px)` for small text. Add a stagger to blur in each word.
mistake: Going from `blur(12px)` to `"none"`. Write `blur(0px)`. Also do not blur a full-screen image on a phone. It is slow.
task: Make two lines come into focus, with the second 0.15 seconds later.
::end

## 6. Text reveal
::ex basic/text-reveal 190
build: Two lines of text that rise from behind an invisible edge.
use: Hero headlines and section titles.
props:
- The outer `span` has `overflow-hidden`. It is the window.
- The inner `motion.span` starts at `y: "110%"`, below the window.
- `delay: i * 0.12` makes line two follow line one.
how: The text only moves. The window cuts off what is outside. So the edge of the window does the reveal. No opacity is needed.
custom: From the top, use `"-110%"`. For more drama, add `rotate: 4` to `initial`.
mistake: Letters like g and y are cut at the bottom. Add a little `pb-1` to the window. Also, with `whileInView`, watch the **parent**. The hidden line never counts as visible.
task: Add a third line. Then change the delay so that all three lines finish in under 1.2 seconds.
::end

## 7. Button hover
::ex basic/button-hover 160
build: A button that fills with color from the left while its arrow moves.
use: The main action of a page. Use simpler buttons in other places.
props:
- The parent uses names: `rest` and `hover`. The children know what these names mean for them.
- `scaleX: 0` to `1` with `origin-left` fills from the left.
- `whileFocus="hover"` gives keyboard users the same effect.
how: On hover, the parent changes its variant name to `hover`. The name goes down to the fill and the arrow, and both start at the same moment.
custom: Fill from the bottom with `scaleY` and `origin-bottom`. Or remove the fill and keep only the arrow for a quiet link.
mistake: Changing `width` for the fill. `scaleX` gives the same look and is cheaper. Also do not mix Tailwind `transition-all` with Motion on one element. They fight.
task: Make the arrow leave on the right while a second arrow enters from the left.
::end

## 8. Card hover
::ex basic/card-hover 340
build: A card that lifts while its photo grows a little and a shadow appears.
use: Product cards, blog cards, and project lists.
props:
- `y: -8` is the lift. The spring makes it feel alive.
- The image wrapper has `overflow-hidden`, so the bigger photo stays inside.
- The shadow is a separate element, and only its `opacity` changes.
how: One hover on the parent starts three small changes. Changing `box-shadow` on every frame means painting again. Fading a ready shadow is cheaper.
custom: For a calm site use `y: -2` and no photo zoom. For a bold site, move the title too.
mistake: Hiding important text until hover. Touch users will never see it. Also do not lift cards that you cannot click.
task: Make the whole card a link and add the same effect for keyboard focus.
::end
