---
name: cinematic-camera
description: Modify the portfolio's cinematic Three.js camera states, framing, scroll interpolation, damping, and restrained pointer parallax. Use for CameraRig, CameraStates, or scroll-to-camera behavior.
---

# Cinematic Camera

## Purpose

Use this skill when camera composition or movement through the portfolio changes.

## Required Context

Before editing, read:

- `design/01-art-direction.md`
- `design/05-camera.md`
- `design/06-motion.md`
- `design/10-performance.md`
- `design/11-accessibility.md`
- `design/12-qualtiy-bar.md`

Inspect `src/scene/Camera/CameraStates.js`, `CameraRig.js`, `src/systems/ScrollController.js`, and their use in `src/main.js`.

## Camera Rules

- Define position, target, FOV, and movement intensity as state data.
- Preserve the named journey: ARRIVAL, ORBIT, IDENTITY, PROJECT_DISCOVERY, PROJECT_ENTRY, EXPERIENCE, CONTACT.
- Interpolate continuously with damping; avoid scroll-triggered teleports.
- Favor off-center, intentional composition over default centered framing.
- Keep pointer/touch influence subtle and bounded.
- Reduce movement when `prefers-reduced-motion` is active without disconnecting navigation from content.
- Never let camera motion make semantic DOM content unusable.

## Validation

Traverse the full page slowly and quickly in both directions. Check state boundaries, FOV transitions, target continuity, resize behavior, mobile framing, and reduced motion. Verify the black hole remains legible and project nodes are reachable where intended.

## Boundaries

Do not reshape the black hole or rewrite layout to compensate for poor camera values until camera composition has been tested directly. Do not introduce free OrbitControls into the production experience.
