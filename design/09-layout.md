---

# `09-layout.md`

````md
# Layout & Responsive Composition

## Purpose

This document defines how the portfolio occupies the viewport across desktop, tablet, and mobile.

The portfolio is an immersive environment with HTML content layered over WebGL.

---

# 1. Layout Philosophy

The layout should prioritize:

```text
environment
+
negative space
+
readability
+
spatial composition
```

Do not attempt to fill every available pixel with UI.

Empty space is intentional.

---

# 2. Viewport

The WebGL canvas should generally occupy:

```text
100vw × 100vh
```

The canvas should remain behind the UI.

---

# 3. Main Container

Maximum content width:

```text
1400px
```

Desktop horizontal padding:

```text
40px
```

Content should remain centered when appropriate.

---

# 4. Section Spacing

Use generous spacing.

Preferred scale:

```text
8px
16px
24px
32px
40px
48px
60px
80px
120px
```

Large environmental transitions may use larger spatial intervals.

---

# 5. Desktop

Breakpoint:

```text
≥ 1200px
```

Characteristics:

- full visual experience
- large typography
- expanded navigation
- spatial project nodes
- large negative space
- full environment complexity

H1:

```text
4.5rem
```

---

# 6. Tablet

Breakpoint:

```text
768px–1199px
```

Adjust:

- typography
- horizontal padding
- project spacing
- HUD density
- camera distance

H1 may reduce toward:

```text
3rem–4rem
```

---

# 7. Mobile

Breakpoint:

```text
< 768px
```

Priorities:

1. readability
2. navigation
3. project content
4. interaction
5. environmental effects

Do not attempt to preserve every desktop effect.

---

# 8. Mobile Typography

H1:

```text
2.5rem
```

Potential range:

```text
2.25rem–3rem
```

depending on viewport.

Body:

```text
1rem
```

Do not make body text smaller merely to fit more content.

---

# 9. Navigation Mobile

Use a compact navigation mechanism.

Possible:

- menu button
- overlay navigation
- compact top navigation

Touch targets should be sufficiently large.

Do not compress seven navigation links into an unreadable horizontal row.

---

# 10. Content Width

Text should not span excessively wide areas.

Preferred readable width:

```text
45rem–60rem
```

depending on context.

---

# 11. WebGL + DOM

The architecture should separate:

```text
WebGL layer
```

from:

```text
DOM/UI layer
```

WebGL provides:

- environment
- black hole
- project visualization
- atmosphere

DOM provides:

- text
- navigation
- accessibility
- links
- detailed project content

---

# 12. Scrolling

Scrolling should remain natural.

Avoid trapping the user inside a custom scroll implementation unless there is a strong reason.

The experience may synchronize scroll position with the 3D scene.

---

# 13. Overflow

Avoid horizontal overflow.

The canvas must adapt to viewport changes.

DOM overlays must not accidentally create horizontal scrolling.

---

# 14. Safe Areas

Support mobile safe-area insets where necessary.

Example:

```css
padding-top: env(safe-area-inset-top);
```

---

# 15. Orientation

Portrait mobile is the primary mobile target.

Landscape should remain functional.

---

# 16. Responsive Environment

Responsive changes may include:

```text
Desktop
10k stars
full lensing
full post-processing

Tablet
5k stars
moderate lensing
reduced post-processing

Mobile
1k–3k stars
simplified lensing
minimal post-processing
```

Actual values should be determined through profiling.

---

# 17. Fallback Layout

If WebGL is unavailable or disabled:

The portfolio must still present:

- identity
- skills
- projects
- education
- experience
- contact

The 3D environment is an enhancement, not the only content layer.

---

# 18. Layout Quality Bar

Reject layouts where:

- UI covers the black hole unnecessarily
- text overlaps important environmental features
- mobile requires horizontal scrolling
- project content becomes unreadable
- typography becomes too small
- the desktop experience feels like a standard centered website
- responsive behavior is achieved by simply shrinking everything
````