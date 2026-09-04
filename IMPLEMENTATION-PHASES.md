# Implementation Phases

The light minimal redesign is implemented with semantic HTML, one shared stylesheet, vanilla JavaScript, and the repository's verified content and integrations.

## Phase 0 — Cleanup and documentation — complete

- Removed the former rendering source, vendored runtime, dependency, import map, bootstrap code, and superseded theme stylesheets.
- Replaced the architecture decision, design documents, repository guidance, and project-specific agent workflows.
- Preserved verified data, personal content, images, GitHub ordering, EmailJS, and Tawk.to configuration.

## Phase 1 — Visual foundation — complete

- Created `assets/css/main.css` from `design/01-visual-language.md`.
- Implemented the white and neutral palette, Inter type system, spacing, radii, hairline borders, restrained portrait/badge shadows, focus styles, and reduced-motion treatment.
- Verified that no background gradient or removed visual treatment is present.

## Phase 2 — Navigation and hero — complete

- Rebuilt the navigation around Home, Skills, Experience, Projects, and Contact.
- Implemented the responsive two-column hero with real name, role, summary, résumé link, social links, existing portrait, CTAs, and availability treatment requested by the approved design brief.
- Added the accessible mobile menu and normal document-flow navigation.

## Phase 3 — Skills — complete

- Read all eight entries from `skills.json`.
- Derived three current categories—AI & Orchestration, Languages & Data, and Developer Tools—without copying reference-site example content.
- Rendered content-sized cards with outline category icons and filled gray skill tags.

## Phase 4 — Experience and education — complete

- Added the verified FourMinds Software Engineer (Flutter) internship for Summer 2025.
- Presented the FAST-NUCES and Nixor College records as clearly labeled education.
- Kept experience technology tags outlined and distinct from skill tags.

## Phase 5 — Projects — complete

- Preserved the existing GitHub API fetch and `projects.json` priority order.
- Rebuilt project cards, local failure copy, repository links, the MedlineAI demo, and accessible verified-detail dialogs.
- Kept architecture and technology detail sourced from `assets/data/projects.js`.

## Phase 6 — Contact — complete

- Re-skinned the existing contact form and preserved its EmailJS public key, service ID, template ID, pending/success/error behavior, and direct email alternative.
- Preserved the verified Tawk.to embed.
- Automated QA does not submit the live form because that would send a real message.

## Phase 7 — Responsive pass — complete

- Added three-to-two-to-one column grid behavior, single-column hero/contact layouts, compact experience metadata, mobile menu behavior, and narrow dialog/action layouts.
- Verified zero horizontal overflow at desktop and 320px viewport widths.

## Phase 8 — Accessibility and final QA — complete

- Verified semantic landmarks, heading hierarchy, keyboard menu and dialog behavior, focus return, visible focus, contrast-safe metadata, reduced motion, and remote-data fallbacks.
- Replaced the unrelated legacy 404 template with the shared light design.
- `npm test` covers dynamic data, project ordering, tag treatments, desktop/mobile overflow, menu state, dialog focus, reduced motion, 404 rendering, and browser/local-request errors.

## Verification

Run:

```powershell
npm start
npm test
```

Visual acceptance is governed by `design/06-quality-bar.md`.
