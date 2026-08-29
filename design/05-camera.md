---

# `05-camera.md`

````md
# Camera Direction

## Purpose

The camera is the primary mechanism for communicating scale, depth, and cinematic progression.

The camera should feel like an observer moving through an astronomical environment.

It should NOT behave like a conventional website camera.

---

# 1. Camera Philosophy

Camera movement should be:

- slow
- deliberate
- smooth
- massive
- physically believable
- cinematic

Avoid:

- rapid movement
- constant spinning
- random camera shakes
- excessive zooming
- arbitrary movement
- arcade-like camera controls

---

# 2. Initial Composition

The first viewport should immediately establish:

- enormous scale
- black hole as focal point
- large negative space
- spatial depth

The black hole does NOT need to be centered.

Off-center compositions are encouraged when they improve visual balance.

---

# 3. Scale

The black hole should feel enormous.

Scale should be communicated through:

- camera distance
- perspective
- star depth
- disk scale
- slow relative movement
- environmental parallax

Do not make the black hole feel like a small 3D model floating in space.

---

# 4. Camera States

The experience may use the following conceptual states:

```text
ARRIVAL
ORBIT
IDENTITY
PROJECT_DISCOVERY
PROJECT_ENTRY
EXPERIENCE
CONTACT
```

Each state should define:

- camera position
- camera target
- distance
- orientation
- movement intensity
- environment behavior

---

# 5. ARRIVAL

The visitor begins at a relatively distant viewpoint.

Goals:

- establish scale
- reveal the environment
- create curiosity

Movement should be minimal.

The black hole should feel distant and massive.

---

# 6. ORBIT

The camera may move slightly around the black hole.

The orbit must be extremely slow.

Do not continuously rotate the camera at a noticeable constant speed.

The viewer should perceive motion over time rather than immediately notice an animation loop.

---

# 7. IDENTITY

When presenting personal identity:

- camera movement should slow
- composition should become stable
- typography should become more prominent
- the black hole remains visible

The UI should never completely obscure the environment.

---

# 8. PROJECT DISCOVERY

The camera should begin revealing the spatial relationship between projects and the black hole.

Movement can become slightly more directional.

Project nodes should appear naturally within the environment rather than abruptly spawning around the viewport.

---

# 9. PROJECT ENTRY

When a project is selected:

- camera movement should accelerate slightly
- the selected project should become dominant
- surrounding elements should de-emphasize
- transition should remain smooth

Avoid sudden teleportation.

---

# 10. EXPERIENCE

The camera may pull back or transition to a calmer composition.

The goal is readability.

The camera must not move so much that reading becomes uncomfortable.

---

# 11. CONTACT

Contact should feel like the conclusion of the journey.

The environment should become calmer.

The UI should become the primary interaction layer while retaining the surrounding environment.

---

# 12. Scroll Mapping

Scroll should drive a continuous timeline.

Avoid discrete jumps:

```text
scroll 40%
→ teleport camera
```

Prefer interpolation:

```text
scroll 39%
→ state A

scroll 40%
→ blend A/B

scroll 41%
→ state B
```

Camera properties should be interpolated smoothly.

---

# 13. Cursor Influence

Cursor movement may subtly influence:

- camera orientation
- parallax
- environment position

Cursor movement must NOT directly control the camera like a first-person game.

Maximum movement should remain subtle.

---

# 14. Damping

Camera movement should use smoothing/damping.

Avoid directly setting camera position to scroll position without interpolation.

Preferred conceptual model:

```text
target position
      ↓
damped interpolation
      ↓
camera position
```

---

# 15. Mobile

On mobile:

- reduce camera movement
- reduce perspective extremes
- avoid rapid transitions
- prioritize readability
- support touch scrolling

The cinematic experience should survive without requiring desktop precision.

---

# 16. Camera Quality Bar

Reject camera behavior if:

- the black hole feels small
- movement feels like a demo scene
- camera constantly spins
- scrolling causes nausea
- transitions visibly jump
- composition is centered by default without reason
- UI readability is sacrificed for movement
````