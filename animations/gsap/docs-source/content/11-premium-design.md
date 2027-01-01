---
title: Premium animation design
lead: Decide what should move, why, and how much. This is what makes a site feel expensive.
group: Quality
---
## What makes it premium?

It is not the number of effects. Premium sites do three things:

1. **One idea.** All movement looks like it comes from one person.
2. **One star.** Each screen has one big moment, and the rest is quiet.
3. **Good details.** Soft stops, no jumps, no lost frames.

::demo design/too-much 480
::code design/too-much

Press the button and compare. In the loud version, nobody knows where to look.

## Which animation fits which section?

| Section | Its job | Good choice | Avoid |
|---|---|---|---|
| Hero | First feeling | Headline by lines, one picture | A long intro |
| Logos | Trust | A simple fade | A fast endless row |
| Features | Explain | Pin with steps, or reveal | A different effect on each card |
| Product | Desire | Scroll timeline, colors | Too much text while it moves |
| Numbers | Proof | Counting once | Counting again each time |
| Price | Compare | Almost nothing | Moving cards |
| Questions | Help | A fast accordion | Slow opening |
| Last button | Action | A calm headline | Many effects around the button |

The simple rule: **the more the user must read or decide, the less it moves.**

## Tween, timeline, or ScrollTrigger?

```text
Does it start with scroll?
  no  -> one movement?   -> tween
         more movements? -> timeline
  yes -> Should the user control the speed with scroll?
         no  -> tween or timeline + ScrollTrigger with once: true
         yes -> timeline + scrub
                Is there more to show than fits on one screen?
                yes -> also pin
```

## How much is enough?

- One big scroll moment for every three or four sections.
- Two or three eases on the whole site.
- An entrance of about one second. The user can read and click during it.
- After the first visit, people know the site. Would the effect annoy you the tenth time?

Test: turn all animation off. Is the page still good? If not, fix the design first.

## A consistent movement language

Write your rules on one page. For example:

| Rule | Calm SaaS | Loud agency | Soft portfolio |
|---|---|---|---|
| Enter ease | `power3.out` | `power4.out` | `power2.out` |
| Time | 0.6s | 1s | 0.9s |
| Distance | 24px | 100% from a mask | 40px |
| Direction | Always up | Sideways and up | Up, with a small turn |
| Special moment | Product builds itself | Giant type and pin | Picture follows the mouse |

Then use **only** these. Repeating is good. It makes the site look planned.

## Example: a premium hero

::demo design/hero 520 full
::code design/hero

Read the order in seconds:

```text
0.0   the picture opens from a small window
0.6   the headline rises, line by line
1.0   the text
1.1   the button
```

The picture is slow (1.4 seconds) and the text begins before it is finished. Many beginners wait until the picture is ready. That feels slow.

## Example: large typography

::demo design/big-type 420 full
::code design/big-type

Two rows move in opposite directions. The effect comes from the size of the type and from the scroll. It needs no extra decoration. The second row is `aria-hidden`, so a screen reader does not read the text twice.

## Example: background change

::demo design/background 440 full
::code design/background

The color changes when a section reaches the middle. It is a 0.6 second tween, not a scrub, so the user never stops between two colors with text that is hard to read. Check the contrast of each pair.

## Four types of websites

**SaaS.** The user wants to understand quickly. Let the product build itself in the hero, use one pinned explanation, and keep the rest quiet. See [project 2](14-project-saas.html).

**Agency.** The site is the proof of the work. Big type, a color curtain, a horizontal gallery. But put quiet sections between them. See [project 3](15-project-agency.html).

**Portfolio.** The work is the star. The animation should lead to it, not hide it. See [project 1](13-project-portfolio.html).

**Product page.** One object and many details. Pin it, open it, turn it, and explain one part at a time. See [project 4](16-project-product.html).

## Copy an effect to learn it

When you like an animation on a website:

1. Record your screen and watch it slowly.
2. Write down each thing that moves, and what changes: place, size, clip, or color.
3. Draw a timeline with bars.
4. Guess the ease. Fast start? Soft stop?
5. Build it with gray boxes first.
6. Add the design at the end.

Learn the method, but make your own design.

## Sections that connect

- Let the last color of one section be the first color of the next.
- Continue the direction. If things move up, let the next section also come up.
- Put a calm section after a pinned one. The eye needs a rest.
- Use the same ease on both sides of the change.

## Practice

::qa The client wants animation on the price table. What do you say? => The user compares numbers there. A small fade is enough. Put the big moment in the product section.
::qa Your page has six pinned sections. What do you do? => Keep the best one or two. Change the others to simple reveals.
::qa When do you use scrub, and when once: true? => Scrub when the user should control the story. `once: true` when something must only appear nicely.
