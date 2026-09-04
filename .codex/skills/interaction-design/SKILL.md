---
name: interaction-design
description: Design or review portfolio interactions across navigation, scrolling, cards, dialogs, hover, focus, keyboard, touch, forms, and reduced-motion behavior.
---

# Interaction Design

## Purpose

Use this skill for how visitors navigate, discover, select, dismiss, and understand interactive elements in the portfolio.

## Required context

Read `design/02-layout.md`, `design/03-components.md`, `design/04-motion.md`, `design/05-accessibility.md`, and `design/06-quality-bar.md` as relevant. Inspect the semantic control and its JavaScript handler before changing shared behavior.

## Rules

- Distinguish default, hover/focus, selected, pending, error, success, and disabled states where applicable.
- Do not hide essential information or actions behind hover.
- Support keyboard activation, Escape dismissal, focus return, visible focus, and practical touch targets.
- Keep scrolling in normal document flow and navigation predictable.
- Preserve reduced-motion behavior and semantic content when enhancements are unavailable.
- Do not use animation as the only signal of state.

## Validation

Test mouse, keyboard-only, and touch-sized layouts. Traverse the full page, open and close every overlay, submit representative valid and invalid form states, and verify no interaction depends only on color or motion.

## Boundaries

Do not fabricate content or alter visual treatment beyond what interaction feedback requires.
