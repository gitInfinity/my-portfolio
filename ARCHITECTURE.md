# Architecture

## Decision

The portfolio is a static, single-page site built with plain semantic HTML, CSS, and vanilla JavaScript. It has no framework, application bundler, build step, 3D scene, or WebGL runtime.

This decision supersedes the previous vanilla Three.js black-hole architecture. The portfolio has made a full design pivot from a cinematic space experience to a light, minimal, document-flow layout, so retaining the former rendering stack would add complexity without serving the design.

## Runtime structure

- `index.html` owns the semantic page structure and third-party service script tags.
- `assets/css/main.css` will be the single live stylesheet after Phase 1.
- `assets/js/content.js` renders verified skills and projects and retains the existing GitHub and EmailJS integrations.
- `assets/js/nav.js` handles accessible navigation and section state.
- `skills.json`, `projects.json`, and `assets/data/projects.js` remain the content sources; personal facts are not duplicated into new data stores.
- `assets/images/` and `assets/videos/` remain static media sources.

All essential information must remain available in the DOM. JavaScript enhances content loading, dialogs, navigation, and form submission but is not a substitute for meaningful structure.

## Dependencies

No production package dependency is required for the layout. Existing EmailJS and Tawk.to service scripts remain externally loaded with their verified configuration. Playwright stays as a development-only QA dependency.

Interface icons will use small inline SVGs in the markup or rendering templates, with `currentColor`, a consistent outline stroke, and accessible labels where the icon carries meaning. This avoids adding an icon-library dependency. The existing Font Awesome reference may remain only until the relevant markup is replaced during implementation.

## Delivery

There is no build output. GitHub Pages serves the repository root, and `npm start` runs the local static server for development. Implementation proceeds through `IMPLEMENTATION-PHASES.md` and is reviewed against `design/06-quality-bar.md`.
