# Muhammad Rouhan's Portfolio

Muhammad Rouhan's portfolio is a clean, light, single-page site for his verified skills, projects, education, and experience.

**Live:** [Visit Now](https://gitInfinity.github.io/my-portfolio/)

## Architecture

The site uses semantic HTML, CSS, and vanilla JavaScript with no framework, bundler, or build step. Dynamic content and third-party services remain deliberately small:

- The Notion Career Wiki supplies experience, education, awards, skills, and project details (see [Career wiki sync](#career-wiki-sync)).
- `skills.json` holds the synced skill list, grouped by area.
- `projects.json` sets project order (`premium`) and keeps projects off the site (`hidden`).
- GitHub's API supplies current repository metadata when available.
- EmailJS handles contact-form submission with the existing configuration.
- Playwright provides development-only browser QA.

See [ARCHITECTURE.md](ARCHITECTURE.md) for the full decision and [IMPLEMENTATION-PHASES.md](IMPLEMENTATION-PHASES.md) for the staged rebuild.

## Current structure

```text
.
|-- index.html                  # Semantic single-page portfolio and service scripts
|-- 404.html                    # Light minimal not-found page
|-- skills.json                 # Skills by area (synced from the wiki)
|-- projects.json               # Project order and hidden projects
|-- scripts/                    # Career wiki sync and its tests
|-- .github/workflows/          # Scheduled career wiki sync
|-- ARCHITECTURE.md             # Static-site architecture decision
|-- IMPLEMENTATION-PHASES.md    # Light redesign roadmap
|-- server.cjs                  # Zero-dependency local static server
|-- smoke-test.js               # Responsive, interaction, and runtime QA
|-- design/                     # Light-theme design source of truth
|   |-- DESIGN.md
|   |-- 01-visual-language.md
|   |-- 02-layout.md
|   |-- 03-components.md
|   |-- 04-motion.md
|   |-- 05-accessibility.md
|   `-- 06-quality-bar.md
|-- assets/
|   |-- css/main.css            # Canonical light design system
|   |-- js/content.js           # Skills, projects, dialogs, GitHub API, and EmailJS
|   |-- js/nav.js               # Accessible navigation and section state
|   |-- data/projects.js        # Verified local project detail
|   |-- data/wiki-projects.json # Project detail synced from the wiki
|   |-- images/                 # Profile, education, favicon, and skill assets
|   `-- videos/                 # Project demonstrations
`-- .codex/skills/              # Repository-specific workflow guidance
```

## Running locally

```bash
npm install
npm start
```

Open `http://127.0.0.1:8000`. Serving over HTTP is required for local JSON requests.

Run the responsive browser checks with:

```bash
npm test
```

## Career wiki sync

`.github/workflows/sync-career-wiki.yml` checks the Notion Career Wiki on a schedule. It asks for a run every 15 minutes, but GitHub delays scheduled runs heavily: in practice they have been 3 to 14 hours apart. Run the workflow by hand when a change should go live sooner. When public content has changed, it updates the site, runs the browser checks, and pushes to `main`. It waits until the wiki has been untouched for 5 minutes so half-finished edits are not published.

| Wiki database | Published |
|---|---|
| Experience | Position, company, location, dates, and the list under "What I did" (or the summary if there is no list) |
| Skills | Skills with "On CV" ticked, grouped by area |
| Milestones | Name, organisation, and dates. Education goes under Education; awards, certifications, and talks go under Awards & Milestones |
| Python Projects | "Own project" entries with a public repository: tech stack and the list under "How it works" |

The Internship Journal and milestone notes are never published. New projects are added to the end of `premium` in `projects.json`; move a name to `hidden` to take it off the site. Do not edit between the `wiki:` markers in `index.html`, because the next sync overwrites it.

Setup: create a Notion internal integration with read access, share the Career Wiki page with it, and save its token as the `NOTION_TOKEN` repository secret. To sync at once, run the "Sync career wiki" workflow by hand. To sync locally, set `NOTION_TOKEN` and run `npm run sync`. Run the sync tests with `npm run test:sync`.

## Design constraints

The approved direction is light, minimal, airy, and monochrome apart from a single availability-status dot. The source of truth is [design/DESIGN.md](design/DESIGN.md). Do not fabricate skills, employers, dates, metrics, testimonials, or project details.

## Deployment

GitHub Pages serves the repository root from `main`.
