---

# `10-performance.md`

````md
# WebGL Performance

## Purpose

The visual experience must be ambitious without becoming unusable.

Performance is a design constraint, not an afterthought.

---

# 1. Targets

Primary target:

```text
60 FPS
```

Acceptable minimum:

```text
30 FPS
```

The experience should feel smooth on capable desktop hardware.

Low-end devices should degrade gracefully.

---

# 2. Frame Time

Primary metric:

```text
60 FPS ≈ 16.67 ms/frame
30 FPS ≈ 33.33 ms/frame
```

Optimize frame time rather than relying exclusively on average FPS.

---

# 3. Quality Tiers

Implement:

```text
HIGH
MEDIUM
LOW
```

---

# 4. HIGH

Target:

```text
desktop / capable GPU
```

May enable:

- full star field
- detailed accretion shader
- full lensing
- bloom
- higher pixel ratio
- additional atmospheric effects

---

# 5. MEDIUM

Reduce:

- star count
- shader iterations
- post-processing
- particle density
- pixel ratio

Maintain the primary visual identity.

---

# 6. LOW

Prioritize:

- black hole silhouette
- basic accretion disk
- essential UI
- basic environment

Disable expensive secondary effects.

---

# 7. Star Count

Initial targets:

```text
HIGH
≤ 10,000

MEDIUM
≤ 5,000

LOW
≤ 3,000
```

These are starting limits, not guarantees.

Use profiling to determine appropriate values.

---

# 8. Pixel Ratio

Avoid blindly rendering at native high-DPI resolution.

Use a capped pixel ratio.

Example conceptual approach:

```text
HIGH
min(devicePixelRatio, 2)

MEDIUM
min(devicePixelRatio, 1.5)

LOW
min(devicePixelRatio, 1.25)
```

Adjust based on actual performance.

---

# 9. Draw Calls

Minimize draw calls where practical.

Prefer:

- instancing
- shared geometries
- shared materials
- batched objects

Avoid thousands of independent Mesh objects when instancing can achieve the same visual result.

---

# 10. Shader Complexity

Avoid unnecessarily expensive fragment shaders.

Be careful with:

- long loops
- high iteration noise
- ray marching
- multiple texture lookups
- expensive branching
- unnecessary precision

Shader quality must be balanced against pixel count.

---

# 11. Accretion Shader

The accretion disk should remain visually rich without requiring excessive procedural iterations.

Prefer efficient procedural techniques.

Do not add shader complexity merely because the GPU can theoretically handle it.

---

# 12. Lensing

Screen-space effects can become expensive at high resolution.

Lensing should be implemented efficiently.

Do not perform expensive calculations multiple times when a cheaper approximation produces an equivalent visual result.

---

# 13. Post Processing

Bloom should be optional.

Post-processing pipeline:

```text
HIGH
Bloom + AA + tone mapping

MEDIUM
Reduced bloom + AA

LOW
AA / tone mapping only where necessary
```

---

# 14. Adaptive Performance

Monitor frame time.

If sustained performance drops below the desired threshold:

1. reduce post-processing
2. reduce pixel ratio
3. reduce star count
4. reduce shader complexity
5. disable secondary effects

Do not immediately destroy the primary black-hole effect.

---

# 15. Initialization

Avoid blocking page interaction unnecessarily during initialization.

The DOM content should become available as soon as practical.

The WebGL environment may progressively initialize.

---

# 16. Resize

Resize handling must:

- update renderer dimensions
- update camera aspect ratio
- update projection matrix
- update composer dimensions
- avoid excessive resize calculations

Use debouncing/throttling where appropriate.

---

# 17. Memory

Dispose of unused:

- geometries
- materials
- textures
- render targets
- post-processing resources

especially when entering/exiting project visualizations.

---

# 18. Browser Compatibility

Support modern browsers with WebGL2 where possible.

Detect WebGL availability.

If unavailable:

```text
disable 3D rendering
preserve DOM experience
```

Do not display a broken canvas.

---

# 19. Performance Instrumentation

During development, expose:

- FPS
- frame time
- renderer information
- quality tier

Development diagnostics should not necessarily ship in production.

---

# 20. Performance Quality Bar

The experience fails performance review if:

- desktop consistently drops below 30 FPS
- scrolling causes severe frame spikes
- shader compilation visibly freezes the page
- mobile becomes unusable
- post-processing consumes disproportionate resources
- visual complexity exists without meaningful visual benefit
````