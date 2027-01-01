---
title: Project 3: Modern agency website
lead: A bold site where scroll drives the story, from a curtain to a sideways gallery.
group: Projects
---
## What we build

A loud, simple site for a creative agency. It uses few colors, big type, and four different scroll moments.

::demo projects/agency 620 full

## The motion plan

| Part | Motion | Reason |
|---|---|---|
| Curtain | One color lifts away | Sets the mood in less than a second |
| Hero | Two lines move apart with scroll | The words open the page |
| Statement | Words light up | Slows the reader down |
| Work | Scroll moves sideways | Feels like walking past posters |
| Services | Simple reveal | A rest after the big moment |
| Footer | Content settles into place | A clear ending |

Loud and quiet parts take turns. If all parts were loud, none of them would be special.

## Step 1: The curtain

::region projects/agency intro

It has `pointer-events-none`, so the user can click at once. It does not wait for anything. A fake loading screen only makes people wait.

## Step 2: The hero

::region projects/agency hero

The outer `motion.span` moves with the scroll. The lines inside do the entrance. The entrance starts at 0.5 seconds, while the curtain is still leaving. This overlap joins the two into one movement.

## Step 3: The statement

::region projects/agency statement

Each word gets its own small part of the scroll. `start` is its place, and `0.12` is how long it takes. The parts overlap, so about two words are changing at one time. We multiply by `0.85` so the last word is ready before the section ends.

## Step 4: The sideways gallery

::region projects/agency work

This is the pattern from [chapter 6](06-advanced-animations.html#4-horizontal-scrolling-section). `Math.max(0, …)` helps on very wide screens, where all cards already fit.

## Step 5: The footer

::region projects/agency footer

The offset `["start end", "end end"]` runs from the first moment you see the footer until you reach its bottom. The content moves from `-40%` to `0%`, so the page seems to lift off it.

## Complete code

::full projects/agency
::full projects/motion-kit

## Check it well

- Go through it with a mouse wheel, a touch pad, and a finger.
- Turn on reduced motion. The hero and footer should be still, and the text must be readable.
- Change the window size in the middle of the gallery.

## Make it yours

::qa The gallery feels too fast. What do you change? => Make the section taller: `calc(100vh + ${distance * 1.5}px)`. The same movement now needs more scroll.
::qa Add a custom cursor that says "Open" over the work cards. => Use the cursor from chapter 6 and add `data-cursor="view"` to each card. Skip it for touch.
