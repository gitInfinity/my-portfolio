# Implementation Phases

This plan replaces the previous rendering-led roadmap. Each phase uses the light minimal design documents in `design/` and preserves verified content and service integrations.

## Phase 0 — Cleanup and documentation — complete

- Removed the former rendering source, vendored runtime, dependency, import map, bootstrap code, and theme stylesheets.
- Replaced the architecture decision and design documentation.
- Preserved `skills.json`, `projects.json`, project metadata, images, personal content, GitHub priority ordering, EmailJS configuration, Tawk.to configuration, and service-facing content code.
- Updated repository guidance and baseline smoke coverage to match the static architecture.

Exit check: no stale implementation import or dependency remains, the new documents stand alone, and implementation stops pending approval.

## Phase 1 — Visual foundation

Create `assets/css/main.css` from `design/01-visual-language.md`. Establish only the documented color, typography, spacing, radius, border, focus, and shadow tokens before changing section markup. Reconnect the stylesheet after the new foundation exists.

Exit check: tokens match the design source, global text contrast is verified, and no removed aesthetic treatment returns.

## Phase 2 — Navigation and hero

Rebuild the navigation and hero from `design/02-layout.md` and `design/03-components.md`. Use the real name, role, tagline, résumé URL, social links, and an existing profile image. Keep availability language truthful and confirm it before publishing if its status is uncertain.

Exit check: desktop and mobile navigation are keyboard-usable; the hero stacks cleanly; links and portrait media are verified.

## Phase 3 — Skills

Read the current entries in `skills.json`, derive honest categories from that data, and render responsive skill cards. Do not copy the reference site's illustrative categories or tags. Skill tags use the filled gray treatment.

Exit check: every displayed skill maps to source data, the grid collapses without overflow, and card heights follow content.

## Phase 4 — Experience and education

Present the real FourMinds Flutter internship from Summer 2025 and the verified education timeline using the experience-card language. Do not invent employers, responsibilities, dates, results, or extra roles. Technology tags use the outlined white treatment.

Exit check: all facts trace to repository content or user confirmation and metadata remains readable on small screens.

## Phase 5 — Projects

Preserve the existing GitHub API fetch, `projects.json` allowlist and ordering behavior, and verified details in `assets/data/projects.js`. Re-skin project presentation by extending the established card system rather than introducing a separate visual language.

Exit check: priority ordering and local fallback behavior are tested; no unverified metrics or architecture claims appear.

## Phase 6 — Contact

Re-skin the existing contact form without changing its verified EmailJS identifiers or submission behavior. Preserve the verified Tawk.to embed and direct contact alternatives.

Exit check: validation, pending, success, and failure states are accessible and the live service path is tested when network access permits.

## Phase 7 — Responsive pass

Complete mobile navigation, stack the hero to one column, collapse grids, adapt experience-card metadata, verify practical touch targets, and test narrow through wide viewports.

Exit check: no horizontal overflow, clipped content, or hover-only interaction remains.

## Phase 8 — Accessibility and final QA

Test semantic landmarks, heading order, keyboard flows, focus management, form labels and status messages, contrast, reduced motion, remote-service failure, and content loading. Review the whole site against `design/05-accessibility.md` and `design/06-quality-bar.md`.

Exit check: automated checks pass, representative screenshots are reviewed, and every applicable quality-bar item is satisfied.
