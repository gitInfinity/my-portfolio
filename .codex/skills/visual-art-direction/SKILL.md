---
name: visual-art-direction
description: Evaluate or guide the portfolio's visual composition, hierarchy, color, atmosphere, and identity. Use for art-direction decisions and visual critique, not direct rendering-system implementation.
---

# Visual Art Direction

## Purpose

Use this skill when evaluating or modifying the visual presentation of the portfolio. It guides decisions but does not implement rendering systems directly.

## Required Context

Before evaluating the scene, read:

- `design/DESIGN.md`
- `design/01-art-direction.md`
- `design/02-visual-language.md`
- `design/12-qualtiy-bar.md`

Read feature-specific design files only when relevant.

## Core Evaluation

Judge the work on composition, scale, depth, lighting, motion, restraint, and visual identity. Do not evaluate quality by counting effects.

Reject a black hole that resembles a glowing sphere, orange donut, perfect torus, flat sci-fi portal, or generic space wallpaper. It must communicate enormous scale and make the viewer feel small.

## Color Rules

The environment remains primarily black, near-black, white, and gray. Thermal orange, amber, and yellow belong primarily to physically motivated phenomena such as the accretion disk.

Do not introduce neon-green UI accents, purple gradients, generic cyberpunk colors, or rainbow glow. When existing implementation conflicts with these rules, identify the conflict explicitly rather than silently treating it as approved direction.

## Restraint

Do not make every object glow, move, distort, pulse, or animate. Prefer one powerful visual hierarchy.

## Validation

Inspect the actual rendered page and capture a screenshot. Evaluate the screenshot independently of implementation descriptions. Verify that the black hole dominates, the UI supports rather than competes with the scene, and the result cannot be mistaken for a generic AI portfolio.

## Failure Condition

Ask: “Could this be mistaken for a generic AI portfolio?” If yes, it has not passed.
