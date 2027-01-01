---
title: Advanced animations
lead: Fifteen bigger effects: scroll stories, galleries, SVG, cursors, and full pages.
group: Scroll
---
::note Scroll effects need space. Use **Open full page** on a demo.

## 1. Scroll reveal
::ex adv/scroll-reveal 460 full
build: Rows where the picture opens and the words follow.
use: Feature sections and stories.
props:
- `once: true` removes the trigger after it has played.
- `q(".words > *")` finds each child of the words of **this** row.
- `clipPath` opens the picture from the bottom.
how: Each row has its own timeline and its own trigger. The words start 0.6 seconds before the picture is finished.
custom: Let every second row open from another side: `i % 2 ? "inset(0% 100% 0% 0%)" : ...`.
mistake: Using `from()` with `clipPath`. The browser shortens `inset(0% 0% 0% 0%)` to `inset(0%)`, and GSAP then finds a different number of values. The shape opens crooked. Use `fromTo()` and write both shapes in full. Also do not animate the trigger itself with a big `y`. The start position is then wrong. Here the row stays still, and only its children move.
task: Add a thin line that grows between the rows.
::end

## 2. Parallax
::ex adv/parallax 460 full
build: A landscape with four layers at different speeds.
use: One hero or one special section.
props:
- `data-depth` keeps the speed in the HTML, so you can change it without touching the code.
- `end: "bottom top"` ends when the hero has left the screen.
- `scrub: true` ties it to the scroll.
how: The page goes up. A layer that moves down by 70% at the same time looks almost still, so it looks far away.
custom: Use smaller numbers for a calmer page. Text should move only a little.
mistake: Movement for people who do not want it. Parallax can make some people feel sick, so we use `prefers-reduced-motion`.
task: Add a bird that also moves sideways with `xPercent`.
::end

## 3. Horizontal gallery
::ex adv/horizontal-gallery 480 full
build: Pictures that move sideways, with a progress line and a small parallax inside each frame.
use: Four to eight projects or photos.
props:
- `distance()` is a function, so it is always up to date.
- `containerAnimation: slide` lets each picture know when it crosses the screen.
- `scale-x-130` makes the picture wider than the frame, so no empty edge appears.
how: One tween moves the track. The picture inside each frame moves from -12% to 12% while the frame travels from right to left.
custom: `end: () => "+=" + distance() * 1.5` makes it slower.
mistake: Forcing this on phones. Here, a phone gets a normal row that you swipe, which is easier.
task: Show the number of the current picture, like 2 / 5.
::end

## 4. Pinned section
::ex adv/pinned 480 full
build: Text scrolls on the left. A picture stays on the right and changes.
use: Product features, one by one.
props:
- `pin: ".screen"` pins something that is **not** the trigger.
- `pinSpacing: false`, because the text column already gives the height.
- `onToggle` runs when a text enters or leaves the middle of the screen.
how: The picture does not follow the scroll exactly. It plays a short 0.5 second tween when the text changes.
custom: Swap real screenshots by fading `autoAlpha`.
mistake: Pinning when `position: sticky` in CSS is enough. For a simple column like this, `sticky top-0` also works and needs no JavaScript. Use pin when you also need a timeline.
task: Add a fourth point and check that nothing else must change.
::end

## 5. Scroll story
::ex adv/storytelling 480 full
build: A harbor from night to day, in three scenes.
use: The story of a brand, a product, or a place.
props:
- Labels mark the finished scenes: `night`, `morning`, `day`.
- `snap: { snapTo: "labels" }` stops at a finished scene.
- `gsap.set()` hides the later texts before the first paint.
how: The section is pinned for 2400px. In each step the old text leaves, the sky changes, and the new text comes. `"+=0.3"` gives a rest between scenes.
custom: More scroll distance makes it calmer. About 800px for one scene is a good start.
mistake: Too many scenes. After four or five, people want to go on. Also, put the full story in the HTML, so that search engines and screen readers get it.
task: Add a last scene in the evening with an orange sky.
::end

## 6. Text that lights up
::ex adv/text-reveal 460 full
build: Words become dark one after the other while you scroll.
use: One important statement.
props:
- `type: "words"` splits only words. The lines still break normally.
- `opacity: 0.15` keeps the words visible as a hint.
- `stagger: 0.1` with scrub gives each word its share of the scroll.
how: All words are in one tween. The scroll position decides how many are finished.
custom: Use `split.chars` for a finer effect, but only for short texts.
mistake: Starting at `opacity: 0`. The reader sees an empty page and thinks that it is broken.
task: Change the `color` in place of the opacity.
::end

## 7. Character by character
::ex adv/characters 280
build: Letters fly in from above and below and jump into place.
use: One word or a short title on a playful page.
props:
- `"random([-120, 120])"` chooses one value from a list.
- `"random(-25, 25)"` chooses any number between two.
- `split.revert()` at the end puts the normal text back.
how: `from: "center"` starts with the middle letters, and the word opens to both sides.
custom: Remove the rotation and use only `yPercent: 100` for a serious site.
mistake: Splitting a language with joined letters, like Arabic, into characters. The letters lose their connection. Split words there.
task: Play it when the pointer enters the word.
::end

## 8. Image transition
::ex adv/image-transition 370
build: The next picture wipes over the old one, in the right direction.
use: Sliders and product pictures.
props:
- `gsap.utils.wrap(0, 3, index)` goes from the last to the first.
- `clipPath` opens the new picture.
- The old picture moves a little to the other side.
how: Three movements start together: the window opens, the new picture settles, and the old one steps back. Together they give depth.
custom: Use a `circle()` that starts at the button.
mistake: Letting the user click during the change. We check `isTweening`. Do not make the change longer than one second.
task: Add swipe with Observer.
::end

## 9. SVG animation
::ex adv/svg-animation 350
build: A flower that grows from its pot and moves in the wind.
use: Drawings, icons, and empty pages.
props:
- `transformOrigin` works in percent of the **part**.
- `svgOrigin: "100 190"` is a point in the **whole** SVG. The plant swings around the top of the pot.
- `(i) => ...` gives the left and right leaf a different fixed point.
how: The parts grow from bottom to top, like a real plant. The wind starts when the flower is finished.
custom: Change the back ease from 1.7 to 3 for a cartoon look.
mistake: One flat SVG from a design tool. Ask for groups with clear names, or add your own class names.
task: Add a sun that turns slowly behind the flower.
::end

## 10. SVG path drawing
::ex adv/svg-draw 480 full
build: A path that draws itself while a dot walks on it.
use: A timeline, a route, or "how it works".
props:
- `drawSVG: "0%"` starts with no line.
- `motionPath` moves the dot on the same path.
- Position `0` starts both at the beginning.
how: The line and the dot have the same duration and `ease: "none"`, so they always stay together. The circles pop when the line reaches them.
custom: Put the text next to each circle, and fade it in with the same timing.
mistake: Different eases for the line and the dot. Then the dot leaves its line.
task: Let the dot become bigger at each stop.
::end

## 11. Cursor
::ex adv/cursor 360 full
build: A round label that follows the mouse and changes its word.
use: Portfolios and agency sites. Not for shops or tools.
props:
- `gsap.quickTo()` keeps one tween and only changes its end. It is much faster than a new `gsap.to()` on each move.
- `overwrite: "auto"` does not touch the `x` and `y` tweens.
- `pointer-events-none` lets the click go through.
how: There is no timeline. The pointer gives a new goal many times each second, and `quickTo` always travels to the newest one.
custom: A duration of 0.2 feels tight. 0.8 feels heavy.
mistake: Hiding the real cursor. The custom one is always a little late, so clicking becomes harder.
task: Make the circle smaller while the mouse button is down.
::end

## 12. Magnetic button
::ex adv/magnetic 230
build: A button that is pulled toward the pointer.
use: One important button.
props:
- `elastic.out(1, 0.4)` gives the soft swing back.
- We multiply by `0.35`, so the button follows only a part of the way.
how: We measure from the center of the **outer** box to the pointer. On leave, both values go to 0.
custom: More padding on the outer box means that it reacts from farther away.
mistake: Measuring the button that moves. The measure changes all the time and the button shakes.
task: Move the text inside a little more than the button itself.
::end

## 13. Interactive product
::ex adv/product 440
build: A lamp that you can color and switch on.
use: Product pages.
props:
- `fill` can be animated on SVG parts.
- `svgOrigin` lets the lamp swing from the top of its cable.
- Two `useGSAP` calls: one for the color, one for the light.
how: State says what is true: `finish` and `on`. Each hook listens to its own state and moves the parts to the new look.
custom: Use real photos and fade between them.
mistake: Color as the only information. Always write the name of the color on the button.
task: Add a second lamp size. Which transform will you use?
::end

## 14. Section transitions
::ex adv/section-transition 460 full
build: Each section stays and gets darker while the next one slides over it.
use: Three to five big sections with little text.
props:
- `pinSpacing: false` lets the next section slide over.
- `endTrigger` ends the pin when the **next** panel reaches the top.
- We scale the **child**, not the pinned panel.
how: The loop makes one trigger for each panel, but not for the last one, because nothing covers it.
custom: Add `rotation: 2` or a `borderRadius` to the child.
mistake: No `z-index`. A pinned panel gets `position: fixed` and is painted **over** the next one, so each panel has a higher `zIndex` than the one before. Also avoid sections that are taller than the screen. The pin starts at the top, so the user never sees the lower part. On phones, turn the pin off for long content.
task: Turn this effect on only for screens wider than 768px.
::end

## 15. Many sections together
::ex adv/multi-section 480 full
build: A small page with an entrance, a pinned card stack, and an ending.
use: This is the plan for a complete landing page.
props:
- One function for each section: `intro()`, `steps()`, `ending()`.
- `useGSAP` runs them in the order of the page.
- The class names are found only inside `scope`.
how: Each section has its own trigger. They do not know about each other. Only the order matters, because the pin in `steps()` makes the page longer.
custom: Remove one function call to turn off one section while you work.
mistake: One giant timeline for the full page. It is very hard to change. Use one timeline for each section.
task: Add a section between the steps and the ending. Put its function in the right place.
::end
