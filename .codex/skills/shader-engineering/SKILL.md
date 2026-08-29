---
name: shader-engineering
description: Design, debug, and optimize GLSL shaders and Three.js post-processing for the portfolio. Use for vertex/fragment shader math, uniforms, turbulence, Fresnel effects, opacity, bloom, or lensing internals.
---

# Shader Engineering

## Purpose

Use this skill for shader implementation details while preserving the portfolio's established art direction and performance tiers.

## Required Context

Read the design document for the affected phenomenon:

- Black hole, disk, or lensing: `design/03-black-hole.md`
- Stars or environment: `design/04-environment.md`
- Animation: `design/06-motion.md`
- Cost and quality tiers: `design/10-performance.md`
- Acceptance criteria: `design/12-qualtiy-bar.md`

Inspect the owning scene class and its initialization in `src/main.js`.

## Engineering Rules

- Keep coordinate spaces explicit: object, world, view, clip, screen UV, or polar UV.
- Keep uniforms centralized and name them by purpose.
- Clamp singularities and guard normalization near zero-length vectors.
- Avoid frame-rate-dependent animation; advance time using bounded delta time.
- Preserve alpha and blending intent across material and post-processing stages.
- Treat FBM octave count, sample count, and fullscreen passes as performance costs.
- Provide a cheaper path when a shader participates in quality tiers.

For gravitational lensing, verify that distortion bends sampled scene positions around the projected black-hole center; a generic blur does not qualify.

## Validation

Check browser console and shader compilation errors, inspect the rendered result, test representative viewport sizes, and compare HIGH/MEDIUM/LOW output when applicable. Confirm that bloom does not erase disk structure and that lower tiers remain visually coherent.

## Boundaries

Do not change camera choreography, page structure, or project content unless required by the shader's public interface. Do not claim physical accuracy unless the implementation and evidence support it.
