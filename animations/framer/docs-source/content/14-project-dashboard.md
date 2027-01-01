---
title: Project 4: Interactive dashboard
lead: A tool for daily work. Motion is fast here, and it always explains a change.
group: Projects
---
## What we build

An order dashboard with a sidebar that folds, live numbers, a chart with two ranges, a task list you can sort, and toasts.

::demo projects/dashboard 640 full

## The motion plan

A dashboard is not a landing page. People use it fifty times a day. So nothing waits, and nothing is there to impress.

| Part | Motion | Reason |
|---|---|---|
| Sidebar | Width changes in 0.3s | You see where the space goes |
| Range buttons | A pill slides | Shows what is chosen |
| Chart | Bars move to the new values | You can compare before and after |
| Tasks | A finished one leaves, the others close the gap | You see what changed |
| Toast | Comes in at the corner | Confirms, but does not block |

## Step 1: The sidebar

::region projects/dashboard sidebar

We animate `width` here, and that changes the layout. It is fine, because it happens only on a click and the page is small. The page next to it must follow, so a transform would not be enough.

When it is closed, the text is only see-through. The `aria-label` keeps the button name for screen readers.

## Step 2: The chart

::region projects/dashboard chart

- Each bar is always full height. We only move it down with `y`. A bar with the value 70 sits at `30%`. The window around it cuts the rest.
- Because `days[i]` is the key, a bar stays the same element when the range changes. So it moves from the old value to the new one, and does not start again from zero.
- `y` and `opacity` have different transitions. The hover must react at once, without the bar delay.
- The whole column reacts to the pointer and to the Tab key, and there is a table with the same numbers.

## Step 3: The task list

::region projects/dashboard tasks

`Reorder` gives us the drag and the closing of the gap. `AnimatePresence` lets the finished task slide out. In a real app, also add "move up" and "move down" buttons for people who cannot drag.

## Step 4: The toasts

::region projects/dashboard toasts

`mode="popLayout"` takes the leaving toast out of the layout, and `layout` moves the other toasts to their new places. `role="status"` makes screen readers read the message.

## Complete code

::full projects/dashboard
::full projects/motion-kit

## Rules for tools and dashboards

1. Most animations take 0.15 to 0.3 seconds.
2. Animate a **change**, not each page load.
3. Never move a thing that the user is about to click.
4. Do not count up numbers that refresh often. Change them at once and show a small color mark.

## Make it yours

::qa Add an "Undo" button to the toast. => Save the removed task and its index. The button puts it back into the list. The Reorder list animates by itself.
::qa Why does the chart not start from zero when you change the range? => The keys stay the same, so React keeps the elements. Only the target of `y` changes.
