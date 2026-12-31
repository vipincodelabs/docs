---
title: Advanced animations
lead: Scroll effects, split text, cursors, and full sequences. Each one is built from tools you already know.
group: Practical examples
---
::note Scroll effects need space. Use **Open full page** on a demo to see it at full size.

## 1. Parallax scrolling
::ex adv/parallax 460 full
build: A hero with layers. The sky is slow, the hills are faster, and the ground moves with the page.
use: One hero or one story section with real depth.
props:
- `offset: ["start start", "end start"]` follows the hero until it has left the screen.
- `skyY` goes to 50%, `hillsY` to 25%. More `y` means slower on the screen.
how: The page moves up by 100%. If the sky moves down by 50% at the same time, the eye sees it go up by only 50%. Slow things look far away.
custom: Smaller numbers make a calmer page. For one image in a normal section, use only `["-10%", "10%"]` and make the image a little bigger than its frame.
mistake: `MotionConfig` does **not** stop scroll-linked values. For people who prefer less motion, check `useReducedMotion()` and use `["0%", "0%"]`. Parallax can make some people feel sick.
task: Add a sun between the sky and the hills, with its own speed.
::end

## 2. Scroll-linked animation
::ex adv/scroll-linked 460 full
build: A small frame that grows to fill the screen as you scroll.
use: Videos, product photos, and big moments.
props:
- The section is `250vh` tall. The extra 150vh is the scroll distance.
- The child is `sticky top-0 h-screen`, so it stays while the section passes.
- `[0, 0.7]` finishes the growth early, so there is time to read.
how: This is the **sticky pattern**. Tall parent, sticky child, and `useScroll` on the parent. You will use it for almost every big scroll effect.
custom: A taller section makes the effect slower. Change `scale` to `rotate` or `x` for a new effect.
mistake: `overflow-hidden` on a parent of the sticky element. Sticky then stops working. Use `overflow-clip` if you must cut something.
task: Fade in a second line of text after the first one.
::end

## 3. Scroll progress indicator
::ex adv/scroll-progress 380 full
build: A bar at the top that shows how much of the page is read.
use: Long articles, guides, and documents.
props:
- `scaleX` uses `scrollYProgress` directly, because both go from 0 to 1.
- `useSpring` makes the steps of a mouse wheel smooth.
- `origin-left` makes it grow from the left.
how: `useScroll()` with no target follows the whole page. The bar has full width all the time. Only its scale changes.
custom: Make a circle with an SVG: `<motion.circle style={{ pathLength: scrollYProgress }} />`. For one article, pass a `target`.
mistake: Animating `width`. Also do not show the bar on short pages, where it has no use.
task: Make the circle version in the bottom right corner.
::end

## 4. Horizontal scrolling section
::ex adv/horizontal-scroll 460 full
build: Cards that move sideways while the user scrolls down.
use: A few projects or steps in order. Four to six items are enough.
props:
- `distance` is the track width minus the screen width.
- The section height is `100vh + distance`, so one pixel down is one pixel sideways.
- `ResizeObserver` measures again when the screen changes.
how: It is the sticky pattern again. We measure in place of guessing a number like `-75%`, so any number of cards ends in the right place.
custom: Multiply the height by 1.5 for a slower move. On phones, a normal row with `overflow-x-auto snap-x` is often better.
mistake: Links inside the track. If a keyboard user moves to a card that is off the screen, the page may not follow. Test with Tab. Also do not put a very long list here.
task: Add a progress bar under the cards that uses the same `scrollYProgress`.
::end

## 5. Image mask and reveal
::ex adv/image-mask 460 full
build: A small round window that opens until the image fills the screen.
use: A change from one mood to another, or the start of a story.
props:
- `circle(12% at 50% 50%)` is a size and a center.
- 75% is enough to cover the corners.
how: `useTransform` can mix two texts if they have the same form. It changes 12 to 75 and keeps the other parts.
custom: Use `inset(30% round 40px)` for a rounded box. Move the center to the place of a button.
mistake: Mixing `circle()` with `inset()`. The two sides must use the same shape.
task: Start the circle from the bottom left corner. How big must it get? (About 142%.)
::end

## 6. Split text with stagger
::ex adv/split-text 220
build: A headline whose letters arrive one by one.
use: One short headline. Up to about 30 letters.
props:
- `Array.from(word)` splits the word into letters. It is safer than `split("")` for emoji.
- Each word is `inline-flex`, so a line never breaks in the middle of a word.
- `stagger(0.025)` is very short because there are many letters.
how: The parent sends the name `show` through the normal spans to all motion letters. Screen readers get one hidden full sentence, because the letters are `aria-hidden`.
custom: For words, make each word a `motion.span` and use `stagger(0.06)`. This is calmer and good for longer text.
mistake: Splitting a full paragraph. It makes hundreds of elements and is hard to read. Also, some languages join their letters, like Arabic. Split those by word only.
task: Make the word version and compare. Which one is easier to read?
::end

## 7. Shared element transition
::ex adv/shared-element 440 full
build: A small picture that grows into a detail view and goes back.
use: Galleries, product grids, and app cards.
props:
- The small and the big picture have the same `layoutId`.
- `borderRadius` is in `style`, so the corners stay round while it grows.
- The text fades in 0.2 seconds later.
how: Motion measures the small picture and the big one. Then it moves the big one from the small place to its own place. On exit it does the opposite.
custom: Give the title a `layoutId` too. Use `layout="position"` for text.
mistake: An `overflow-hidden` parent that cuts the picture on its way. A real page also needs a focus trap. See the [portfolio project](11-project-portfolio.html), which uses a real dialog.
task: Add a card title that also travels to the detail view.
::end

## 8. Many elements in one sequence
::ex adv/orchestration 320
build: A report card that builds itself: panel, title, bars, and then the badge.
use: Product pictures on a landing page, empty states, and intros.
props:
- A list of steps is a **timeline**. Each step is `[element, values, options]`.
- `at: "-0.3"` starts 0.3 seconds before the last step ends.
- `[0, 1]` gives both the start and the end value.
how: By default, each step waits for the step before it. `at` lets them overlap. You can also write `at: 0.5` for an exact time, or `at: "<"` to start together with the last step.
custom: Change the whole speed in one place: `controls.speed = 0.5`. Slow motion is also a good way to find problems.
mistake: No overlap. The sequence then feels like a slow list. Also set the start look in CSS, or the user sees the finished card for a moment first.
task: Add a small line of text that appears together with the badge. Use `at: "<"`.
::end

## 9. Interactive cursor
::ex adv/cursor 360 full
build: A dot that follows the mouse and becomes a "View" label over a project.
use: Portfolios and agency sites. Not for shops, forms, or tools.
props:
- Outer element: position, from springs. Inner element: size, from variants.
- `pointer-events-none` lets clicks go through.
- `event.pointerType !== "mouse"` skips touch.
how: The position changes many times a second, so it lives in motion values. The state changes only sometimes, so `useState` is fine for it.
custom: Change the label with a data attribute, like "Play" or "Drag".
mistake: Hiding the real cursor. The custom one is always a little late and makes clicking harder. Keep the real one.
task: Add a third state for text links, where the dot becomes a thin ring.
::end

## 10. Magnetic button
::ex adv/magnetic 220
build: A button that moves a little toward the pointer.
use: One main button on a playful page.
props:
- `strength = 0.35` means the button moves 35% of the pointer distance.
- The label moves a little more than the button. This adds depth.
- `mass: 0.4` makes it light and quick.
how: We measure from the center of the outer box to the pointer. The outer box never moves, so the measure is stable. `useSpring` brings the button back softly.
custom: More padding on the outer box means the button reacts from farther away.
mistake: Measuring the moving button. It moves, so the measure changes, so it moves again, and it shakes. Also do not use it on small buttons that are close together.
task: Make a round icon button with a strength of 0.5.
::end

## 11. Animated hero
::ex adv/hero 520 full
build: A full hero with a clear order: headline, text, button, picture.
use: The top of a landing page.
props:
- `custom={0.5}` is the start time. All the timing can be read in one column.
- The headline uses a mask. The others use a small lift.
- The picture is the slowest and the last.
how: `variants` can be functions. Each element sends its own `custom` time. Everything is finished after 1.8 seconds, but the headline can be read much sooner.
custom: For an app, cut all times in half. For a brand page, make the picture the first thing.
mistake: Hiding the hero until all JavaScript is ready. The headline is often the biggest thing on the screen, and a long delay makes the page feel slow. Keep the first delay near zero.
task: Write the timeline as bars on paper. Then move the button 0.1 seconds earlier.
::end

## 12. Smooth section transitions
::ex adv/section-transition 460 full
build: Full-screen sections that slide over each other like cards. The old one steps back.
use: Three to five big ideas in order.
props:
- Every section is `sticky top-0`. The next one covers it.
- `progress` comes from the parent. Each section uses its own part of it.
- The old section goes to `scale: 0.88` and gets darker.
how: With three sections there are two changes. So section 0 uses progress 0 to 0.5, and section 1 uses 0.5 to 1. The last one does not shrink.
custom: Remove the scale and only change the opacity for a calmer look.
mistake: Measuring the sticky element itself. It stops moving on the screen, so its numbers are wrong. Measure the parent. Also make sure the content fits into one small phone screen, or it will be covered before it can be read.
task: Add a fourth section. You should only need to change the array.
::end
