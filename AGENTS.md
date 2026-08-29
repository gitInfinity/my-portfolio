# AGENTS.md

## Overview

Muhammad Rouhan's single-page portfolio combines semantic HTML content with a fixed, scroll-driven Three.js environment. It uses vanilla JavaScript and CSS with no application bundler.

## Active Structure

- `index.html` — semantic portfolio, HUD, dialogs, import map, and service scripts
- `assets/css/main.css` — canonical design-system and responsive stylesheet
- `assets/js/content.js` — skills/projects, dialogs, GitHub API, and EmailJS
- `assets/js/nav.js` — accessible navigation, scroll spy, and HUD state
- `assets/data/projects.js` — verified repository-local project metadata only
- `assets/vendor/three/` — pinned Three.js r185 runtime used by the static site
- `src/main.js` — renderer lifecycle, post-processing, scene integration, and fallback
- `src/scene/` — black hole, accretion disk, stars, camera, and project nodes
- `src/systems/` — scroll and adaptive performance management
- `design/` — authoritative visual specifications and QA log
- `.codex/skills/` — repository-specific Codex workflows

Legacy `style.css`, Particle.js, jQuery-era scripts, and the standalone `experience/` page are not part of the live site.

## Commands

```powershell
npm start
npm test
```

`npm start` serves the static site at `http://127.0.0.1:8000`. `npm test` runs desktop, mobile, reduced-motion, WebGL-fallback, keyboard-dialog, overflow, performance, and screenshot QA.

## Conventions

- Font base: 62.5% (`1rem = 10px`)
- Vanilla ES modules; no React and no bundling
- Import Three.js through the import map (`three`, `three/addons/`)
- Keep essential information in semantic DOM; WebGL is an enhancement
- Never fabricate project metrics, architecture, employers, or results
- Preserve HIGH/MEDIUM/LOW quality behavior and reduced motion
- Read the applicable file in `design/` before visual changes
- Update `README.md` whenever project structure or workflow changes

## Deployment

GitHub Pages serves the repository root from `main`.
