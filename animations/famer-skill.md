# Motion.dev Animations Skill

[Ref](https://github.com/199-biotechnologies/motion-dev-animations-skill?utm_source=chatgpt.com)

Motion.dev has 10M+ downloads per month. It is the standard for web animations in React, Next.js, Svelte, and Astro. But writing good animations is hard. You need spring physics, GPU-accelerated properties, prefers-reduced-motion support, and 60fps+ performance targets.

This skill gives Claude Code deep knowledge of Motion.dev patterns so it can generate production animation code from natural language. No more copying from docs. No more guessing spring values. Just describe what you want.

```
# Clone into your skills folder
git clone https://github.com/199-biotechnologies/motion-dev-animations-skill.git ~/.claude/skills/motion-dev-animations

# Or add as a git submodule in your project
git submodule add https://github.com/199-biotechnologies/motion-dev-animations-skill.git .claude/skills/motion-dev-animations
```

## Quick Start

Once installed, use natural language with Claude Code:

```
"Create a hero section with a fade-up entrance animation"
"Add parallax scrolling to this landing page"
"Build a card component with hover lift and shadow effects"
"Implement drag-to-reorder for this list"
"Add a magnetic button effect to the CTA"
```

## How It Works

The skill follows a four-step workflow:

- Clarify -- Determines your framework (React 19+, Next.js 15+, Svelte 5+, Astro 4+), animation type, and design goals.
- Plan -- Selects the right Motion.dev patterns, spring physics, and easing curves for your use case.
- Implement -- Generates TypeScript/JSX code using GPU-accelerated properties (transform, opacity, filter only). No layout thrashing.
- Verify -- Checks for 60fps+ performance, prefers-reduced-motion support, keyboard navigation, and bundle size under 50KB.

The skill uses progressive loading. The core instructions are ~2,000 tokens. Examples, API reference, and templates load on-demand only when needed. This means 87% less context consumption compared to loading everything upfront.

# Motion.dev Animations Skill

## Animation Types

### 1. Entrance Animations

- **Hero Fade Up** — Apple-style fade and slide entrance for landing pages.
- **Hero Stagger** — Orchestrated title, subtitle, and CTA sequence.
- **Scroll Reveal** — Intersection Observer-based fade-in animation on scroll.

### 2. Scroll Effects

- **Parallax Layers** — Multi-speed depth effect using `useScroll` and `useTransform`.
- **Scroll Progress** — Reading progress bar tied to scroll position.

### 3. Gesture Interactions

- **Card Hover** — Lift effect with shadow using `whileHover`.
- **Magnetic Button** — Cursor-following effect for CTA buttons.
- **Drag Carousel** — Touch-friendly horizontal slider with `drag` constraints.

### 4. Micro-interactions

- **Button Press** — Tactile tap feedback using `whileTap`.
- **Toggle Switch** — Smooth state transitions with `layout` animations.
- **Loading Spinner** — Spring-based loader animation.

### 5. Layout Animations

- **List Reorder** — Drag-to-reorder animation using the FLIP technique.
- **Accordion** — Smooth expand and collapse using `AnimatePresence`.
- **Tab Switch** — Shared layout transitions using `layoutId`.

---

## What's Inside

```text
motion-dev-animations-skill/
│
├── SKILL.md
│   └── Core instructions (~2,000 tokens)
│
├── examples/
│   ├── hero-fade-up.md
│   │   └── Apple-style entrance animation
│   │
│   ├── scroll-reveal.md
│   │   └── Intersection Observer reveals
│   │
│   ├── card-hover.md
│   │   └── Hover lift + shadow effect
│   │
│   ├── parallax-layers.md
│   │   └── Multi-speed parallax
│   │
│   ├── magnetic-button.md
│   │   └── Cursor-following button
│   │
│   └── example-config.json
│       └── Sample Motion configuration
│
├── reference/
│   ├── api-reference.md
│   │   └── Full Motion.dev API
│   │
│   └── spring-physics.md
│       └── Spring values and presets
│
├── templates/
│   ├── nextjs-page.tsx
│   │   └── Full page with animations
│   │
│   └── component-library.tsx
│       └── Reusable animation components
│
├── schema/
│   └── motion-config.schema.json
│       └── JSON schema for configurations
│
└── scripts/
    └── validate_motion_config.py
        └── Configuration validation script
```

---

## Purpose

This skill provides reusable animation patterns, implementation examples, API references, and starter templates for building professional animations with Motion.dev.

It is designed for React and Next.js developers who want to create smooth, interactive, and premium-quality web experiences.
