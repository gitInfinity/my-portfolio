# Muhammad Rouhan's Portfolio

Welcome to my personal portfolio website. I'm Muhammad Rouhan — an AI/ML Engineer and Computer Science graduate from FAST-NUCES Karachi. This site showcases my skills, projects, education, and experience.

**Live:** [Visit Now](https://gitInfinity.github.io/my-portfolio/)

---

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Structure | HTML5 (semantic, single-page) |
| Styling | CSS3 (vanilla, no preprocessor) |
| Behavior | JavaScript (ES6+), Three.js r185 (vendored), ES Modules |
| Icons | Font Awesome 5.15.3 |
| Fonts | Google Fonts (Inter, JetBrains Mono) |

### Libraries & Services

- **Three.js** — locally vendored scene runtime with a black hole, gravitational lensing, accretion flow, layered stars, project nodes, and adaptive post-processing
- **Camera Rig** — 7-state damped camera system with scroll-driven transitions (ARRIVAL → ORBIT → IDENTITY → PROJECT DISCOVERY → PROJECT ENTRY → EXPERIENCE → CONTACT)
- **EmailJS** — contact form submission handling
- **Tawk.to** — embedded live chat widget
- **GitHub API** — dynamically fetches and displays my repositories as project cards
- **skills.json** — static skill data rendered dynamically via content.js

---

## Project Structure

```
.
├── index.html              # Main page — all sections in a single file
├── 404.html                # Custom 404 page
├── skills.json             # Skill names and icon URLs (rendered dynamically)
├── projects.json           # Premium project classification and display order
├── README.md               # This file
├── AGENTS.md               # Agent coding conventions and rules
├── IMPLEMENTATION-PHASES.md # Phase-by-phase build plan
├── server.cjs              # Zero-dependency local static server
├── smoke-test.js           # Live browser QA and screenshots
├── .codex/
│   └── skills/              # Repository-specific Codex skills (8 focused workflows)
│
├── design/                 # Authoritative design documents and QA log
│   └── DESIGN.md, 01-art-direction.md through 12-qualtiy-bar.md
│
├── assets/
│   ├── css/
│   │   ├── main.css        # Canonical live design system
│   │   ├── style.css       # Legacy stylesheet (not loaded)
│   │   └── 404.css         # 404 page styles
│   ├── js/
│   │   ├── content.js      # Skills/projects rendering, GitHub API, EmailJS, modal
│   │   ├── nav.js          # Hamburger, scroll spy, smooth scroll (vanilla JS, no jQuery)
│   │   └── 404.js          # 404 page JavaScript
│   ├── images/             # Static assets (profile, education, favicon, etc.)
│   ├── data/               # Verified local project metadata
│   └── vendor/three/       # Pinned Three.js runtime for static deployment
│
└── src/                    # Three.js scene source (ES Modules)
    ├── main.js             # Entry point: renderer, post-processing, camera, scroll controller
    └── scene/
        ├── BlackHole/      # Black hole mesh + Fresnel rim glow shader
        ├── AccretionDisk/  # Accretion disk with FBM turbulence shader
        └── StarField/      # Multi-layer star field
```

---

## Sections

The site is a single-page application with the following sections, each as a `<section>` with an `id` anchor:

1. **Home** — Hero with black hole 3D scene, name, role, description, CTA, social links
2. **About** — Bio, profile image, resume link, contact details
3. **Skills** — Dynamically rendered from `skills.json` via `content.js`
4. **Education** — Academic background with image cards
5. **Work** — Curated premium end-to-end projects only
6. **Experience** — FourMinds Software Engineer (Flutter) internship, Summer 2025
7. **Contact** — Form powered by EmailJS with live chat via Tawk.to
8. **Footer** — Quick links, contact info, social icons, scroll-to-top

---

## How It Works

### Three.js Scene
`src/main.js` initializes a Three.js scene with:
- **Black hole** — sphere with Fresnel rim glow shader
- **Accretion disk** — polar-UV disk with FBM turbulence shader
- **Star field** — multi-layer star particles at varying depths
- **Post-processing** — UnrealBloomPass + gravitational lensing ShaderPass
- **Camera rig** — 7-state damped lerp system driven by scroll position

### Dynamic Skills
Skills are loaded from `skills.json` — an array of objects with `name` and `icon` URL. `content.js` fetches this file and injects skill cards into the DOM.

### Dynamic Projects
The premium project allowlist and display order live in `projects.json`. GitHub supplies current repository metadata for those projects when available; no demo or incomplete repositories are rendered. GitHub API rate-limits `file://` origin — serve over HTTP for full functionality.

### Contact Form
Uses EmailJS with a public key to send form submissions. No backend required.

---

## Design

The site uses a near-black, monochrome interface where white inversion, subtle borders, and typography carry interactive emphasis. Thermal color is reserved for the rendered black-hole environment. Typography uses Inter (UI/body) and JetBrains Mono (labels/technical). All sizing uses `rem` units (base: 62.5% = 10px per rem).

For the authoritative design system, see [design/DESIGN.md](design/DESIGN.md). Final verification is recorded in [design/QA-LOG.md](design/QA-LOG.md).

---

## Running Locally

No build step is required. Install the development dependencies once, then run the included static server:

```bash
npm install
npm start
```

Open `http://127.0.0.1:8000`. Serving over HTTP is required for local JSON and ES module loading.

Run desktop, mobile, reduced-motion, WebGL-fallback, interaction, overflow, performance, and screenshot QA with:

```bash
npm test
```

---

## Deployment

Deployed via **GitHub Pages** from the `main` branch. The `index.html` sits at the repository root.

---

## Credits

