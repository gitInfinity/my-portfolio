# AGENTS.md

## Overview

Muhammad Rouhan's portfolio is a semantic, light-mode single-page site built with plain HTML, CSS, and vanilla JavaScript. It has no framework, bundler, or rendering engine.

## Active structure

- `index.html` — semantic portfolio plus EmailJS and Tawk.to service scripts
- `assets/js/content.js` — skills/projects, dialogs, GitHub API, and EmailJS
- `assets/js/nav.js` — accessible navigation and section state
- `assets/data/projects.js` — verified repository-local project metadata only
- `skills.json` and `projects.json` — source data; never replace with reference-site examples
- `design/` — authoritative light-theme specification
- `ARCHITECTURE.md` — current static-site architecture
- `IMPLEMENTATION-PHASES.md` — approved phase order and current stop point

`assets/css/main.css` is intentionally absent after Phase 0 and is created in Phase 1. Existing content and integrations must remain intact while markup and presentation are replaced in later phases.

## Commands

```powershell
npm start
npm test
```

`npm start` serves the site at `http://127.0.0.1:8000`. `npm test` runs baseline browser checks for dynamic content, project ordering, dialogs, navigation, and local request errors.

## Conventions

- Use browser-default root sizing (`1rem = 16px`) unless the new design documents explicitly change it.
- Use vanilla JavaScript and normal document flow; do not add a framework or build step.
- Keep essential information in semantic HTML.
- Never fabricate project metrics, architecture, employers, roles, dates, or results.
- Preserve the distinct filled skill tags and outlined experience tags.
- Read the applicable file in `design/` before visual changes.
- Respect `prefers-reduced-motion`, keyboard navigation, touch targets, and verified color contrast.
- Update `README.md` whenever project structure or workflow changes.

## Deployment

GitHub Pages serves the repository root from `main`.
