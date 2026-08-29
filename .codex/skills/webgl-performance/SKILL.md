---
name: webgl-performance
description: Profile and improve the portfolio's WebGL runtime, adaptive quality tiers, renderer lifecycle, shader cost, memory disposal, resize behavior, and graceful degradation.
---

# WebGL Performance

## Purpose

Use this skill for measured runtime performance and resource management, including mobile reduction and WebGL failure handling.

## Required Context

Before editing, read:

- `design/04-environment.md` for scene-density constraints
- `design/09-layout.md` for device reductions
- `design/10-performance.md` in full
- `design/11-accessibility.md` for fallback behavior
- `design/12-qualtiy-bar.md` for acceptance criteria

Inspect `src/systems/PerformanceManager.js`, `src/main.js`, and every affected object's allocation and disposal paths.

## Performance Rules

- Measure frame time and FPS before and after material changes.
- Preserve coherent HIGH/MEDIUM/LOW tiers for pixel ratio, star count, shader complexity, bloom, and lensing.
- Cap delta time and pixel ratio.
- Resize renderer, composer, camera projection, and resolution uniforms together.
- Avoid per-frame allocation in hot paths where practical.
- Dispose geometries, materials, textures, render targets, listeners, and animation loops when their lifecycle ends.
- Detect renderer/WebGL failure and keep the semantic portfolio usable.
- Prefer graceful reduction over removing the experience entirely.

## Validation

Record the device/browser, viewport, tier, approximate FPS or frame time, console errors, and visible degradation. Test at least one constrained configuration when changes affect performance-sensitive code.

## Boundaries

Do not lower quality blindly. Preserve the central silhouette, composition, and content hierarchy, and report tradeoffs when performance targets require a visible reduction.
