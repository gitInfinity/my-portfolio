---
name: interaction-design
description: Design or review portfolio interactions across navigation, HUD, scrolling, project nodes, panels, hover, focus, keyboard, touch, and reduced-motion behavior.
---

# Interaction Design

## Purpose

Use this skill for how users navigate, discover, select, dismiss, and understand interactive elements across DOM and WebGL layers.

## Required Context

Read only the documents relevant to the interaction:

- Motion and transitions: `design/06-motion.md`
- Navigation, HUD, controls, and panels: `design/07-ui.md`
- Project interaction: `design/08-projects.md`
- Responsive behavior: `design/09-layout.md`
- Keyboard, touch, reduced motion, and alternatives: `design/11-accessibility.md`
- Final acceptance: `design/12-qualtiy-bar.md`

Inspect both the DOM handler and the corresponding Three.js interaction before changing shared behavior.

## Interaction Rules

- Every important WebGL action must have an understandable DOM equivalent.
- States must be distinguishable as inactive, hover/focus, selected, and disabled where applicable.
- Do not hide essential information behind hover.
- Support keyboard activation, Escape dismissal, visible focus, and practical touch targets.
- Keep scrolling predictable; never trap the user in camera choreography.
- Synchronize project selection and dismissal across 3D nodes, cards, and detail panels.
- Preserve reduced-motion behavior and semantic content when visual effects are unavailable.

## Validation

Test mouse, keyboard-only, and touch-sized layouts. Traverse forward and backward, open and close every overlay, check focus behavior, and verify no interaction depends solely on color or animation.

## Boundaries

Do not fabricate project content or alter rendering aesthetics beyond what interaction feedback requires.
