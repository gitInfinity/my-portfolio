# Portfolio QA Log

## 2026-08-30 — Phase 10 sign-off

### Environment

- Playwright Chromium
- Desktop viewport: 1440 × 900
- Mobile viewport: 390 × 844 with touch/mobile emulation
- Constrained rendering: Chromium software renderer, automatically assigned LOW quality
- Static server: `node server.cjs` at `http://127.0.0.1:8000`

### Automated results

- WebGL initialized without local request, module, shader, or runtime errors.
- Eight skills rendered from `skills.json`.
- Two priority projects rendered when the GitHub API was network-restricted.
- Desktop and mobile horizontal overflow: 0 px.
- The project dialog opened from its DOM control and closed with Escape.
- Mobile navigation synchronized its visible control and `aria-expanded` state.
- Reduced-motion mode retained the full scene and semantic interactions.
- WebGL-disabled Chromium entered `.no-webgl` while preserving the full DOM portfolio.
- Constrained LOW-tier cadence: 35.3 FPS / 28.36 ms per frame in the final recorded run.

Run artifacts are generated in ignored `qa-artifacts/`:

- `desktop-hero.png`
- `desktop-work.png`
- `desktop.png`
- `mobile.png`
- `mobile-menu.png`
- `fallback.png`

### Quality-bar review

- Visual identity: black/graphite surfaces, white content, restrained signal green, and defined Inter/JetBrains Mono roles.
- Environment: opaque event horizon, depth-masked photon shell, asymmetric spiral accretion flow, layered deterministic stars, and tiered screen-space lensing.
- Camera: seven continuous damped states, an off-center arrival, project focus, and bounded pointer input.
- Motion: delta-time-driven ambient flow, stable idle UI, and live reduced-motion updates.
- Projects: data-driven placement, DOM equivalents, keyboard/Escape support, and no invented architecture or metrics.
- Layout: semantic DOM over fixed WebGL, responsive mobile composition, and no overflow.
- Performance: capped pixel ratio, adaptive HIGH/MEDIUM/LOW tiers, software-renderer detection, diagnostics, and complete disposal.
- Accessibility: skip link, semantic sections, visible focus, labeled controls, focus-trapped dialogs, and a WebGL fallback.

### Three-act test

1. First three seconds: the singularity and large off-center identity treatment establish a non-template experience.
2. First ten seconds: name, role, specialization, and the primary work action are visible without scrolling.
3. First minute: project discovery provides spatial nodes and equivalent repository controls.

### Restraint decisions

- Removed the duplicate accretion disk from `BlackHole`.
- Removed the legacy stylesheet and obsolete Particle.js/animation stack from the live page.
- Removed fabricated project architecture, technologies, accuracy, and latency claims.
- Disabled bloom and lensing on LOW rather than compromising the primary silhouette.

### External verification note

The mobile pass uses Chromium device/touch emulation and a software-rendered LOW tier. A physical-device spot check remains advisable after deployment.
