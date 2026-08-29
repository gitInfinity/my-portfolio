---
name: portfolio-integration
description: Integrate the portfolio's semantic HTML, design-system CSS, content data, GitHub projects, contact services, navigation, and Three.js scene without breaking cross-layer behavior.
---

# Portfolio Integration

## Purpose

Use this skill for changes that cross the DOM, CSS, content modules, and Three.js boundary or affect the portfolio as a complete product.

## Required Context

Start with:

- `AGENTS.md`
- `README.md`
- `IMPLEMENTATION-PHASES.md`
- `design/DESIGN.md`

Then read only the design documents governing the affected sections. Inspect `index.html`, both active stylesheets, `assets/js/content.js`, `assets/js/nav.js`, and `src/main.js` when their interfaces are involved.

## Integration Rules

- Keep the site semantic and usable without depending on the canvas for content.
- Maintain script loading mode, import paths, and CDN version compatibility.
- Keep `skills.json`, `projects.json`, and project-detail data as the content sources; do not invent personal facts, architecture, or metrics.
- Synchronize DOM section IDs with navigation, HUD labels, camera states, and scroll logic.
- Preserve EmailJS, Tawk.to, GitHub API, video modal, and fallback behavior when touching their integration points.
- Avoid duplicate listeners, competing scroll systems, and conflicting legacy/new CSS rules.
- Update `README.md` whenever the project structure or supported workflow changes.

## Validation

Serve the site over HTTP and verify module loading, console output, local JSON requests, navigation, dynamic skills/projects, project details, responsive layout, and the semantic page when WebGL or remote services fail.

## Boundaries

Do not redesign specialist rendering or camera systems incidentally. Route focused visual, shader, camera, performance, interaction, or QA work to the corresponding skill when it is separately in scope.
