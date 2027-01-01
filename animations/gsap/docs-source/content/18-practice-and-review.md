---
title: Practice plan and final check
lead: A six-week plan, tasks, a debugging list, and a test for yourself.
group: Finish
---
## How to learn each topic

1. **Look.** Play the demo three times. Say out loud what moves, and in what order.
2. **Guess.** Which values change? Which ease?
3. **Read** the code and find the line for each movement.
4. **Break it.** Remove one line. What happens?
5. **Change it.** Make a calm version and a loud version.
6. **Build it alone.** Close this page and write it from memory.
7. **Explain it** in three simple sentences.

Go on when you can change it, not when you copied it.

## A six-week plan

| Week | Study | Build |
|---|---|---|
| 1 | Chapters 1 to 3 | A timeline with five parts and buttons to control it |
| 2 | Chapters 4 and 5 | All eight basic animations, from memory |
| 3 | Chapter 6 | A small page with a mobile menu, a dialog, and a report card |
| 4 | Chapter 7 | Reveal, pin, and a horizontal section, each with markers |
| 5 | Chapters 8 to 10 | Your own kit in a Next.js project |
| 6 | Chapters 11 and 12, and the projects | One project with your own idea |

One hour each day is enough. Take more time when you need it.

## How professionals work

1. **Words.** What should the user feel or understand here?
2. **Plan.** A table: part, motion, reason.
3. **Finished design first.** Build the page with no animation.
4. **Gray boxes.** Test the movement with simple shapes.
5. **Timing.** Play it at 0.2 speed, then at normal speed. Change numbers for a long time. This is the real work.
6. **Remove.** Take away one third of the effects.
7. **Check.** Phone, keyboard, reduced motion, resize, back button.

## Nothing moves? A debugging list

1. Look at the console. "GSAP target not found" means a wrong class name or a wrong `scope`.
2. Is the plugin registered? "Invalid property" or "Missing plugin" means no.
3. Is `"use client"` at the top of the file?
4. Does another tween, or a CSS `transition`, change the same value?
5. Scroll problem? Turn on `markers: true`.
6. Look at the element in DevTools. Does its `style` change? If yes, the animation works, and something hides it.
7. Remove code until it works. Then add it back, line by line.

## Practice tasks

**Easy**

- A tooltip that fades in 0.15 seconds.
- A menu icon that becomes a cross.
- Three cards that rise with a stagger.

**Medium**

- An accordion where only one part is open.
- A page loader that counts to 100 and then opens the page.
- A slider with SplitText for the titles.

**Hard**

- A pinned section where a phone shows a new screen for each text.
- A project card that opens to full screen with Flip.
- A copy of one animation from a site you like. Write the plan first.

## Test yourself

::qa What is the difference between a tween and a timeline? => A tween is one change. A timeline holds many tweens and knows when each one starts.
::qa What do "<" and "-=0.3" mean? => `"<"`: at the start of the last added tween. `"-=0.3"`: 0.3 seconds before the end of the timeline.
::qa Say start: "top 80%" in simple words. => When the top of the element meets the line at 80% of the screen height.
::qa When does duration not mean seconds? => In a scrubbed animation. There it is a share of the scroll distance.
::qa Why useGSAP and not useEffect? => It cleans up everything by itself, works with Strict Mode, has a scope, and runs before the paint.
::qa What does contextSafe do? => It adds animations from later events, like clicks, to the cleanup and the scope.
::qa When do you call ScrollTrigger.refresh()? => After the height of the page changed because of your code.
::qa What replaced ScrollTrigger.matchMedia()? => `gsap.matchMedia()`.
::qa Do you need a paid account for SplitText? => No. All plugins are free since version 3.13.
::qa When should you not animate? => When the user must read, compare, or decide, or when you cannot say why it moves.

## Can you do it?

- I can place any tween in a timeline with the position parameter.
- I can calculate a scroll start position on paper.
- I can build a pinned story and a horizontal section.
- I can use GSAP in Next.js with small Client Components.
- I have my own kit with times, eases, and `Reveal`.
- I can find out why an animation is slow.
- I respect reduced motion on every page.
- I can look at a good website and write down how its animation works.

## Next steps

- [Official GSAP docs](https://gsap.com/docs/v3/). Look there first when something is different from this course.
- [GSAP cheat sheet](https://gsap.com/cheatsheet/) for quick answers.
- [useGSAP and React guide](https://gsap.com/resources/React/).
- [GSAP forum](https://gsap.com/community/). Put a small example in your question, and people can help you quickly.
- Build one small thing each week and keep the best ones on one page.
