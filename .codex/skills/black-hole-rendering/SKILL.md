---
name: black-hole-rendering
description: Build or modify the portfolio's black hole, accretion disk, photon ring, star environment, and gravitational-lensing composition. Use for scene-level rendering work; use shader-engineering for isolated GLSL implementation details.
---

# Black Hole Rendering

## Purpose

Use this skill for changes to the central black-hole scene and its physically motivated visual layers.

## Required Context

Before changing the scene, read:

- `design/DESIGN.md`
- `design/03-black-hole.md`
- `design/04-environment.md`
- `design/10-performance.md`
- `design/12-qualtiy-bar.md`

Read `design/05-camera.md` when framing or apparent scale changes. Read `design/06-motion.md` when animation changes.

## Responsibilities

- Preserve a pure-black event-horizon silhouette.
- Make the photon ring an edge phenomenon, not a glowing sphere.
- Give the accretion disk radial heat, turbulence, opacity variation, and readable depth.
- Maintain layered near, mid, and far stars with a restrained brightness hierarchy.
- Keep lensing spatially tied to the projected black-hole position.
- Preserve the black hole as the dominant visual mass.

Reject results resembling an orange donut, perfect torus, portal, generic planet, or space wallpaper.

## Workflow

1. Inspect the relevant scene classes and `src/main.js` before editing.
2. Change the smallest rendering layer that solves the visual problem.
3. Serve the site over HTTP and inspect the rendered scene.
4. Capture at least one representative screenshot after material changes.
5. Check desktop and reduced-quality behavior when shader cost or object count changes.

## Boundaries

Do not redesign DOM content, navigation, or portfolio copy. Do not add effects merely to increase spectacle. Coordinate shader-only work with `shader-engineering` and final appearance judgments with `visual-art-direction` or `visual-qa` when those skills are in scope.

## Completion Criteria

The silhouette reads immediately, scale feels enormous, the disk retains detail, the scene has depth, and the result passes the relevant environment and quality-bar checks.
