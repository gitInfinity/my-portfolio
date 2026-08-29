# Portfolio Design System

This directory defines the complete visual and experiential
direction of the portfolio.

These documents are authoritative.

## Documents

| File | Purpose |
|---|---|
| 01-art-direction.md | Overall artistic vision and emotional direction |
| 02-visual-language.md | Colors, typography, surfaces, shapes |
| 03-black-hole.md | Black-hole rendering and visual requirements |
| 04-environment.md | Space, stars, atmosphere, lensing |
| 05-camera.md | Camera composition and cinematic movement |
| 06-motion.md | Animation and interaction principles |
| 07-ui.md | Navigation, HUD, buttons, overlays |
| 08-projects.md | Project nodes and project visualization |
| 09-layout.md | Responsive layout and spatial composition |
| 10-performance.md | WebGL performance requirements |
| 11-accessibility.md | Accessibility and fallback behavior |
| 12-quality-bar.md | Final visual quality criteria |

## Priority

When making design decisions, follow this order:

1. 01-art-direction.md
2. 03-black-hole.md
3. 04-environment.md
4. 05-camera.md
5. 06-motion.md
6. 02-visual-language.md
7. 07-ui.md
8. 08-projects.md
9. 09-layout.md
10. 10-performance.md
11. 11-accessibility.md
12. 12-quality-bar.md

If implementation convenience conflicts with the visual direction,
preserve the visual direction unless doing so creates a serious
performance, accessibility, or usability problem.

## Which Documents to Read

Do not load all 12 files for every task.

**Before modifying a feature, identify which design documents govern
that feature and read only those documents. Do not treat unrelated
design documents as implementation requirements for the current task.**

Use this table to find the right documents for what you're working on:

| Task / question | Read |
|---|---|
| Overall tone, "does this fit the vision", naming/copy direction | `01-art-direction.md`, `12-quality-bar.md` |
| Colors, hex values, color hierarchy | `02-visual-language.md` |
| Typography, type scale, font pairing | `02-visual-language.md` |
| Borders, shapes, radii, surfaces, shadows | `02-visual-language.md` |
| Glow / emissive intensity anywhere in the UI (not the black hole itself) | `02-visual-language.md` |
| Black hole shader (event horizon, core, silhouette) | `03-black-hole.md`, `10-performance.md`, `12-quality-bar.md` |
| Accretion disk shader / rotation / turbulence | `03-black-hole.md`, `06-motion.md`, `10-performance.md` |
| Gravitational lensing implementation | `03-black-hole.md`, `04-environment.md`, `10-performance.md` |
| Star field (distribution, depth, brightness, count) | `04-environment.md`, `10-performance.md` |
| Atmosphere / dust / nebula / background | `04-environment.md` |
| Depth cues, parallax, layering of the 3D scene | `04-environment.md`, `05-camera.md` |
| Camera composition, initial framing, off-center shots | `05-camera.md`, `01-art-direction.md` |
| Camera states (arrival, orbit, identity, project entry, etc.) | `05-camera.md` |
| Scroll → camera mapping | `05-camera.md`, `06-motion.md` |
| Cursor influence / parallax on camera | `05-camera.md`, `11-accessibility.md` |
| Any animation, transition, or easing decision | `06-motion.md` |
| Hover / click / idle-state behavior | `06-motion.md`, `07-ui.md` |
| Loading screen / initialization sequence | `06-motion.md`, `10-performance.md` |
| Navigation (structure, states, position) | `07-ui.md`, `02-visual-language.md` |
| HUD elements, system-status labels, technical annotations | `07-ui.md`, `02-visual-language.md` |
| Buttons, links, panels | `07-ui.md`, `02-visual-language.md` |
| z-index / layering of DOM over WebGL | `07-ui.md`, `09-layout.md` |
| Project nodes (appearance, hierarchy, spatial placement) | `08-projects.md`, `03-black-hole.md` |
| Project entry transition / architecture visualization | `08-projects.md`, `05-camera.md`, `06-motion.md` |
| Project content structure (what info to show, in what order) | `08-projects.md`, `07-ui.md` |
| Metrics / stats display on a project | `08-projects.md` |
| Responsive breakpoints, viewport sizing | `09-layout.md` |
| Section spacing, container widths, content width | `09-layout.md`, `02-visual-language.md` |
| Mobile navigation, mobile typography | `09-layout.md`, `07-ui.md` |
| Mobile/tablet reduction of the 3D scene | `09-layout.md`, `10-performance.md`, `04-environment.md` |
| FPS targets, quality tiers, adaptive degradation | `10-performance.md` |
| Star count / shader complexity / draw calls / pixel ratio | `10-performance.md`, `04-environment.md` or `03-black-hole.md` |
| Resize handling, memory/resource disposal | `10-performance.md` |
| WebGL detection and fallback rendering | `10-performance.md`, `11-accessibility.md`, `09-layout.md` |
| Keyboard navigation, focus states | `11-accessibility.md`, `07-ui.md` |
| Screen reader / semantic HTML for any WebGL-represented content | `11-accessibility.md` |
| `prefers-reduced-motion` behavior anywhere | `11-accessibility.md`, `06-motion.md`, `05-camera.md` |
| Color contrast / color-independent state | `11-accessibility.md`, `02-visual-language.md` |
| Touch targets / hover-dependent info | `11-accessibility.md` |
| Final review of any built feature before calling it done | `12-quality-bar.md` |

If a task doesn't clearly map to a row above, start from
`01-art-direction.md` and `12-quality-bar.md`, then pull in whichever
domain-specific file the feature actually touches.

## Core Principle

This is NOT a conventional developer portfolio with a 3D background.

The 3D environment IS the portfolio.

The interface should feel like an instrument for exploring
a computational universe rather than a collection of website sections.

## Anti-pattern

Do NOT produce:

- generic SaaS UI
- generic AI portfolio layouts
- floating glass cards
- excessive gradients
- random particle effects
- gratuitous glow
- generic 3D blobs
- template-like hero sections
- unnecessary animations
- effects added solely to demonstrate technical capability

## Quality Standard

Every major visual feature must have a reason to exist.

Prefer:

composition
+ depth
+ atmosphere
+ motion
+ contrast
+ interaction

over:

more effects
+ more particles
+ more glow
+ more gradients.
````
````