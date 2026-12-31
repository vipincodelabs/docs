---
title: Advanced patterns
lead: Turn single animations into a system that a team can use, change, and trust.
group: Build for real
---
## Reusable animation wrappers

Write the entrance one time. Then use it everywhere.

::demo patterns/reveal 340
::code patterns/reveal

Important details:

- `HTMLMotionProps<"div">` gives the wrapper all normal props with correct types.
- `{...props}` is last, so each use can change anything.
- `from` has only five choices. A small set keeps the site consistent.

**When not to do this:** do not build a wrapper with 20 options. If a section is special, write normal Motion code for it.

## Custom hooks for animations

A wrapper shares **looks**. A hook shares **behavior**. This hook tilts any card.

::demo patterns/use-tilt 270
::code patterns/use-tilt

How it works:

1. The pointer place becomes two numbers from 0 to 1.
2. `useTransform` turns them into degrees. The middle (0.5) is 0 degrees.
3. `useSpring` makes it soft.
4. `useMotionTemplate` puts motion values into a CSS text for the shine.

React renders the card one time only. All movement is in motion values.

## Animation orchestration

Orchestration means deciding who starts, who waits, and who moves together. There are three tools:

| Tool | Good for |
|---|---|
| Variants with `when` and `stagger()` | A parent and its children |
| A timeline with `useAnimate` | Exact order and overlap, any elements |
| `await animate(...)` | Steps that depend on real work, like a network call |

The [report card example](06-advanced-animations.html#8-many-elements-in-one-sequence) shows a timeline.

## Parent and child coordination

::demo patterns/variant-system 330
::code patterns/variant-system

There are three levels here: card, row, and bar. Only the card has `animate`.

- `when: "beforeChildren"` finishes the card before the rows start. For closing, use `"afterChildren"`.
- `delayChildren: stagger(0.08)` spaces the rows.
- `custom={skill.value}` lets one variant make bars of different lengths.

## Complex variant systems

Rules that keep variants clean when a project grows:

1. **Use the same names everywhere.** For example `hidden`, `visible`, `leaving`. If a child uses the name `show` and the parent sends `visible`, nothing happens and there is no error.
2. **Name the state, not the movement.** `open` is better than `slideDown`. You can change the movement later.
3. **Use a function variant** when only a number is different.
4. **Two names at once** are allowed: `animate={["visible", "selected"]}`. The later name wins for the same value.
5. **Stop the flow** with `inherit={false}` on a child that must live on its own.

## Scroll-based storytelling

The scroll chooses a **chapter**. Then normal state animations do the rest.

::demo patterns/storytelling 440 full
::code patterns/storytelling

`useMotionValueEvent` listens to the scroll. We turn it into a chapter number: 0, 1, or 2. React renders only when the number changes, not on every scroll step.

**Linked or steps?** Use linked scroll for simple movement. Use steps when there is text to read. Steps always finish, so the user never stops in a half-done picture.

## Responsive animations

A side panel is good on a desktop. On a phone, a bottom sheet is easier to reach.

::demo patterns/responsive 380 full
::code patterns/responsive

`useMediaQuery` is safe for Next.js. On the server it always says `false`, so the first HTML is the same in both places.

Other simple ways:

- Use percent: `x: "100%"` fits any screen.
- Use CSS variables: `initial={{ y: "var(--lift)" }}`, and change `--lift` in Tailwind with `[--lift:12px] md:[--lift:32px]`.
- Make the movement smaller on phones. The screen is small, so 16px already looks like a lot.

## Conditional animations

```tsx
// Pick a look from data
<motion.li animate={{ opacity: task.done ? 0.5 : 1 }} />

// Skip the entrance when the user comes back
<motion.div initial={isFirstVisit ? { opacity: 0, y: 20 } : false} animate={{ opacity: 1, y: 0 }} />

// A gesture only when the button works
<motion.button disabled={busy} whileTap={busy ? undefined : { scale: 0.97 }} />
```

Do not write a condition around hooks. Call the hook every time, and use its result only when you need it.

## Reduced-motion accessibility

Some people feel sick from movement. They can turn on "reduce motion" in their system settings. Respect it.

::demo patterns/reduced-motion 300
::code patterns/reduced-motion

With the box checked, the square goes to its new place at once, but the opacity still fades. This is good: **less motion, not less information**.

| What you use | What to do |
|---|---|
| `animate`, `layout`, gestures | `<MotionConfig reducedMotion="user">` does it for you |
| `useScroll` with `useTransform` | **Do it yourself** with `useReducedMotion()` |
| `animate()` and `useAnimate` | Check yourself. Use `duration: 0` or skip |
| Video and endless loops | Stop them, or show a pause button |

For scroll effects, this small hook is enough. The projects use it.

::region projects/motion-kit scroll

## Manage animation state

Many `true` and `false` values make impossible states, like `loading` and `error` at the same time. Use **one** state with a name.

::demo patterns/animation-state 260
::code patterns/animation-state

The `machine` object is a map of allowed moves. You cannot go from `idle` to `success`. The state name is also the variant name, so the logic and the look always agree.

## Combine CSS animations with Motion

They are friends if each has its own job.

::demo patterns/css-and-motion 180
::code patterns/css-and-motion

| Use CSS for | Use Motion for |
|---|---|
| Hover colors | Exit animations |
| Simple endless loops | Springs and gestures |
| Things on server-only pages | Layout changes, scroll, and sequences |

**One rule:** never let CSS and Motion control the same property on the same element. Do not put Tailwind `transition-all` or `transition-transform` on a `motion` element that moves. Use `transition-colors`, or use two elements.

## Motion values for interactive effects

This is the recipe for almost every effect that follows the user:

```text
input  →  useMotionValue  →  useTransform  →  useSpring  →  style
mouse     raw number         new meaning      soft          the page
```

| Effect | Input | Output |
|---|---|---|
| Tilt card | Pointer in the card | `rotateX`, `rotateY` |
| Magnetic button | Distance to the center | `x`, `y` |
| Swipe card | Drag `x` | `rotate`, `opacity` |
| Progress bar | Scroll | `scaleX` |
| Skew list | Scroll speed | `skewY` |

## Common mistakes

- Making a wrapper before you have used the animation three times.
- Different names for the same state in different files.
- Reading `x.get()` in the JSX. It does not update. Use `style` or `useTransform`.
- Testing only with your own mouse. Try a phone, a keyboard, and reduced motion.

## Practice

::qa Write a FadeText component that accepts a text and a delay. => Start from `Reveal`. Keep only `opacity`, take `delay = 0` as a prop, and spread the other props at the end.
::qa Your child does not react to the parent variant. What do you check? => Are the names the same? Does the child have its own `animate`? Is the child a motion component?
::qa How do you stop parallax for people who prefer less motion? => `MotionConfig` is not enough. Use `useReducedMotion()` and give `useTransform` the same start and end value.
