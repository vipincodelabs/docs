---
title: Premium animation design
lead: Learn to think like a motion designer. Choose less, time it well, and make the whole site feel like one thing.
group: Build for real
---
## Start with a question, not an effect

Before you write code, finish this sentence: **"This moves because the user needs to…"**

- …notice something.
- …understand where something went.
- …feel that the click worked.
- …feel something about the brand.

If you cannot finish it, do not animate it.

## Choose the right animation for a section

| Section | Its job | Good choice | Avoid |
|---|---|---|---|
| Hero | Say what this is | One clear sequence, once | A long loader |
| Logos | Build trust | Still, or one soft fade | Fast endless movement |
| Features | Explain | Small stagger, or a demo that shows the feature | A different effect on each card |
| Big statement | Slow the reader down | Words that light up with scroll | Letters that fly |
| Work or gallery | Make you curious | Image reveal, shared element | Heavy 3D on each picture |
| Prices | Help to compare | Almost none. Animate only the number that changes | Cards that jump |
| Form | Help to finish | Clear focus, errors, success | Decoration |
| Footer | Close the page | Still, or one last brand moment | Many new things |

## Create a visual hierarchy with motion

The eye goes to movement. So movement is a kind of size. Give the most to the most important thing.

1. **First:** what moves first is read first.
2. **Farthest:** what moves more looks more important.
3. **Different:** when all is still, the one moving thing wins.

A good plan for one screen is **one leader, some followers, and the rest still**. The headline is the leader (a mask reveal, 0.9s). The text and button follow (16px lift, 0.6s). The menu and background are still.

## Animate a hero professionally

1. **Design the last frame first.** It must look good without any movement.
2. **Choose the leader.** The headline or the product, not both.
3. **Draw the timeline** as bars on paper.
4. **Overlap the bars.** The next thing starts when the last one is about half done.
5. **Check the clock.** The headline is readable in about 0.6 seconds. All is done in about 1.8 seconds.
6. **Look at it ten times.** If you are bored by the fifth time, cut it.

```text
time       0       0.4      0.8      1.2      1.6
headline   ██████████████████
text                ██████████████
button                ██████████████
product               ████████████████████
```

You can see this plan working in the [animated hero](06-advanced-animations.html#11-animated-hero).

## Smooth transitions between sections

There are four ways to join two sections. Use one or two on a page.

- **Shared color.** The end of one section already has the color of the next.
- **Shared object.** One thing, like a phone or a lamp, continues into the next section.
- **Cover.** The next section slides over the last one. See [section transitions](06-advanced-animations.html#12-smooth-section-transitions).
- **Quiet space.** Do nothing. White space is also a transition.

## Coordinate many elements

Put things into groups. Things in one group share the same direction, easing, and start. A card with an icon, title, and text is **one** thing. Move the card, not its three parts.

Use one parent for the timing, and let the children follow with variants. If you write `delay` in ten places, you will not be able to change the rhythm later.

## Create consistent timing

Make a small set of numbers and use only these. Designers call them **tokens**.

::region projects/motion-kit tokens

| Token | Use it for |
|---|---|
| `time.fast` (0.2s) | Hover, press, small color changes, exits |
| `time.base` (0.45s) | Menus, tabs, panels |
| `time.slow` (0.8s) | Section reveals and hero parts |
| `ease.out` | Everything that enters |
| `ease.inOut` | Curtains and things that cross the screen |
| `spring.snappy` | Things the user touches |
| `spring.soft` | Big things that change place |

A site with one curve and three times already feels more expensive than a site with twenty nice effects.

## Use stagger well

- For big cards use `0.08` to `0.12` seconds. For words use `0.04` to `0.06`. For letters use `0.02` to `0.03`.
- Keep the last start under about 0.6 seconds.
- Follow the reading direction.
- Stagger a group once. If the user filters the list, show the results at once.

## Make interactions feel natural and premium

- **React at once.** A press shows in the first 0.1 seconds.
- **Small numbers.** Scale `1.03`, not `1.2`. Lift 4px, not 20px.
- **Little or no bounce.** Bounce is playful. A bank is not playful.
- **Same way in and out.** A menu goes back to where it came from.
- **Let it be interrupted.** Springs are good at this.
- **Details follow.** The arrow moves just after the button. The label moves a little more than its shape.

## Avoid too much animation

::demo design/too-much 370
::code design/too-much

Both sides have the same content. On the left, three things ask for attention, so nothing gets it. The button never stops, so you cannot read in peace.

**The off test:** remove one animation and look again. Is the page worse? If not, leave it out.

**The budget:** for each screen, allow one big moment, small reactions on things you can click, and nothing that loops next to text.

## Use animation to improve the experience

| Problem | Help from motion |
|---|---|
| A deleted item just disappears | Slide it out and close the gap with `layout` |
| A form error is missed | One short shake, plus clear text |
| The user is lost after opening a card | Grow the card into the page with `layoutId` |
| Loading feels long | Show the page shape first, then fade in the content |
| A new item is not noticed | Bring it in and give it a color that fades away |

## Support the design

Motion should look like the brand. Say three words about the brand, then choose.

| Brand | Easing | Distance | Bounce |
|---|---|---|---|
| Calm, serious, safe | `ease.out`, 0.4–0.6s | 8–16px | None |
| Bold, loud, creative | `ease.inOut`, 0.8–1.2s | Full lines and full screens | None or little |
| Friendly, young, fun | Springs | 10–30px | Some |
| Luxury | Very soft, 1–1.6s | Very small | None |

## Example: SaaS website

Here motion explains the product. The number that changes is the only thing that moves.

::demo design/saas-pricing 330
::code design/saas-pricing

**Why it works:** prices go down for the yearly plan and roll in one direction, and back in the other. The cards stay still, so the user can compare.

## Example: creative agency

Here motion shows personality. The list is only text until you touch it.

::demo design/agency-list 340
::code design/agency-list

**Why it works:** the other names get lighter, so one is clearly chosen. The picture follows a little late, and that gives it weight. On a phone, the list is still a good list of links.

## Example: product landing page

Here motion controls the reading speed. Each word gets light as you scroll.

::demo design/product-reveal 420 full
::code design/product-reveal

**Why it works:** the reader controls the time. Nothing jumps, and only the opacity changes. Words are never fully hidden (`0.15`), so you can see that more is coming.

## Example: portfolio

Here motion makes the work look good and then gets out of the way. See the full [portfolio project](11-project-portfolio.html). The project picture itself becomes the detail page.

## Study and recreate an existing animation

Learn from other sites, but use your own content, code, and style. Here are the steps:

1. **Record it.** Make a screen video and go through it frame by frame. In Chrome, open DevTools, then More tools, then Animations. You can slow the page to 10%.
2. **Name the trigger.** Is it load, scroll, hover, click, or drag?
3. **List what changes.** For each element: place, size, opacity, clip, or color?
4. **Measure.** When does it start and stop? How far does it move?
5. **Guess the curve.** Does it go past the end? Then it is a spring. Does it have a long soft stop? Then it is a strong ease-out.
6. **Choose the tool** from the table below.
7. **Build it gray first.** Use simple boxes. Add the design when the movement is right.
8. **Compare side by side** and change one number at a time.

| You see… | Use… |
|---|---|
| One thing becomes another | `layout` or `layoutId` |
| Text comes from an invisible edge | `overflow-hidden` + `y: "110%"` |
| It follows the scroll exactly | `useScroll` + `useTransform` |
| It starts at a scroll place, then runs alone | `whileInView` |
| It follows the mouse a little late | `useMotionValue` + `useSpring` |
| Things start one after another | `stagger()` |

**Let's do it.** Think of the small black pill on a phone that grows into a music player. My notes are:

- Trigger: click.
- Black shape: changes size and place. It goes a little past the end. So: `layout` with a spring.
- Picture: moves and grows with it. So: `layout` with the **same** spring.
- Text: comes in late, first blurry and then clear. It leaves very fast. So: `AnimatePresence`, a delay of 0.12s, and an exit of 0.08s.

::demo design/recreate 340
::code design/recreate

The important find was that the text leaves **before** the shape gets small. Without that, the text would be squeezed.

## Practice

::qa Open a website you like. Find one animation, and write its trigger, the values that change, the time, and the curve. => There is no single answer. Your notes are good if another person could build it from them without seeing the site.
::qa A hero has a moving background, a typing headline, and a bouncing button. What do you change first? => Choose one leader. Keep the headline, make it a simple reveal, and stop the background and the button.
::qa Why should you not animate a price table on scroll? => People want to compare. Movement slows them down and tells them nothing new.
