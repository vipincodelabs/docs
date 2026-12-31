---
title: Motion components and props
lead: Learn the props you will use every day, and when to choose each one.
group: Learn the basics
---
## motion components

Put `motion.` before any HTML or SVG tag. You get the same element, plus animation props.

```tsx
<motion.section />
<motion.button />
<motion.a href="/about" />
<motion.svg><motion.path /></motion.svg>
```

**Why use it?** A normal `<div>` does not understand `animate`. **When?** Only for elements that move. A normal tag is lighter.

Choose the tag by meaning. Use `motion.button` for a button and `motion.section` for a section. Do not make everything a `motion.div`.

To animate your own component, wrap it once, outside the render function. Your component must pass `ref` and its props to a real element.

```tsx
import { motion, type HTMLMotionProps } from "motion/react";

function Card(props: React.ComponentProps<"div">) {
  return <div {...props} />; // in React 19, ref is a normal prop
}

const MotionCard = motion.create(Card);
```

## animate

`animate` is the look you want now. When a value in it changes, Motion moves there.

```tsx
<motion.div animate={{ x: 100 }} />                 // one target
<motion.div animate={{ x: open ? 100 : 0 }} />      // follows state
<motion.div animate={{ x: [0, 100, 50] }} />        // keyframes
<motion.div animate={{ x: [null, 100] }} />         // null = start from the current value
<motion.div animate="open" />                       // a variant name
```

**When?** For changes that come from state or that should run on mount.

## initial

`initial` is the look before the first animation. It is also in the HTML from the server, so there is no flash.

```tsx
<motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} />
<motion.div initial={false} animate={{ x: open ? 100 : 0 }} /> // start in place, no first animation
```

**When?** Use `initial={false}` for things that are already on the page, like a switch or a sidebar.

## exit

`exit` is the look an element moves to before it is removed. It works only inside `AnimatePresence`. We will see it below.

## transition

`transition` says **how** to move. You can give one value its own rule.

```tsx
<motion.div
  animate={{ x: 100, opacity: 1 }}
  transition={{
    type: "spring", stiffness: 300, damping: 28, // for everything
    opacity: { duration: 0.2 },                  // only for opacity
  }}
/>
```

| Option | Meaning |
|---|---|
| `type` | `"tween"`, `"spring"`, or `"inertia"` |
| `duration`, `delay`, `ease` | Time, wait, and speed curve |
| `repeat` | How many extra times. `Infinity` means forever |
| `repeatType` | `"loop"`, `"reverse"`, or `"mirror"` |
| `times` | Places of the keyframes, from 0 to 1 |
| `when` | In variants: `"beforeChildren"` or `"afterChildren"` |
| `delayChildren` | In variants: wait before children start. It can use `stagger()` |

A target can also have its own transition. That is the easy way to make the exit faster:

```tsx
exit={{ opacity: 0, transition: { duration: 0.15 } }}
```

## variants

A variant is a **named look**. You write the looks in an object and use the names.

::demo api/variants 330
::code api/variants

**Why?** The name goes down to all motion children. The parent says "open", and each child uses its own "open" look. You do not pass state to every child.

**When?** When two or more elements move together. For one element, plain objects are easier to read.

::note If a child has its own `animate` object, it stops listening to the parent. Remove `animate` from the child.

## Stagger animations

Stagger means that children start one after another. The timing is on the parent:

```tsx
transition: { delayChildren: stagger(0.08) }                     // 0.08s between children
transition: { delayChildren: stagger(0.08, { startDelay: 0.2 }) } // wait first
transition: { delayChildren: stagger(0.08, { from: "last" }) }    // reverse order
transition: { delayChildren: stagger(0.08, { from: "center" }) }  // from the middle
```

**When?** For a small group, like cards, menu links, or lines of text. Old tutorials use `staggerChildren: 0.08`. The `stagger()` function is the newer way and has more options.

## Gesture animations: whileHover, whileTap, whileFocus

::demo api/gestures 170
::code api/gestures

| Prop | It is active while | Use it for |
|---|---|---|
| `whileHover` | A mouse is over the element | "You can click this" |
| `whileTap` | The element is pressed | "I felt your press" |
| `whileFocus` | The element has visible keyboard focus | The same help for keyboard users |

When the gesture ends, Motion goes back to the `animate` look. Motion also ignores the fake hover that touch screens send, which is a common problem with CSS `:hover`.

## Scroll-triggered animations: whileInView and viewport

`whileInView` is active while the element is on the screen. `viewport` controls the details.

::demo api/while-in-view 420 full
::code api/while-in-view

| `viewport` option | Meaning |
|---|---|
| `once: true` | Animate one time and stay |
| `amount: 0.4` | Start when 40% is visible. You can also write `"some"` or `"all"` |
| `margin: "0px 0px -100px 0px"` | Make the screen area smaller, so it starts later |
| `root: ref` | Use a scrolling box and not the page |

**When?** For sections and cards on a long page. For content that is visible at once, use `animate`.

::note **Watch out for masks.** If the parent has `overflow-hidden` and `initial` moves the child fully outside it, the browser says the child is not visible. Then `whileInView` never starts. Put `whileInView` on the parent and use variants for the child.

## AnimatePresence

`AnimatePresence` keeps removed elements on the page until their `exit` is done.

::demo api/presence 330
::code api/presence

There are three rules:

1. The condition goes **inside** `AnimatePresence`, not around it.
2. Each direct child has a unique, stable `key`. Do not use the array index.
3. Some motion component inside the child has an `exit` prop.

```tsx
// Wrong: AnimatePresence is removed too, so it cannot help
{open && <AnimatePresence><Modal /></AnimatePresence>}

// Right
<AnimatePresence>{open && <Modal key="modal" />}</AnimatePresence>
```

| `mode` | What happens | Use it for |
|---|---|---|
| `"sync"` (default) | Old and new move together | Fades on top of each other |
| `"wait"` | The old one leaves, then the new one enters | Pages, tabs, button text |
| `"popLayout"` | The old one leaves the layout at once, so others can move | Lists, toasts |

With `popLayout`, give the parent `position: relative`. Use `initial={false}` to skip the animation on first load. Use `onExitComplete` to do something after the exit, like moving focus back.

## MotionConfig

`MotionConfig` gives settings to all motion components inside it.

```tsx
<MotionConfig reducedMotion="user" transition={{ duration: 0.4, ease: "easeOut" }}>
  <App />
</MotionConfig>
```

**When?** Once, near the top of your app. `reducedMotion="user"` follows the computer setting. It turns off transform and layout animations and keeps opacity and color changes.

## Which one should I use?

| I want to… | Use |
|---|---|
| Animate on load | `initial` + `animate` |
| Follow React state | `animate` with a condition |
| Animate before removal | `exit` + `AnimatePresence` |
| React to a mouse, finger, or keyboard | `whileHover`, `whileTap`, `whileFocus` |
| Start when scrolled to | `whileInView` |
| Move a group together | `variants` + `stagger()` |
| Set one rule for the whole app | `MotionConfig` |

## Practice

::qa Change the variant list so the last item starts first. => Use `stagger(0.08, { from: "last" })` in the parent's `open` transition.
::qa Your exit animation does not run. Name three things to check. => Is `AnimatePresence` always on the page? Does the direct child have a stable `key`? Is there an `exit` prop on a motion component?
::qa Why is `whileHover` alone not enough for an important button? => Keyboard and touch users do not hover. Add `whileFocus` and `whileTap`, and make sure the button is clear without any animation.
