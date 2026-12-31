---
title: Practice plan and final check
lead: A simple way to study, a list of tasks, and a test to see what you can do alone.
group: Finish
---
## How to learn each topic

1. **Look.** Play the demo three times. Say out loud what moves, and in what order.
2. **Guess.** Which values change? Is it a tween or a spring?
3. **Read.** Go through the code and find the line for each thing you saw.
4. **Break it.** Remove one prop. What happens? This teaches you why it is there.
5. **Change it.** Make a calm version and a bold version.
6. **Build it alone.** Close this page and write it from memory.
7. **Explain it.** If you can explain it in three simple sentences, go to the next topic.

Do not move on when you only copied the code. Move on when you can change it.

## A six-week plan

| Week | Study | Build |
|---|---|---|
| 1 | Chapters 1 and 2 | All eight basic animations, from memory |
| 2 | Chapter 3 | A tab bar, a sortable list, and a swipe card |
| 3 | Chapters 4 and 5 | A small page with a menu, a dialog, and an accordion |
| 4 | Chapters 6 and 7 | One hero in three styles: calm, bold, and fun |
| 5 | Chapters 8 and 9 | Your own motion kit in a Next.js project |
| 6 | Chapter 10 and the projects | One of the five projects with your own idea |

One hour a day is enough. If a week is not finished, take more time.

## Think like a professional

Before the code, answer these questions:

1. What must the user see, know, or do here?
2. What is the one leader on this screen?
3. What starts it: load, scroll, pointer, or state?
4. How does it look when it is finished? And without motion?
5. What happens if the user clicks again in the middle?
6. How does it work with touch, with a keyboard, and with reduced motion?

## Practice tasks

**Easy**

- A tooltip that fades in 0.15 seconds.
- A switch whose dot slides with `layout`.
- A menu icon that becomes a cross.

**Medium**

- An image slider with drag. Use `info.offset.x` and `info.velocity.x` to choose the next image.
- A toast list where the user can swipe a toast away.
- A form with three steps that moves forward and back in the right direction.

**Hard**

- A card stack like a dating app, with rotate and a throw.
- A sticky section where a phone picture changes with each paragraph.
- A copy of one animation from a site you like. Write the notes first.

## Test yourself

::qa Why does Motion not make React render on each frame? => It keeps the values outside React state and writes them to the page directly, or gives them to the browser's animation system.
::qa When do you need AnimatePresence? => When an element must animate before React removes it.
::qa What is the difference between layout and layoutId? => `layout` animates one element when its own place or size changes. `layoutId` connects two different elements, so they look like one that moves.
::qa Describe the sticky scroll pattern. => A tall parent, a child with `sticky top-0 h-screen`, and `useScroll` with the parent as target and the offset `["start start", "end end"]`.
::qa Where do you put "use client" in a page with data and one animated list? => In the small file of the animated list. The page stays a Server Component.
::qa What does MotionConfig reducedMotion="user" not cover? => Scroll-linked motion values, and animations that you start with the `animate()` function. Check those with `useReducedMotion()`.
::qa An animation is slow on phones. What are your first three steps? => Record it in the Performance panel with a slow CPU, look for layout and paint work, and change to transform and opacity or use fewer elements.
::qa When should you not animate? => When the user repeats the action all day, when they need to compare or read, when it makes them wait, or when you cannot say why it moves.

## Can you do it?

You are ready when you can say yes to these:

- I can explain `initial`, `animate`, `exit`, and `transition` to a friend.
- I can choose between a tween and a spring, and give a reason.
- I can build a hero sequence from a timeline on paper.
- I can build a scroll section with the sticky pattern.
- I have my own file with times, curves, and variants.
- I can add page transitions in Next.js and keep pages on the server.
- I can find out why an animation is not smooth.
- I can say no to an animation and explain why.

## Next steps

- Read the [official Motion for React docs](https://motion.dev/docs/react). Look there first when something is different from this course, because the library changes.
- Read the [upgrade guide](https://motion.dev/docs/react-upgrade-guide) before you move to a new major version.
- Build one small thing each week. Keep the best ones on one page. That page can become your portfolio.
