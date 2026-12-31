---
title: Project 5: Complete landing page
lead: Everything together: a smart menu, a hero that closes, stacked cards, and an accordion.
group: Projects
---
## What we build

A travel page with six sections. It uses timelines, ScrollTrigger, pin, SplitText, state, and refresh.

::demo projects/landing 640 full

## The motion plan

| Part | Motion | Reason |
|---|---|---|
| Menu | Hides down, shows up, with a reading line | More space, always near |
| Hero | Entrance, then the window closes with scroll | Leads into the page |
| Promise | Headline and facts | Quiet |
| Three days | Pinned cards that stack | One day at a time |
| Questions | Fast accordion | Help |
| Join | Big headline | Action |

## Step 1: The menu

::region projects/landing nav

- `self.direction` is `1` when the user goes down.
- One paused tween is played or reversed. We do not make a new tween on each scroll.
- `onFocus` brings the menu back for keyboard users. A focused link must never be hidden.
- `end: "max"` means the end of the page.

## Step 2: The hero

::region projects/landing hero

There are **two clocks**. The entrance uses time. The closing window uses scroll. They change different elements: `.hero-text` enters, but `.hero-copy` leaves. This is how you avoid two tweens on one value.

## Step 3: The stack of cards

::region projects/landing days

For each new card, two things happen together:

1. The card comes from below.
2. All older cards get a little smaller and move up a little, with `"-="`.

So you always see the edges of the old cards. The loop works for any number of days.

## Step 4: The questions

::region projects/landing questions

When an answer opens, the page becomes longer. All triggers below it are now wrong, so `onComplete` calls `ScrollTrigger.refresh()`. `inert` keeps the closed answer away from the keyboard and screen readers.

## Complete code

::full projects/landing
::full projects/motion-kit

## Move it into Next.js

1. Create the app: `npx create-next-app@latest`. Choose TypeScript, Tailwind, and the App Router.
2. Install: `npm install gsap @gsap/react`.
3. Copy `motion-kit.tsx` and the page into `components/`.
4. In `app/page.tsx`, import the page component and render it. The files already have `"use client"`.
5. Later, move text and data to Server Components, as in [chapter 9](09-gsap-with-nextjs.html#server-and-client-components).
6. Add the `gsap-hide` class to what animates at the start.

## Check it well

- Open a question, then scroll to the last section. Its headline must start at the right time.
- Press Tab from the bottom to the top. Does the menu come back?
- Use the list ["Before you publish"](12-performance-and-accessibility.html#before-you-publish).

## Make it yours

::qa The menu hides too early on short pages. => Change `start: 200` to a bigger number.
::qa Why is the questions part not animated with scrub? => The user wants an answer. Scroll control would make it slower.
