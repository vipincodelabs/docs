---
title: Project 2: Premium SaaS landing page
lead: A product page where motion explains the product and never gets in the way of the button.
group: Projects
---
## What we build

A landing page for an invoice tool. It has a smart header, a hero with a living product card, features, prices, and questions.

::demo projects/saas 620 full

## The motion plan

| Part | Motion | Reason |
|---|---|---|
| Header | Hides when you go down, shows when you go up | More space to read, but always near |
| Hero text | Very small and quick | The visitor must understand fast |
| Product card | Rises, then the rows arrive | Shows "money is coming in" |
| Features | One small stagger | Order, nothing more |
| Price | Only the number rolls | Easy to compare |
| Questions | Height opens | You see where the answer comes from |

## Step 1: The smart header

::region projects/saas nav

`getPrevious()` gives the last scroll position. If the new number is bigger, the user goes down. React skips the render when `hidden` stays the same. If someone uses the Tab key, `onFocusCapture` brings the header back.

## Step 2: The hero

::region projects/saas hero

There are **two** motion elements around the product card. The outer one follows the scroll. The inner one does the entrance. If both were on one element, they would both want to control `y`.

The scroll part uses `useScrollMove` from the kit. It stays still for people who prefer reduced motion:

::region projects/motion-kit scroll

The number uses the counter from the kit:

::region projects/motion-kit counter

## Step 3: The features

::region projects/saas features

The four boxes have two sizes: wide and normal. The layout makes it interesting, so the motion can be simple.

## Step 4: The prices

::region projects/saas pricing

- `layoutId="billing"` moves the white pill.
- `key={plan[billing]}` changes when the price changes. AnimatePresence then rolls the old number out and the new number in.
- `mode="popLayout"` lets both numbers move at the same time.
- `overflow-hidden` on the line is the window for the numbers.

## Step 5: The questions

::region projects/saas faq

## Complete code

::full projects/saas
::full projects/motion-kit

## Before you launch

- The headline and the main button work before any animation ends.
- Check the main image or card in a speed test. Do not delay the biggest thing on the screen.
- Check that the header does not cover a section when you click a menu link. Use `scroll-mt-20` on the sections.

## Make it yours

::qa Add a third plan called "Company". => Add one object to `plans` and change the grid to `sm:grid-cols-3`. The motion works with no change.
::qa Make the invoice state change from "Sent" to "Paid" after three seconds. => Keep the state in `useState`, set a timer in `useEffect` with cleanup, and use AnimatePresence with `key={state}` for the label.
