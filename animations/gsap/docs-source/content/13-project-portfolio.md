---
title: Project 1: Personal portfolio
lead: A calm site where the work is the star, with a picture that follows the mouse.
group: Projects
---
## What we build

A portfolio for a designer: a headline by lines, a list of projects with a moving preview, three short facts, and an ending.

::demo projects/portfolio 620 full

## The motion plan

Always write this table **before** the code.

| Part | Motion | Reason |
|---|---|---|
| Hero | Lines rise, then small facts | First the message, then the details |
| Shape | Moves slowly with scroll | A little depth |
| Work list | Rows rise, preview follows the mouse | Invites the user to look at the work |
| Facts | Simple reveal | Quiet |
| Ending | Headline by lines | The same language as the start |

**The language:** always up, `power3.out`, about one second.

## Step 1: The kit

All five projects use one small file with times, eases, `Reveal`, and `SplitHeading`. You saw it in [chapter 10](10-animation-architecture.html#a-reusable-component).

::region projects/motion-kit tokens

## Step 2: The hero

::region projects/portfolio hero

- The headline is a `SplitHeading`. The timeline handles only the small things around it.
- The facts start at `0.7` seconds, while the headline is still moving. This overlap joins them.
- The shape has its own tween with `scrub`. It is not in the timeline, because it has another clock: the scroll.

## Step 3: The work list

::region projects/portfolio work

This is the main moment. Three ideas work together:

1. **`quickTo`** moves the preview to the mouse, a little late.
2. **`.strip`** holds all pictures in a column. For project 2 it moves up by 200% of its height, so the pictures change like a film.
3. **`matchMedia("(hover: hover)")`** starts this only for a real mouse. On a phone, you see small pictures in the list.

The listeners are removed in the returned function. `matchMedia` calls it for us.

## Complete code

::full projects/portfolio
::full projects/motion-kit

## Check it well

- Move the mouse quickly from the first to the last row. The pictures must not get stuck.
- Use Tab. Can you see which project has the focus?
- Turn on reduced motion. The page must be complete.

## Make it yours

::qa The preview feels heavy. What do you change? => A shorter `duration` in `quickTo`, for example 0.25.
::qa Make the preview turn a little in the direction of the movement. => Add a third `quickTo` for `rotation`, and give it `gsap.utils.clamp(-12, 12, event.movementX)`. Set it back to 0 on leave.
