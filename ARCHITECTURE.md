# Architecture & Stack Decision

## Chosen Stack
**Vanilla Three.js** (no React, no bundler) will be used for the Phase 3 black‑hole PoC.

## Rationale
- **Minimal migration cost** – the current portfolio is a single static HTML page with a handful of JS utilities. Adding a `<canvas>` and a few JS modules is far simpler than converting the whole site to a React application and introducing a build pipeline (Webpack/ Vite, JSX transpilation, etc.).
- **Rapid prototyping** – Three.js can be loaded via a CDN or an npm install and works directly in the browser, allowing us to iterate on shaders and post‑processing without the overhead of a React‑Three‑Fiber component hierarchy.
- **Future extensibility** – Should we later decide to overlay UI elements (menus, cards, etc.) we can still integrate React on top of the existing Three.js canvas, but the PoC’s primary goal is to showcase the 3‑D black‑hole experience, not UI composition.
- **Performance** – Removing the heavy React runtime reduces bundle size and improves initial load time, which helps meet the 60 FPS target on low‑end devices.

## Estimated Migration Effort
| Task | Approx. effort |
|------|----------------|
| Add Three.js canvas & minimal scene setup | ~0.5 day |
| Create modular Three.js source files (black‑hole, shaders, camera, post‑processing) | ~1 day |
| Integrate PoC into existing `index.html` (replace most UI with canvas) | ~0.5 day |
| **Total** | **≈ 2 days** |

If we were to adopt **React + React‑Three‑Fiber**, the effort would increase dramatically:
- Set up a React project (Vite/Next.js) – 0.5 day
- Port existing static HTML sections to React components – ~1‑2 days
- Add React‑Three‑Fiber bindings and rewrite the three‑js scene as components – ~1 day
- Configure bundler, ESLint, testing, etc. – 0.5 day
- **Total** ≈ 3‑4 days plus ongoing maintenance overhead.

## Excluded / Not Required Dependencies
- `react`, `react-dom`, `react-scripts` or any Next.js/Vite tooling.
- JSX/TSX loaders, Babel, or Webpack configuration.
- UI‑focused libraries such as `@emotion/react`, `styled-components`.
- State‑management libraries (Redux, Zustand) – not needed for a visual‑only PoC.

## Next Steps
1. **Implement the PoC** – create a minimal `src/` folder with modular Three.js files, GLSL shaders, and a `main.js` entry point that injects a `<canvas>` into the page.
2. **Run & verify** – launch locally, measure FPS, test on desktop and mobile, and report findings.

---