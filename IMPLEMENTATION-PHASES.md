# IMPLEMENTATION-PHASES.md

This is the execution plan for building the design system defined in
`design/` into the codebase. Each phase lists: what to build, which
design docs govern it, and exactly which files/folders to touch.

Work phases in order. Do not start a phase until the previous one
passes `design/12-quality-bar.md` for the parts it covers.

---

## Phase 0 — Module Resolution Decision (blocking, do first)

**Problem:** `ARCHITECTURE.md` mandates vanilla Three.js with no
bundler, but `package.json` lists `three` as an npm dependency and
`src/main.js` presumably does `import * as THREE from "three"` — a
bare specifier that browsers cannot resolve without either a bundler
or an import map.

**Decide one:**

- **Option A (recommended, stays true to `ARCHITECTURE.md`):** Keep
  `package.json`'s `three` dependency for editor intellisense only.
  In `index.html`, add an import map pointing bare `"three"` /
  `"three/addons/"` specifiers at the matching version on a CDN
  (jsdelivr/unpkg). No build step, ships as-is.
- **Option B:** Introduce a minimal dev-only static server that
  rewrites bare imports from `node_modules` (e.g. Vite in
  `--build=false` static mode, or `es-dev-server`). Still no bundling
  of output, but adds a tool dependency `ARCHITECTURE.md` explicitly
  ruled out — only do this if Option A's version-pinning becomes
  painful.

**Where:** `index.html` (import map), `package.json` (mark `three` as
`devDependencies` if going with Option A, since it's not actually
shipped from `node_modules`).

**Docs:** none (tooling decision, not design) — but re-read
`ARCHITECTURE.md` before deciding.

---

## Phase 1 — Rendering Core Completion

Fix the three components already scaffolded in `src/scene/` before
building anything on top of them. This is the highest-priority visual
work per the priority order in `design/DESIGN.md`.

**Where:**
- `src/scene/BlackHole/BlackHole.js`
- `src/scene/AccretionDisk/AccretionDisk.js`
- `src/scene/StarField/StarField.js`
- `src/main.js` (lensing pass, bloom tuning)

**Docs:** `03-black-hole.md`, `04-environment.md`, `10-performance.md`,
`12-quality-bar.md`

**Tasks:**
- `BlackHole.js`: add photon-ring / Fresnel rim glow at the horizon
  edge; make sure the silhouette itself reads as pure black core, not
  a flat-shaded sphere.
- `AccretionDisk.js`: this is your team's own flagged gap — current
  `RingGeometry` + noise reads as a torus/donut, which `03-black-hole.md`
  explicitly rejects. Rebuild radial UVs, add multi-octave turbulence,
  non-uniform brightness (hot inner edge vs. dim outer edge), and
  break the perfect ring silhouette with noise-driven opacity falloff
  so depth reads even from a flat angle.
- `StarField.js`: replace uniform sphere distribution with layered
  depth (near/mid/far per `04-environment.md` §5), brightness
  hierarchy (few bright, most dim — §4), and make sure lensing in
  `main.js` actually bends star **UV/screen positions**, not just a
  generic post-process blur (§6 of `04-environment.md` — this is
  currently "post-process only," flagged as a gap).
- `main.js`: cap pixel ratio, confirm bloom threshold doesn't wash out
  disk detail (`04-environment.md` §10).

**Exit check:** run `12-quality-bar.md` §2 "Environment" checklist
before moving on.

---

## Phase 2 — Camera Rig & State Machine

Replace the static `OrbitControls` camera with the state-driven rig
the design calls for.

**Where (new files):**
- `src/scene/Camera/CameraRig.js` — position/target/fov interpolation,
  damping
- `src/scene/Camera/CameraStates.js` — the keyframe data: ARRIVAL,
  ORBIT, IDENTITY, PROJECT_DISCOVERY, PROJECT_ENTRY, EXPERIENCE,
  CONTACT (§4–§11 of `05-camera.md`)
- Edit `src/main.js` — remove `OrbitControls` import/usage, mount
  `CameraRig` instead

**Docs:** `05-camera.md`, `01-art-direction.md`, `06-motion.md`,
`10-performance.md`

**Tasks:**
- Implement damped interpolation (target → smoothed position), not
  direct assignment (`05-camera.md` §14).
- Define each camera state's position/target/fov/movement-intensity
  as data, not inline magic numbers scattered through `main.js`.
- Add cursor-parallax input, capped to "subtle" per §13 — this hook
  gets gated by `prefers-reduced-motion` in Phase 8, but wire the
  cap now.
- Off-center default composition for ARRIVAL — don't default to dead
  center (§2, §16).

**Exit check:** `12-quality-bar.md` §2 "Camera" checklist.

---

## Phase 3 — Scroll-Driven Motion System

Connects scroll position to the camera rig continuously (no discrete
jumps).

**Where (new file):**
- `src/systems/ScrollController.js` — reads `window.scrollY`,
  computes progress, interpolates between `CameraStates` keyframes,
  dispatches a `section-change` event
- Edit `src/main.js` — instantiate `ScrollController`, feed its output
  into `CameraRig` every frame

**Docs:** `06-motion.md`, `05-camera.md`, `11-accessibility.md`

**Tasks:**
- Continuous interpolation per `05-camera.md` §12 — no `scroll 40% →
  teleport`.
- Respect `prefers-reduced-motion` here at the source (§12 of
  `06-motion.md`): when set, shorten easing distance/time rather than
  disabling scroll response entirely.
- Idle-state ambient motion (disk rotation, star twinkle) must keep
  running independent of scroll input (§5 of `06-motion.md`).

**Exit check:** `12-quality-bar.md` §2 "Motion" checklist.

---

## Phase 4 — Visual Language / CSS Rewrite

Replace the old navy/purple/gradient `style.css` with the tokens and
rules from `02-visual-language.md`. Do this **before** touching
`index.html` markup so Phase 5 has a finished system to apply.

**Where:**
- `assets/css/style.css` — full rewrite (or start a parallel
  `assets/css/main.css` and delete `style.css` once the cutover in
  Phase 5 is complete — cleaner than patching in place given it's
  "~1460 lines, partially updated")
- Delete: `assets/js/app.js` (Particle.js, already disabled — the old
  particle background is an anti-pattern per `02-visual-language.md`
  §13 and `04-environment.md` §9) and `assets/js/particles.min.js`

**Docs:** `02-visual-language.md`, `09-layout.md`

**Tasks:**
- Color tokens, type scale, border/surface/glow rules exactly as
  specified — no navy/purple/orange-yellow gradients left anywhere.
- Spacing scale + container widths from `09-layout.md` §3–§4.
- Responsive breakpoints (§5–§8 of `09-layout.md`) — build them into
  the token system now, even though content doesn't use them until
  Phase 5.
- Do not touch `experience/style.css` yet — flagged as a duplication
  problem, addressed in Phase 5's structural decision.

**Exit check:** `12-quality-bar.md` §2 "Visual Identity" and "Layout"
checklists (layout only partially testable until Phase 5).

---

## Phase 5 — New `index.html` Structure, Nav, HUD, Real Content

This is the integration point: old page → new page, 3D scene mounted,
real content wired in.

**Where:**
- `index.html` — rewrite: semantic sections, `<canvas>` mount point
  for the scene, telemetry nav, HUD elements
- `assets/js/script.js` — refactor: keep the GitHub API fetch /
  EmailJS / Tawk.to logic (it's real, working integration — don't
  rebuild it), strip Typed.js/ScrollReveal/jQuery dependence if the
  new motion system replaces their job; split into smaller modules if
  it's grown unwieldy (e.g. `assets/js/content.js` for data rendering,
  `assets/js/nav.js` for nav/HUD state)
- `src/main.js` — export an init function `index.html` can call after
  DOM ready, or self-init on module load
- **Decision point:** `experience/` is a standalone sub-page that
  duplicates main-site code. The design's core principle ("the 3D
  environment IS the portfolio," `DESIGN.md`) implies this should
  fold into the single continuous scroll journey rather than stay a
  separate route. Recommend merging its content into the main
  `#experience` section now and deleting the `experience/` folder,
  rather than maintaining two parallel implementations through every
  future phase.

**Docs:** `07-ui.md`, `02-visual-language.md`, `09-layout.md`,
`11-accessibility.md`

**Tasks:**
- Nav: minimal telemetry-style, default/active/interactive color
  states per `07-ui.md` §3.
- HUD: system-status style labels, used sparingly (§6).
- Semantic HTML throughout (`<header>`, `<nav>`, `<main>`, `<section>`,
  `<article>`, `<footer>`) — not a div soup (`11-accessibility.md` §2).
- Wire real data: `skills.json`, `projects.json` + GitHub API (keep
  existing priority-list logic), education/experience/contact info —
  no invented content anywhere.
- z-index layering exactly per `07-ui.md` §13.

**Exit check:** `12-quality-bar.md` §2 "UI" checklist, plus the
Three-Act Test (§3) — this is the first phase where that test is
meaningful.

---

## Phase 6 — Project System (Nodes, Entry, Architecture Viz)

**Where (new files):**
- `src/scene/Projects/ProjectNode.js` — single node mesh + hover/select
  states
- `src/scene/Projects/ProjectField.js` — data-driven placement of all
  nodes relative to the black hole (reads from a data source, not
  hardcoded positions)
- `src/ui/ProjectPanel.js` (or extend `assets/js/content.js`) — DOM
  panel showing project detail; this is also the accessible fallback
  for the 3D nodes
- Data: extend `projects.json` or add `assets/data/projects.js` with
  real per-project detail (problem/solution/architecture/tech) —
  **before writing this file, get the real FileChat/MedlineAI
  architecture details from Rouhan; do not fabricate them**
  (`08-projects.md` §8, §10 — "never fabricate metrics")

**Docs:** `08-projects.md`, `05-camera.md`, `06-motion.md`,
`07-ui.md`

**Tasks:**
- Node appearance/hierarchy (inactive/hovered/selected) per §4–§5.
- Every clickable 3D node gets a real `<button>` DOM equivalent
  (`11-accessibility.md` §6) — build this at the same time as the 3D
  node, not as an afterthought.
- Project entry camera transition uses the `PROJECT_ENTRY` state from
  Phase 2's `CameraStates.js`.
- Architecture diagram only for projects where real architecture info
  exists (§8 — "reflect the actual project").

**Exit check:** `12-quality-bar.md` §2 "Projects" checklist.

---

## Phase 7 — Responsive & Mobile Reduction

**Where:**
- `src/main.js` — quality-tier detection (device/GPU heuristics)
- `src/scene/**` — each component reads its tier and adjusts (star
  count, disk shader complexity, lensing on/off)
- `assets/css/style.css` — mobile nav overlay, breakpoint rules
  (should already exist as tokens from Phase 4; this phase applies
  them)

**Docs:** `09-layout.md`, `10-performance.md`, `04-environment.md`

**Tasks:**
- HIGH/MEDIUM/LOW tiers wired end-to-end per `10-performance.md`
  §3–§7 (star count caps, pixel ratio caps, post-processing on/off).
- Mobile nav: compact menu, large touch targets (`09-layout.md` §9).
- Mobile project fallback: flat list per `08-projects.md` §14 if
  spatial interaction is disabled at this tier.

**Exit check:** `12-quality-bar.md` §2 "Layout" and "Performance"
checklists, on an actual low-end/mobile device — not just resized
desktop Chrome.

---

## Phase 8 — Accessibility & WebGL Fallback

**Where:**
- `src/main.js` — WebGL support detection (try/catch around renderer
  init), dispatch a `no-webgl` state
- `index.html` — `.no-webgl` fallback markup (already-semantic content
  from Phase 5 should mostly just work; add a static CSS background
  for the canvas's absence)
- `assets/css/style.css` — focus-visible states, `.no-webgl` styles,
  verify contrast ratios

**Docs:** `11-accessibility.md`, `10-performance.md`, `09-layout.md`

**Tasks:**
- Full checklist from `11-accessibility.md` §19 — keyboard nav, visible
  focus, no hover-only info, `prefers-reduced-motion` verified (not
  assumed) across camera/motion/particle systems built in Phases 1–3.
- WebGL failure must render the full semantic page, not a blank canvas
  (§13).
- Screen-reader pass: decorative canvas gets `aria-hidden="true"`,
  content lives in DOM (§7).

**Exit check:** `12-quality-bar.md` §2 "Accessibility" checklist +
Rejection Criteria (§6) — none of those seven conditions should be true.

---

## Phase 9 — Performance Pass & Instrumentation

**Where:**
- `src/main.js` — resize debouncing, dispose geometries/materials on
  section change or project exit
- Optional dev-only: `src/debug/Stats.js` — FPS/frame-time overlay,
  gated behind a `?debug` query param or `import.meta.env.DEV` check
  so it never ships to production (`10-performance.md` §19)

**Docs:** `10-performance.md`, `12-quality-bar.md`

**Tasks:**
- Profile real frame time, not just "feels smooth."
- Confirm resize handling updates renderer, camera aspect, projection
  matrix, and composer size together (§16).
- Dispose unused resources when entering/exiting project views (§17).

**Exit check:** `12-quality-bar.md` §2 "Performance" checklist, with
actual FPS numbers recorded.

---

## Phase 10 — Final QA Against `12-quality-bar.md`

**Where:** no code changes — review only. Optionally track sign-off in
a new `design/QA-LOG.md`.

**Docs:** `12-quality-bar.md` (full document), re-check
`01-art-direction.md` for tone.

**Tasks:**
- Run every section of `12-quality-bar.md`: cross-cutting checklist
  (§2), Three-Act Test (§3), Coherence Check (§4), Restraint Check
  (§5), Rejection Criteria (§6).
- Explicitly try to remove one thing per §5 before calling it done.

---

## Summary Table

| Phase | What | Primary location |
|---|---|---|
| 0 | Module resolution decision | `index.html`, `package.json` |
| 1 | Fix black hole / disk / stars / lensing | `src/scene/**`, `src/main.js` |
| 2 | Camera rig + state machine | `src/scene/Camera/` (new) |
| 3 | Scroll → camera controller | `src/systems/ScrollController.js` (new) |
| 4 | CSS rewrite to design tokens | `assets/css/style.css` |
| 5 | New `index.html`, nav, HUD, real content | `index.html`, `assets/js/script.js` |
| 6 | Project nodes + entry + architecture | `src/scene/Projects/` (new) |
| 7 | Responsive + quality tiers | `src/main.js`, `assets/css/style.css` |
| 8 | Accessibility + WebGL fallback | `src/main.js`, `index.html`, `assets/css/style.css` |
| 9 | Performance pass | `src/main.js` |
| 10 | Final QA | review only |

Do not skip ahead to Phase 5 or 6 while Phase 1's accretion disk still
reads as a donut — the design docs are explicit that this is a
rejection criterion, and everything downstream (camera framing,
project node placement near the disk) will be tuned around whatever
the disk actually looks like.