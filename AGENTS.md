# AGENTS.md

## Overview

Muhammad Rouhan's portfolio is a semantic, light-mode single-page site built with plain HTML, CSS, and vanilla JavaScript. It has no framework, bundler, or rendering engine.

## Active structure

- `index.html` — semantic portfolio plus the EmailJS service script
- `404.html` — minimal not-found page using the shared stylesheet
- `assets/css/main.css` — canonical light design system and responsive layout
- `assets/js/content.js` — skills/projects, dialogs, GitHub API, and EmailJS
- `assets/js/nav.js` — accessible navigation and section state
- `assets/data/projects.js` — verified repository-local project metadata only
- `assets/data/wiki-projects.json` and `skills.json` — synced from the Notion Career Wiki; do not edit by hand
- `projects.json` — project order (`premium`) and projects kept off the site (`hidden`)
- `scripts/sync-career-wiki.mjs` — copies public fields from the wiki; run by `.github/workflows/sync-career-wiki.yml`
- `design/` — authoritative light-theme specification
- `ARCHITECTURE.md` — current static-site architecture
- `IMPLEMENTATION-PHASES.md` — completed implementation record and verification scope

## Commands

```powershell
npm start
npm test
npm run test:sync
```

`npm start` serves the site at `http://127.0.0.1:8000`. `npm test` runs responsive browser checks for dynamic content, project ordering, dialogs, navigation, tag treatments, reduced motion, overflow, the 404 page, and local request errors.

## Conventions

- Use browser-default root sizing (`1rem = 16px`) unless the new design documents explicitly change it.
- Use vanilla JavaScript and normal document flow; do not add a framework or build step.
- Keep essential information in semantic HTML.
- Never fabricate project metrics, architecture, employers, roles, dates, or results.
- The Career Wiki is private. Publish only the fields the sync script already names, and never the Internship Journal.
- Content between `wiki:` markers in `index.html` is generated; change it in the wiki.
- Preserve the distinct filled skill tags and outlined experience tags.
- Read the applicable file in `design/` before visual changes.
- Respect `prefers-reduced-motion`, keyboard navigation, touch targets, and verified color contrast.
- Update `README.md` whenever project structure or workflow changes.

## Deployment

GitHub Pages serves the repository root from `main`.
