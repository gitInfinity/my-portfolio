# `02-visual-language.md`

````md
# Visual Language

## Purpose

This document defines the visual identity of the portfolio at the level of color, typography, contrast, surfaces, borders, shapes, and visual hierarchy.

It does NOT define the black-hole implementation, camera behavior, motion system, project visualizations, or responsive architecture. Those are defined in their respective design documents.

---

# 1. Core Visual Identity

The portfolio uses a monochromatic computational aesthetic:

- deep black
- dark graphite
- white
- gray
- controlled neon green

The visual language should feel like a sophisticated scientific computing interface rather than a conventional developer portfolio.

The design should feel:

- precise
- technical
- cinematic
- restrained
- futuristic
- intelligent
- premium

It should NOT feel:

- like a SaaS dashboard
- like a generic AI landing page
- like a gaming HUD
- like cyberpunk
- like a cryptocurrency website
- like a template
- like a collection of glowing cards

---

# 2. Color System

## Primary

```text
#0A0A0A
```

Use for:

- primary background
- major surfaces
- UI containers
- navigation background
- fallback backgrounds

The background should remain overwhelmingly dark.

Do not introduce additional background colors without a strong visual reason.

---

## Secondary

```text
#2A2A2A
```

Use for:

- borders
- separators
- subtle panels
- inactive controls
- structural UI elements

Secondary should remain visually subordinate to white and green.

---

## Tertiary / Signal Green

```text
#00FF00
```

This is the primary accent.

Use it intentionally for:

- active navigation
- primary CTA
- important labels
- selected states
- interactive indicators
- code-style annotations
- important system status
- visual focal points

Green should communicate **meaning**.

Do not use green indiscriminately for:

- every border
- every icon
- every piece of text
- every glow
- every particle
- every animation

If everything is green, nothing is highlighted.

---

## Code Green

```text
#00CC00
```

Use for:

- code comments
- metadata
- technical labels
- secondary system annotations

It should be visually quieter than the primary signal green.

---

## Neutral White

```text
#FFFFFF
```

Use for:

- major headings
- primary body content
- important interface text
- high-priority information

Avoid pure white for large secondary blocks of text.

---

## Secondary Text

```text
#888888
```

Use for:

- descriptions
- metadata
- supporting information
- inactive navigation
- explanatory text

Do not use secondary gray for critical information.

---

# 3. Color Hierarchy

Visual priority should generally follow:

```text
WHITE
  ↓
GREEN
  ↓
LIGHT GRAY
  ↓
DARK GRAY
  ↓
BLACK
```

Green is a SIGNAL, not a replacement for white.

Primary content should remain white.

---

# 4. Typography

## Primary Typeface

```text
Inter
```

Fallback:

```text
-apple-system,
BlinkMacSystemFont,
"Segoe UI",
sans-serif
```

Use Inter for:

- headings
- body text
- navigation
- buttons
- descriptions
- project titles

---

## Monospace Typeface

Preferred:

```text
JetBrains Mono
```

Fallback:

```text
Monaco,
"Courier New",
monospace
```

Use monospace for:

- technical labels
- system status
- code comments
- metrics
- project metadata
- coordinates
- small interface annotations

Do not use monospace for every piece of content.

The contrast between Inter and monospace is intentional.

---

# 5. Typography Scale

## H1

```text
font-family: Inter
font-size: 4.5rem
font-weight: 700
line-height: 1.1
letter-spacing: -0.04em
```

H1 should create a strong visual anchor.

---

## H2

```text
font-family: Inter
font-size: 2.25rem
font-weight: 700
line-height: 1.2
letter-spacing: -0.025em
```

---

## H3

```text
font-family: Inter
font-size: 1.5rem
font-weight: 600
line-height: 1.3
```

---

## Body

```text
font-family: Inter
font-size: 1rem
font-weight: 400
line-height: 1.6
```

---

## Small Body

```text
font-family: Inter
font-size: 0.875rem
font-weight: 400
line-height: 1.5
```

---

## Technical Label

```text
font-family: JetBrains Mono
font-size: 0.8125rem
font-weight: 400
line-height: 1.4
letter-spacing: 0.02em
```

---

# 6. Text Treatment

Headings should be concise.

Avoid huge paragraphs.

Avoid excessive uppercase text.

Technical annotations may use:

```text
// SYSTEM STATUS
/* PROJECT 01 */
[ACTIVE]
<EXPLORE>
```

These should be used as accents rather than as the primary communication method.

---

# 7. Shapes

The interface should use restrained geometry.

Preferred:

```text
4px
8px
12px
```

Avoid:

- excessive pill shapes
- giant rounded cards
- excessively rounded buttons
- floating glassmorphism containers

The default visual language is closer to precision instrumentation than consumer-app UI.

---

# 8. Borders

Default border:

```text
1px solid #2A2A2A
```

Interactive border:

```text
1px solid #00FF00
```

Borders should define structure rather than decorate every element.

---

# 9. Surfaces

Avoid heavy cards.

Prefer:

- transparent overlays
- dark surfaces
- thin borders
- subtle contrast
- spatial separation

The 3D environment should remain visible wherever possible.

UI must not cover the scene unnecessarily.

---

# 10. Glow

Glow is allowed but must be restrained.

Use glow primarily for:

- the black-hole environment
- signal indicators
- active states
- selected objects
- the accretion disk
- intentional energy effects

Do not apply text-shadow/glow to all green text.

Do not make the UI look radioactive.

---

# 11. Shadows

Use minimal shadows.

Depth should primarily come from:

- contrast
- transparency
- spatial positioning
- lighting
- blur
- environment depth

Do not rely on conventional web-card shadows.

---

# 12. Visual Hierarchy

Every viewport should have an obvious hierarchy:

```text
1. Environment / focal visual
2. Primary message
3. Active interaction
4. Supporting information
5. Metadata
```

The viewer should immediately understand what they are supposed to look at.

---

# 13. Anti-Patterns

Reject visual implementations that contain:

- excessive gradients
- excessive glassmorphism
- rainbow colors
- unnecessary neon colors
- glowing text everywhere
- giant floating cards
- excessive rounded corners
- generic AI imagery
- stock illustrations
- decorative 3D blobs
- excessive particle effects
- arbitrary UI decorations

When uncertain, simplify.
````

---
