---
title: Project 1: Animated portfolio
lead: A personal site where the project picture grows into its own page.
group: Projects
---
## What we build

A one-page portfolio with a masked headline, a menu that knows where you are, a work grid, and a magnetic contact button.

::demo projects/portfolio 620 full

## The motion plan

| Part | Motion | Reason |
|---|---|---|
| Hero | Lines rise from a mask | The first words are the most important |
| Menu | A pill moves between sections | Shows where you are |
| Work grid | Small lift, one by one | Leads the eye through the projects |
| Project | The picture grows with `layoutId` | You always know which project you opened |
| Contact | A magnetic button | One playful moment at the end |

Everything else stays still.

## Step 1: Make the motion kit

All five projects share one file, `motion-kit.tsx`. Start with the numbers:

::region projects/motion-kit tokens

Next, a parent and child that reveal things in order:

::region projects/motion-kit group

And the headline lines. Read the comment about the clipped text. It is a mistake that is easy to make:

::region projects/motion-kit lines

::full projects/motion-kit

## Step 2: The hero

::region projects/portfolio hero

The headline starts at 0.1 seconds. The text starts at 0.55, when the headline is almost done. The headline uses `clamp()`, so it fits every screen with no extra code.

## Step 3: A menu that follows the page

::region projects/portfolio header

The `rootMargin` of `-50%` at the top and bottom leaves one thin line in the middle of the screen. Only one section can touch this line, so there is only one active link.

## Step 4: The work grid

::region projects/portfolio work

`Group` and `Item` come from the kit. The only new thing is `layoutId={`art-${project.id}`}` on the picture. Each project has its own id.

## Step 5: The project view

::region projects/portfolio sheet

- The big picture has the same `layoutId`, so it grows from the small one.
- The real `<dialog>` keeps keyboard focus inside.
- The text waits 0.25 seconds, so it does not run against the moving picture.
- When it closes, focus goes back to the card you clicked.

## Step 6: The magnetic button

::region projects/portfolio magnetic

It is the same idea as in [chapter 6](06-advanced-animations.html#10-magnetic-button). The extra `p-6` makes the active area bigger, and `-m-6` stops it from moving the layout.

## Complete code

::full projects/portfolio

## Move it to Next.js

1. Put the kit in `components/motion/` and add `"use client"`.
2. Make one file for each section.
3. Keep `app/page.tsx` as a Server Component that only puts the sections in order.
4. Change the color boxes to `next/image`. Give the image wrapper the `layoutId`.

## Make it yours

::qa Add a "next project" button to the project view. => Keep the index of the open project in state, not the object. The button sets the next index. Because the key changes, AnimatePresence changes the view.
::qa The site is for a children's book artist. What do you change in the motion? => Use softer springs with some bounce, bigger movement on hover, and maybe a small turn on the cards.
