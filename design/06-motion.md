---

# `06-motion.md`

````md
# Motion & Interaction

## Purpose

Motion gives the environment life.

Motion should communicate:

- scale
- gravity
- energy
- progression
- interaction

Motion is NOT decoration.

---

# 1. Motion Philosophy

Use fewer, better animations.

Every animation should have a purpose.

The experience should contain periods of relative stillness.

The contrast between stillness and movement is important.

---

# 2. Motion Hierarchy

Motion priority:

```text
1. Black-hole physical motion
2. Camera movement
3. Scroll progression
4. Environmental parallax
5. UI transitions
6. Micro-interactions
```

Lower-priority animations must never compete with higher-priority motion.

---

# 3. Black Hole

The black hole should have continuous subtle motion.

Possible motion:

- accretion disk rotation
- turbulence
- subtle luminosity variation
- lensing variation
- extremely subtle particle movement

Avoid rotating the entire black hole like a 3D logo.

---

# 4. Accretion Disk

The disk should communicate rotation.

Motion should contain:

- different apparent velocities
- procedural turbulence
- non-uniform structure

Avoid a single uniform rotating texture.

---

# 5. Idle State

When the user stops interacting:

- the environment should continue subtle motion
- the camera should settle
- UI should remain stable

Do not make the page feel dead.

Do not make every element continuously animate.

---

# 6. Scroll Motion

Scroll controls progression through the experience.

Scroll should influence:

- camera
- environment
- UI state
- project visibility
- object positioning

The relationship between scroll and motion should feel continuous.

---

# 7. UI Transitions

UI elements should:

- fade
- slide slightly
- scale subtly when appropriate

Avoid:

- dramatic bouncing
- elastic transitions everywhere
- excessive blur transitions
- aggressive zooms

Recommended duration:

```text
150–250ms
```

for micro-interactions.

Larger environmental transitions may take:

```text
500ms–1500ms+
```

depending on context.

---

# 8. Hover

Hover should communicate interactivity.

Examples:

- border changes
- subtle brightness increase
- small translation
- cursor change
- project node expansion

Avoid large scale changes.

Maximum UI scale change should generally remain around:

```text
1.00 → 1.02
```

---

# 9. Click

Click interactions should feel intentional.

A selected object may:

- brighten
- expand
- become isolated
- trigger camera movement

The transition should visually explain what happened.

---

# 10. Loading

Loading should establish the environment rather than display a generic spinner.

Possible:

```text
INITIALIZING SYSTEM
LOADING ENVIRONMENT
ESTABLISHING GRAVITATIONAL FIELD
```

Use sparingly.

Do not create a fake loading screen simply to appear technical.

---

# 11. Motion Restraint

Never animate an element merely because it is possible.

Avoid:

- perpetual floating
- constant pulsing
- constant shaking
- excessive particle motion
- infinite text animations
- random rotations

---

# 12. Reduced Motion

Respect:

```css
prefers-reduced-motion
```

When enabled:

- disable nonessential camera movement
- disable large transitions
- reduce environmental animation
- preserve essential interaction
- provide stable readable content

---

# 13. Motion Quality Bar

Motion should feel:

- intentional
- smooth
- weighted
- coherent
- connected to the environment

Reject motion that feels:

- random
- game-like
- flashy
- repetitive
- distracting
- mechanically linear
````