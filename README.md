# Muhammad Rouhan's Portfolio

Muhammad Rouhan's portfolio is being rebuilt as a clean, light, single-page site for his verified skills, projects, education, and experience.

**Live:** [Visit Now](https://gitInfinity.github.io/my-portfolio/)

## Architecture

The site uses semantic HTML, CSS, and vanilla JavaScript with no framework, bundler, or build step. Dynamic content and third-party services remain deliberately small:

- `skills.json` supplies the real skill list.
- `projects.json` supplies the curated project allowlist and display order.
- GitHub's API supplies current repository metadata when available.
- EmailJS handles contact-form submission with the existing configuration.
- Tawk.to provides the existing live-chat integration.
- Playwright provides development-only browser QA.

See [ARCHITECTURE.md](ARCHITECTURE.md) for the full decision and [IMPLEMENTATION-PHASES.md](IMPLEMENTATION-PHASES.md) for the staged rebuild.

## Current structure

```text
.
|-- index.html                  # Semantic single-page portfolio and service scripts
|-- 404.html                    # Custom not-found page
|-- skills.json                 # Verified skill data
|-- projects.json               # Curated project order
|-- ARCHITECTURE.md             # Static-site architecture decision
|-- IMPLEMENTATION-PHASES.md    # Light redesign roadmap
|-- server.cjs                  # Zero-dependency local static server
|-- smoke-test.js               # Baseline content and interaction QA
|-- design/                     # Light-theme design source of truth
|   |-- DESIGN.md
|   |-- 01-visual-language.md
|   |-- 02-layout.md
|   |-- 03-components.md
|   |-- 04-motion.md
|   |-- 05-accessibility.md
|   `-- 06-quality-bar.md
|-- assets/
|   |-- css/404.css             # Existing 404-page styles
|   |-- js/content.js           # Skills, projects, dialogs, GitHub API, and EmailJS
|   |-- js/nav.js               # Accessible navigation and section state
|   |-- data/projects.js        # Verified local project detail
|   |-- images/                 # Profile, education, favicon, and skill assets
|   `-- videos/                 # Project demonstrations
`-- .codex/skills/              # Repository-specific workflow guidance
```

`assets/css/main.css` will be recreated in Phase 1 from the new visual-language document. The implementation pause after Phase 0 is intentional.

## Running locally

```bash
npm install
npm start
```

Open `http://127.0.0.1:8000`. Serving over HTTP is required for local JSON requests.

Run the baseline browser checks with:

```bash
npm test
```

## Design constraints

The approved direction is light, minimal, airy, and monochrome apart from a single availability-status dot. The source of truth is [design/DESIGN.md](design/DESIGN.md). Do not fabricate skills, employers, dates, metrics, testimonials, or project details.

## Deployment

GitHub Pages serves the repository root from `main`.
