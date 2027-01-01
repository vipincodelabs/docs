---
title: Project 2: Premium SaaS page
lead: A clear product page that builds its own screenshot and explains three steps.
group: Projects
---
## What we build

A landing page for an invoice app: a hero with a small dashboard, a pinned explanation, numbers, and one price.

::demo projects/saas 620 full

## The motion plan

| Part | Motion | Reason |
|---|---|---|
| Hero | Headline, then the dashboard fills itself | Shows the product, not a decoration |
| Steps | Pinned, one step at a time | The user reads in the right order |
| Numbers | Count once | Proof |
| Price | Small reveal | The user must decide, so it is quiet |

**The language:** short, small, always up. Nobody waits.

## Step 1: The hero

::region projects/saas hero

The dashboard is real HTML, not a picture. So we can animate its parts.

- `.addLabel("fill", "-=0.4")` marks a moment before the panel has stopped.
- The clients and the bars both start at `"fill"`.
- The green message comes last with a small `back` ease. It is the point of the story: **the money is here**.

## Step 2: The pinned steps

::region projects/saas feature

This is the only big scroll moment on the page. Look at the empty tweens: `tl.to({}, { duration: 0.5 })`. They do nothing for a while, so the user has time to read. Without them, the text changes all the time.

The loop works for any number of steps. Each round does three things together: the old text goes to 25%, the new text goes to 100%, and the papers move up.

On a phone there is no pin. All three texts are simply there. This is why the dim look is set with GSAP and not in the CSS.

## Step 3: Numbers and price

They use `Counter`, `Reveal`, and `SplitHeading` from the kit. No new code is needed. That is the value of a kit.

## Complete code

::full projects/saas
::full projects/motion-kit

## Check it well

- Load the page on a slow connection. Can you read the headline early?
- Scroll very quickly through the pinned part. It must end in the right state.
- Is the last step readable before the page moves on?

## Make it yours

::qa The steps change too fast. What do you change? => More scroll distance, for example `end: "+=2600"`, or longer empty tweens.
::qa Add a fourth step. What must change in the timeline? => Nothing. Add one text to `steps` and one more paper with its color and word.
