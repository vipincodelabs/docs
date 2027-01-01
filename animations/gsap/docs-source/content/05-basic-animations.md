---
title: Basic animations
lead: Eight small animations that you will use on every website.
group: Practical examples
---
::note **How to study.** Play the demo, read the code, and change one number. Then do the task before you go on.

## 1. Fade in and fade out
::ex basic/fade 220
build: A message that appears and goes away softly.
use: Messages, tooltips, and small changes.
props:
- `autoAlpha` changes `opacity` and `visibility` together.
- `overwrite: true` stops the old fade when you click quickly.
- `contextSafe` makes sure that React can clean up animations from click handlers.
how: There is no timeline. Each click makes one tween from the current look to the new one.
custom: Add `y: 0` to fade in and `y: 10` to fade out for a small lift.
mistake: Using only `opacity: 0`. The message is invisible, but a screen reader still reads it and links in it still work. Use `autoAlpha`.
task: Make the message disappear by itself after 3 seconds. Hint: `delay`.
::end

## 2. Slide
::ex basic/slide 300
build: A panel that comes in from any side.
use: Side panels, messages, and slides.
props:
- `xPercent: -100` means "one full width to the left".
- `overflow-hidden` on the parent hides the panel outside the frame.
how: `fromTo()` always starts at the same side, so you can click again and again.
custom: Use `power3.inOut` for a heavier feeling. Use `yPercent: 30` with `opacity` for a small slide.
mistake: Pixels like `x: -320`. They are wrong when the panel changes size. Percent is always right.
task: Add a button that slides the panel out to the right.
::end

## 3. Scale
::ex basic/scale 180
build: A heart that jumps when you save something.
use: Like buttons, badges, and small rewards.
props:
- `elastic.out(1, 0.4)`: the first number is the strength, the second is the speed of the swing. A smaller second number swings more.
- `transformOrigin: "50% 50%"` lets the SVG grow from its middle.
- `revertOnUpdate: true` cleans up before the hook runs again.
how: React changes `liked`. Then `useGSAP` runs and plays the tween.
custom: Use `back.out(3)` for one jump without a long swing.
mistake: Scaling a whole card with text to 1.5. The text becomes unclear. Small changes from 0.95 to 1.05 are enough for big elements.
task: Make the heart shrink a little when the user removes the save.
::end

## 4. Rotate
::ex basic/rotate 180
build: A loading ring and an arrow that turns.
use: Loading signs, accordions, and settings icons.
props:
- `ease: "none"` keeps the ring at one speed.
- `repeat: -1` never stops. `useGSAP` stops it when the component leaves.
- `rotation: open ? 180 : 0` follows the state.
how: The two animations have different reasons, so they have two `useGSAP` calls. The ring runs once. The arrow runs when `open` changes.
custom: `rotation: "+=360"` adds one more turn each time.
mistake: An ease on an endless spin. It slows down on each turn and looks broken.
task: Make a plus sign that becomes a cross. Turn it by 45 degrees.
::end

## 5. Image zoom
::ex basic/image 330
build: A picture that settles into its frame.
use: The main picture of a page, or a blog cover.
props:
- The outer frame has `overflow-hidden`. It never changes its size.
- `scale: 1.35` starts bigger, and the picture shrinks to normal.
- `"<"` starts both together.
how: Both tweens take 1.2 seconds. The frame rises while the picture shrinks. The two movements give depth.
custom: Start at 1.1 for a calm look. Add `rotation: 3` for a playful look.
mistake: Starting **smaller** than 1. Then you see empty corners in the frame.
task: Add a caption that appears 0.4 seconds after the start.
::end

## 6. Text
::ex basic/text 220
build: Two lines that rise from behind a mask.
use: Headlines.
props:
- Each line sits in a `span` with `overflow-hidden`. This is the mask.
- `yPercent: 110` puts the text just below its own mask.
- `pb-2` leaves room for letters like g and y.
how: One tween moves both lines. The stagger of 0.12 seconds makes the order.
custom: Add `rotation: 4` and `transformOrigin: "left"` for more energy.
mistake: No room at the bottom of the mask. The tails of g, y, and p are cut off.
task: Use SplitText in place of the hand-made spans. Look at [chapter 6](06-intermediate-animations.html#1-staggered-text).
::end

## 7. Button
::ex basic/button 180
build: A button that fills with color and gets smaller when pressed.
use: Main buttons.
props:
- `paused: true` makes the timeline wait.
- `play()` on enter and `reverse()` on leave use the same timeline.
- `onFocus` and `onBlur` give keyboard users the same effect.
how: The fill and the arrow start together with `"<"`. If the pointer leaves early, the timeline turns around from where it is.
custom: Change `origin-left` to `origin-bottom` to fill from below.
mistake: A new tween on every enter **and** every leave without `overwrite`. Quick movements then create a mess. One paused timeline is simpler.
task: Make a second button where the text slides up and a copy comes from below.
::end

## 8. Card hover
::ex basic/card 340
build: A card that lifts, with a shadow and a small zoom.
use: Shops, blogs, and portfolios.
props:
- `root.current` is the card. Class names find only the parts inside it.
- The shadow is a separate layer. We change its `opacity`, not `boxShadow`.
how: Four tweens start together. One timeline holds them, so all of them go back together.
custom: `y: -4` for a serious site, `y: -12` for a playful one.
mistake: Important information that appears only on hover. Touch screens have no hover. Also, do not add a Tailwind `transition` class to these elements.
task: Give the text a small delay with the position `"<0.05"`.
::end
