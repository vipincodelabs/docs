---
title: Hooks, layout, and drag
lead: Go past simple props. Control animations with code, connect them to scroll, and move things between layouts.
group: Learn the basics
---
## useAnimate

`useAnimate` gives you an `animate` function. You decide when it runs.

::demo api/use-animate 240
::code api/use-animate

Line by line:

- `scope` is a ref for the parent. Text selectors like `".dot"` look only inside it.
- `animate(...)` returns something you can `await`, so the steps run in order.
- When the component is removed, Motion stops the animations for you.

**When?** For a sequence, or an animation after an event like a failed form. **When not?** If a state can describe the look, use the `animate` prop.

## Motion values: useMotionValue

A motion value is a box with a number (or text) inside. When it changes, Motion updates the element **without a React render**.

```tsx
const x = useMotionValue(0);
x.set(50);          // change it
x.get();            // read it
<motion.div style={{ x }} />
```

Put it in `style`, not in `animate`.

**When?** For values that change many times each second: pointer, drag, scroll.

## useTransform

`useTransform` makes a new motion value from another one.

::demo api/motion-value 270
::code api/motion-value

There are two ways to write it:

```tsx
// 1. Map numbers: x from -120 to 120 becomes rotate from -25 to 25
const rotate = useTransform(x, [-120, 120], [-25, 25]);

// 2. A function: it runs again when any value you read with get() changes
const label = useTransform(() => `x is ${Math.round(x.get())}`);
```

By default, the result stops at the ends of the range. Add `{ clamp: false }` to continue past them.

## useSpring

`useSpring` follows another motion value with a spring. The result is soft and a little late.

::demo api/use-spring 310
::code api/use-spring

The small dot is the real pointer. The ring uses `useSpring`. **When?** Cursors, magnetic buttons, and progress bars.

## useScroll: scroll-linked animations

`useScroll` gives four motion values. `scrollX` and `scrollY` are pixels. `scrollXProgress` and `scrollYProgress` go from 0 to 1.

::demo api/use-scroll 420 full
::code api/use-scroll

The `offset` is the hard part. Each text has two words: a place on the **element** and a place on the **screen**.

::svg offset

| Offset | Progress is 0 when | Progress is 1 when | Use it for |
|---|---|---|---|
| `["start end", "end start"]` | It starts to enter | It has left | Parallax |
| `["start start", "end start"]` | Its top is at the screen top | It has left | Hero that fades away |
| `["start start", "end end"]` | Its top is at the screen top | Its bottom is at the screen bottom | Tall section with a sticky child |

**Triggered or linked?** `whileInView` is a door bell: scroll rings it, then the animation runs on its own time. `useScroll` is a slider: the scroll position **is** the time.

::note Keep the input numbers of a scroll `useTransform` between 0 and 1. Motion can run these animations directly in the browser, and the browser does not accept places outside that range.

## useVelocity

`useVelocity` gives the speed of another motion value. For scroll, it is pixels per second.

::demo api/use-velocity 380 full
::code api/use-velocity

Speed values jump a lot, so we send them through `useSpring`. **When?** For small extra effects. Keep the change small.

## useInView

`useInView` gives a normal `true` or `false`. The component renders again when it changes.

::demo api/use-in-view 340 full
::code api/use-in-view

**When?** When you need to do more than animate: start a counter, play a video, or load data. For a simple reveal, `whileInView` is shorter.

## Layout animations

Add `layout`, change the CSS in any way, and Motion animates from the old place and size to the new ones.

::demo api/layout 250
::code api/layout

**How it works:** Motion measures the box before and after the React update. Then it uses a transform to make the new box look like the old one, and moves that transform to zero. The browser does the layout one time only, not on every frame.

- `layout` animates place and size.
- `layout="position"` animates only the place. Use it for text, so the letters do not stretch.
- Put `borderRadius` and `boxShadow` in `style`, so Motion can correct them.

::note In Motion 15, layout and drag code is loaded when it is first needed. If a test expects it at once, run `await preloadFeatures()` in the test setup.

## LayoutGroup

A component only measures itself when **it** renders. If one panel changes its own state, the others do not know. `LayoutGroup` tells the group to measure together.

::demo api/layout-group 370
::code api/layout-group

**When?** For several components that have their own state but move each other. It can also keep shared ids apart: `<LayoutGroup id="sidebar">`.

## Shared layout animations: layoutId

Two different elements with the same `layoutId` act like **one element that moves**.

::demo api/shared-layout 170
::code api/shared-layout

The old pill is removed and a new pill is added in another button. Motion sees the same `layoutId` and moves the new one from the old place.

**When?** Tabs, menus, and a small card that opens into a big one. If you use the component twice on one page, give each a different id. React's `useId()` is good for this.

## Drag animations

::demo api/drag 340
::code api/drag

| Prop | Meaning |
|---|---|
| `drag`, `drag="x"`, `drag="y"` | Which way it can move |
| `dragConstraints` | A limit: numbers or a ref to a parent |
| `dragElastic` | How far it can go past the limit. 0 is not at all |
| `dragMomentum={false}` | Do not slide after you let go |
| `dragSnapToOrigin` | Go back to the start |
| `onDragEnd={(event, info)}` | Read `info.offset` and `info.velocity` to decide what happens |

On touch screens, add `touch-none`, or `touch-pan-y` when you only drag sideways. Always give a second way, like buttons. Not everyone can drag.

## Reorder

`Reorder` is a ready-made sortable list. It joins drag and layout animations.

::demo api/reorder 290
::code api/reorder

`values` is your list, and `onReorder` gives you the new order.

## Which tool should I use?

| I need… | Tool |
|---|---|
| Steps in order, started by code | `useAnimate` |
| A value that changes very often | `useMotionValue` |
| One value made from another | `useTransform` |
| A soft follower | `useSpring` |
| Scroll position | `useScroll` |
| Speed | `useVelocity` |
| True or false: is it on the screen? | `useInView` |
| Smooth change of size or place | `layout` |
| One thing that moves between two places | `layoutId` |

## Common mistakes

- Saving the pointer position in `useState`. It renders the component on every move. Use `useMotionValue`.
- Writing `animate={{ x: motionValue }}`. Use `style={{ x: motionValue }}`.
- Using `layout` with only an image or text inside. It can look stretched during the move. Use `layout="position"` on the inner element.
- Giving two visible items the same `layoutId`.

## Practice

::qa Drag the card from the useTransform demo. How would you also fade it near the edges? => Add `const opacity = useTransform(x, [-120, 0, 120], [0.3, 1, 0.3])` and put `opacity` in `style`.
::qa What is the difference between whileInView and useScroll? => `whileInView` starts an animation once the element is visible. `useScroll` connects the animation to the exact scroll position, forward and back.
::qa A tab underline jumps and does not slide. What is missing? => The same `layoutId` on the underline in every tab.
