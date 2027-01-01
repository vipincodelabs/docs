---
title: Project 5: Complete premium landing page
lead: Bring everything together. One product, one idea, and motion that connects every section.
group: Projects
---
## What we build

A page for Sol, a lamp that changes with the time of day. The light is the one big idea. It turns on in the hero, changes color in the middle, and fills the whole screen at the end.

::demo projects/premium 640 full

## Start with one idea

Many pages use ten effects that have nothing to do with each other. A premium page has **one idea** that comes back. For Sol it is: *the light turns on*.

| Section | How the idea appears | Speed |
|---|---|---|
| Hero | The lamp glows, then the words arrive | Slow, 1.4s |
| Try the day | You change the light yourself | 0.8s |
| Room | The warm color grows to the full screen | Your scroll |
| Facts | Quiet numbers | Calm |
| Order | The page itself has the color of the light | Still |

The time plan for the first screen:

```text
time      0       0.5      1.0      1.5      2.0
lamp      ████████████████████████████
headline          ██████████████████
text                      ██████████████
button                      ██████████████
```

## Step 1: The lamp

::region projects/premium lamp

The lamp is one component with a `glow` prop. The hero and the day picker use the same lamp. This is how you keep one idea alive in the code too. The blur does not change. Only the color does.

## Step 2: The hero

::region projects/premium hero

Three things control this section, and each has its own element: the entrance of the lamp, the scroll of the lamp, and the fade of the text. This is the most important habit for complex pages: **one element, one job**.

## Step 3: Try the day

::region projects/premium day

One state, `active`, controls the lamp color, the text, and the line. The user does something, and the product answers. That is stronger than any animation that plays by itself.

## Step 4: The room

::region projects/premium window

- `useMotionTemplate` builds the `clipPath` text from two motion values.
- `useSpring` makes the steps of the mouse wheel smooth.
- The words appear after the window is almost open. There is never too much at one time.

## Step 5: Facts and order

::region projects/premium facts
::region projects/premium buy

After a big moment, the page gets quiet. The last section has one headline and one button.

## Complete code

::full projects/premium
::full projects/motion-kit

## Quality check before you publish

1. Turn off all motion. Is the page still beautiful and clear?
2. Watch the page at 10% speed. Does anything jump or cross?
3. Use only the keyboard. Can you order the lamp?
4. Test on an older phone. Is the room section smooth?
5. Count the different times and curves. If there are more than five, remove some.
6. Ask someone what the product does after five seconds. If they talk about the animation, make it calmer.

## Make it yours

::qa Change the product to headphones. What is your one idea? => For example: sound waves. They are flat when the page is quiet, and they grow when you scroll. Then use this shape again in the hero, the features, and the end.
::qa The client asks for falling light dots behind the text. What do you say? => Ask what the dots should tell the user. They make the text harder to read and hide the main idea. Offer to make the glow of the lamp a little stronger.
