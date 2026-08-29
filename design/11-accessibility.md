---

# `11-accessibility.md`

````md
# Accessibility & Fallback

## Purpose

The portfolio must remain usable regardless of:

- WebGL support
- device capability
- input method
- vision
- motion sensitivity
- keyboard usage

The 3D environment is an enhancement.

The content itself must remain accessible.

---

# 1. Core Principle

No essential portfolio information may exist exclusively inside WebGL.

The DOM must contain meaningful semantic content.

This includes:

- name
- role
- about information
- skills
- education
- projects
- experience
- contact information

---

# 2. Semantic HTML

Use semantic elements where appropriate:

```html
<header>
<nav>
<main>
<section>
<article>
<footer>
```

Do not build the entire interface from generic `<div>` elements.

---

# 3. Navigation

Navigation must be keyboard accessible.

Users must be able to:

- reach every navigation item
- activate navigation
- determine current section
- return to previous sections

---

# 4. Focus

Keyboard focus must be clearly visible.

Do not remove:

```css
outline: none;
```

without replacing it with an equally visible focus indicator.

Preferred focus treatment:

```text
green outline
or
green border
```

---

# 5. Keyboard Interaction

Support:

```text
Tab
Shift + Tab
Enter
Space
Escape
Arrow keys where appropriate
```

Project nodes that are clickable must have an accessible DOM equivalent.

---

# 6. Project Nodes

Do not make WebGL meshes the only project interaction.

Each project must have a DOM-accessible representation.

Example:

```html
<button>
  AutoCrew
</button>
```

The button may trigger the same project-entry behavior as the 3D node.

---

# 7. Screen Readers

Use meaningful labels.

Avoid exposing decorative WebGL elements as meaningful content.

Decorative canvas:

```html
aria-hidden="true"
```

when appropriate.

The DOM provides the actual content.

---

# 8. Canvas

The WebGL canvas should not be the only source of information.

If the canvas is interactive, provide accessible controls outside it.

---

# 9. Color Contrast

Maintain sufficient contrast for:

- body text
- navigation
- buttons
- metadata
- focus indicators

Do not rely exclusively on green to communicate meaning.

---

# 10. Color Independence

Never communicate state solely through:

```text
green vs gray
```

Use:

- text
- icons
- labels
- borders
- position
- state attributes

where appropriate.

---

# 11. Reduced Motion

Respect:

```text
prefers-reduced-motion
```

When enabled:

- disable nonessential camera movement
- minimize transitions
- stop decorative particle movement
- reduce lensing animation
- maintain readable static composition

Essential interactions must remain functional.

---

# 12. Reduced Visual Complexity

Provide an experience that remains usable on:

- low-end devices
- reduced-motion environments
- disabled WebGL
- mobile devices

---

# 13. WebGL Failure

Detect WebGL failure gracefully.

Fallback should present a conventional but visually consistent version of the portfolio.

Fallback should include:

```text
Identity
About
Skills
Education
Projects
Experience
Contact
```

The fallback must not appear broken.

---

# 14. Touch

Touch targets should be sufficiently large.

Avoid interactions that depend on:

- precise cursor positioning
- hover-only behavior
- tiny project nodes

---

# 15. Hover Independence

Important information must not be available only on hover.

Anything revealed on hover should also be available through:

- click
- keyboard
- focus

---

# 16. Motion Safety

Avoid:

- rapid flashing
- intense camera movement
- sudden zooming
- high-frequency visual changes

The environment should remain comfortable for prolonged viewing.

---

# 17. Loading States

Loading states must communicate meaningful progress without blocking access unnecessarily.

Avoid requiring users to wait for the complete 3D environment before accessing essential content.

---

# 18. External Links

External links should clearly communicate that they leave the portfolio.

Use accessible labels where necessary.

Example:

```text
GitHub — opens GitHub
LinkedIn — opens LinkedIn
```

---

# 19. Accessibility Quality Bar

The portfolio fails accessibility review if:

- essential information exists only in WebGL
- project nodes cannot be keyboard accessed
- focus is invisible
- navigation requires mouse input
- reduced motion is ignored
- WebGL failure produces a blank page
- important information depends only on hover
- mobile interaction requires precise cursor-like control
````