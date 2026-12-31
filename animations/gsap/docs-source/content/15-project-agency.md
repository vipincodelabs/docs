---
title: Project 3: Creative agency website
lead: Big type, a color curtain, a pinned statement, and a sideways gallery.
group: Projects
---
## What we build

A loud site for a creative agency. It has two colors, very big letters, and strong scroll moments.

::demo projects/agency 620 full

## The motion plan

| Part | Motion | Reason |
|---|---|---|
| Curtain | One color lifts away | A mood in less than a second |
| Hero | Two words move apart with scroll | The words open the page |
| Statement | Pinned, words light up | Slows the reader down |
| Work | Scroll moves sideways | Like walking past posters |
| Services | Simple reveal | A rest |
| Ending | Giant headline | A clear end |

Loud and quiet take turns.

## Step 1: The curtain and the hero

::region projects/agency intro

- `.set(".curtain", { autoAlpha: 1 })` shows the curtain only when the animation runs. With reduced motion you never see it.
- The words start 0.45 seconds before the curtain is gone.
- `.left` and `.right` move with scroll. `.word` does the entrance. **Two movements, two elements.** If one element did both, the two tweens would fight.

## Step 2: The statement

::region projects/agency statement

Split into words, then one tween with a stagger. The pin holds the section for 1200px. The animation is returned from `onSplit`, so SplitText can clean it up.

## Step 3: The sideways gallery

::region projects/agency work

Each poster starts at 80% and a little turned. It becomes straight when it reaches the middle. `containerAnimation` makes this possible.

`Math.max(0, …)` helps on very wide screens, where all posters already fit.

## Complete code

::full projects/agency
::full projects/motion-kit

## Check it well

- Try a mouse wheel, a touch pad, and a finger.
- Resize the window in the middle of the gallery.
- On a phone, the posters are in a normal column.

## Make it yours

::qa The gallery is too fast. => Use `end: () => "+=" + distance() * 1.5`.
::qa Add a "Drag" label that follows the mouse over the gallery. => Use the cursor from [chapter 8](08-advanced-animations.html#11-cursor) and put `data-cursor="Drag"` on the section.
