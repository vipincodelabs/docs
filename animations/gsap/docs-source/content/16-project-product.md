---
title: Project 4: Interactive product page
lead: A speaker that opens while you scroll, and a color picker that changes the whole room.
group: Projects
---
## What we build

A page for a small speaker. The user looks inside with scroll and then plays with it.

::demo projects/product 620 full

## The motion plan

| Part | Motion | Reason |
|---|---|---|
| Title | One big word | Curiosity |
| Inside view | Pinned. The layers move apart and come back | Explains the quality |
| Colors | Product and background change together | Lets the user imagine it at home |
| Price | A calm headline | Decision |

First the user **watches**, and then the user **plays**.

## Step 1: The picture

::region projects/product picture

It is an SVG with four groups. Each group has a class name. Good names are half of the work. For a real product you can use transparent PNG or WebP pictures, one for each layer.

## Step 2: Open it with scroll

::region projects/product exploded

Read the timeline like a story:

1. The speaker gets smaller, and four layers move away, all together with `"<"`.
2. Three texts appear, one after the other.
3. A rest, to read.
4. The texts leave, and everything goes home to `0`.

The scroll is the clock, so the user can go back and look again.

## Step 3: Colors and sound

::region projects/product colors

- One state for the color, one state for the sound. Each has its own `useGSAP`.
- `revertOnUpdate: true` stops the endless movement when `playing` becomes `false`, and it also resets the size.
- We use the same `Speaker` two times. The `scope` keeps them apart: `.body` in this section is not the `.body` above.

## Complete code

::full projects/product
::full projects/motion-kit

## Check it well

- With reduced motion, the speaker stays closed and the three texts are visible.
- The buttons have names, not only colors.
- Click the colors very quickly. The last one must win.

## Make it yours

::qa The layers should move apart one after the other. => Replace the `"<"` positions with `"<0.2"`.
::qa Add a fourth color. => Add one line to `colors`. All the rest already works.
