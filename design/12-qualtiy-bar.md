# Quality Bar

## Purpose

This document is the final gate a feature passes through before it can
be considered done.

It does not introduce new rules. It consolidates the quality bars
already defined in `01` through `11` into a single review checklist,
plus a small number of judgments that only make sense at the whole-
experience level (first-impression, coherence, restraint).

Use this file at the end of a task, not at the start of one. Build
against the domain-specific document first; use this one to check
your work.

---

# 1. How To Use This Document

Before marking any feature complete, run it through:

```text
1. The relevant per-domain quality bar (already in that file)
2. The cross-cutting checks in this document
3. The three-act test (Section 3)
```

If a feature fails any check below, it is not done — even if it
"looks cool" or "technically works."

---

# 2. Cross-Cutting Checklist

Work through every row that applies to the feature you built.

## Visual Identity

```text
[ ] Background remains overwhelmingly black/near-black
[ ] DOM chrome remains monochrome; approved portrait and technology-logo color stays contained to media
[ ] White carries primary content and interactive emphasis
[ ] No new background color was introduced without a stated reason
[ ] Typography uses only the two defined typefaces, in their defined roles
[ ] No pill shapes, no giant rounded cards, no glassmorphism stacks
```

## Environment

```text
[ ] Stars visibly occupy multiple depth layers, not one flat plane
[ ] The black hole reads as the dominant object in the frame
[ ] Lensing bends recognizable background detail — it is not just a blur
[ ] Lensing does not turn the scene into a vortex or become unreadable
[ ] The scene is not a "generic particle.js" wallpaper
```

## Camera

```text
[ ] Camera motion is slow, damped, and continuous — no teleporting
[ ] Scroll produces interpolated motion, not discrete jumps
[ ] The black hole never feels like a small floating 3D model
[ ] Composition is off-center where that serves the shot, not centered by default
[ ] Cursor influence is subtle — it does not behave like first-person control
[ ] Nothing about scrolling induces nausea (test at normal scroll speed)
```

## Motion

```text
[ ] Every animation on this feature has a stated purpose
[ ] The page still has moments of relative stillness
[ ] Idle state keeps subtle ambient motion — nothing looks frozen or dead
[ ] No element animates merely because it was possible to animate it
[ ] prefers-reduced-motion removes nonessential movement and is verified, not assumed
```

## UI

```text
[ ] The 3D environment is still visible around this UI, not covered by it
[ ] Panels use transparency/thin borders rather than opaque heavy cards
[ ] Interactive states (default / hover / active) are all present and distinct
[ ] No information is communicated by hover alone
[ ] Technical/mono labels are short — not paragraphs set in JetBrains Mono
```

## Projects

```text
[ ] Each project node has a stated relationship to the black hole/environment
[ ] No metric, stat, or architecture detail was invented
[ ] Project data drives the visualization — no hard-coded per-project positions
[ ] Every spatial/3D project interaction has a DOM-accessible equivalent
```

## Layout

```text
[ ] No horizontal overflow at any tested breakpoint
[ ] Mobile was not achieved by uniformly shrinking the desktop layout
[ ] Text line length stays within the preferred readable width
[ ] Empty/negative space is present and intentional, not accidentally filled
```

## Performance

```text
[ ] Feature was profiled, not just "runs fine on my machine"
[ ] Desktop holds close to 60 FPS; mobile/low-end degrades gracefully, not catastrophically
[ ] Pixel ratio is capped, not rendered at raw devicePixelRatio
[ ] Quality tier (HIGH/MEDIUM/LOW) has a defined behavior for this feature
[ ] No unnecessary draw calls, texture lookups, or shader iterations were added
```

## Accessibility

```text
[ ] Feature is fully usable with WebGL disabled
[ ] Feature is fully usable with keyboard only
[ ] Focus state is visible and matches the defined focus treatment
[ ] Feature does not rely on color alone to communicate state
[ ] No essential content exists only inside the canvas
```

---

# 3. The Three-Act Test

Independent of the checklist, run this qualitative test on any change
that affects first-load, camera, or overall composition.

## Act One — First 3 Seconds

```text
Does the visitor immediately understand this is not a template
portfolio with a 3D background bolted on?
```

If the honest answer is "it looks like a nice hero image," the
feature has not cleared the bar, regardless of how it was built.

## Act Two — First 10 Seconds

```text
Do they understand WHO this is and roughly WHAT they do,
without needing to scroll through paragraphs?
```

## Act Three — First 30–60 Seconds

```text
Have they discovered at least one project, and does the experience
feel backed by real engineering rather than a demo scene?
```

Final impression should be specific and memorable — not "nice
portfolio," but something that names what made it distinctive.

---

# 4. Coherence Check

A feature can pass every individual checklist item and still fail
here. Ask:

```text
Does this feature feel like it belongs to the same universe as
everything else on the page?
```

Signs it does not:

- it introduces a color, shape language, or motion style not defined
  in `02-visual-language.md` or `06-motion.md`
- it was clearly built by "adding a cool effect" rather than by
  answering a need from `01-art-direction.md`
- removing it would not be missed — it is decoration, not signal

If a feature fails the coherence check, the fix is almost always to
remove or simplify it, not to add more around it to justify it.

---

# 5. Restraint Check

Before shipping, actively look for one thing to remove.

```text
[ ] Could any glow be reduced or removed without losing meaning?
[ ] Could any animation be cut without the page feeling incomplete?
[ ] Could any panel become more transparent, or removed entirely?
[ ] Is there a simpler version of this feature that reads just as clearly?
```

Chanel's rule applies: before leaving the house, remove one
accessory. If nothing can be removed, that itself is worth a second
look — it usually means something was over-built.

---

# 6. Rejection Criteria

Reject a feature outright — do not ship it "for now" — if any of the
following are true:

```text
[ ] It looks like a random glowing 3D object with no stated purpose
[ ] It works only with a mouse and has no keyboard/DOM equivalent
[ ] It invents content (metrics, architecture, employers, stats) not
    present in the real portfolio data
[ ] It causes sustained sub-30 FPS on a mid-range laptop
[ ] It ignores prefers-reduced-motion
[ ] It produces a blank or broken page when WebGL is unavailable
[ ] It could be mistaken for a generic AI-portfolio template
    (glass cards, purple gradients, stock particle background)
```

---

# 7. Definition of Done

A feature is done only when:

```text
1. It satisfies its own domain document(s) (e.g. 03, 05, 08 — whichever govern it)
2. It passes every applicable row in Section 2
3. It survives the Three-Act Test (Section 3)
4. It passes the Coherence Check (Section 4)
5. At least one thing was considered for removal (Section 5)
6. None of the Rejection Criteria apply (Section 6)
```

Skipping straight to "it renders and doesn't crash" is not sufficient
for this project. The bar is whether a technically sophisticated
visitor would say "this is actually engineered" — not just "this
works."
