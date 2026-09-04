---
name: portfolio-integration
description: Integrate the portfolio's semantic HTML, light design-system CSS, content data, GitHub projects, contact services, and navigation without breaking cross-layer behavior.
---

# Portfolio Integration

## Purpose

Use this skill for changes that cross HTML, CSS, content modules, navigation, data, and services or affect the portfolio as a complete product.

## Required context

Read `AGENTS.md`, `README.md`, `ARCHITECTURE.md`, `IMPLEMENTATION-PHASES.md`, and `design/DESIGN.md`, then only the design documents governing the affected sections. Inspect `index.html`, the active stylesheet, `assets/js/content.js`, and `assets/js/nav.js` when their interfaces are involved.

## Rules

- Keep the site semantic and usable when JavaScript or remote services fail.
- Maintain script loading mode, import paths, and verified service identifiers.
- Keep `skills.json`, `projects.json`, and verified project detail as content sources; do not invent personal facts, architecture, or metrics.
- Synchronize section IDs with navigation and deep links.
- Preserve EmailJS, Tawk.to, GitHub priority ordering, video dialogs, direct contact alternatives, and local fallbacks when touching those paths.
- Do not fabricate a missing integration; request verified configuration.
- Avoid duplicate listeners and conflicting legacy/new CSS rules.
- Update `README.md` whenever structure or workflow changes.

## Validation

Serve the site and verify console output, local JSON requests, navigation, dynamic content, project details, responsive layout, keyboard paths, and remote-service failure behavior.

## Boundaries

Use the design documents for presentation and the interaction or QA workflow for focused review.
