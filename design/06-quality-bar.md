# Quality Bar

Use this checklist after implementing a phase. A feature is not complete because it merely renders.

## Cross-cutting checklist

### Visual language

- [ ] The page is white with high-contrast black and gray typography.
- [ ] No gradient, emissive effect, dark-mode treatment, glass surface, decorative particle effect, or glow outside the availability dot appears.
- [ ] The green accent appears only as a truthful availability-status dot.
- [ ] Cards use a structural border and do not also use a shadow for the same job.
- [ ] Skill tags are filled gray and experience tags are outlined white.
- [ ] Spacing, radius, and type follow `01-visual-language.md`.

### Content

- [ ] Every skill maps to `skills.json`.
- [ ] Project inclusion and ordering follow `projects.json`.
- [ ] Project claims use verified repository metadata only.
- [ ] Experience and education facts are real and correctly labeled.
- [ ] No roles, employers, dates, metrics, testimonials, or availability claims were invented.

### Layout and interaction

- [ ] The hero reads clearly before decoration and the portrait supports rather than dominates it.
- [ ] Skills use responsive content-sized cards; experience uses a single stacked list.
- [ ] Projects and contact extend the same design language.
- [ ] No horizontal overflow or clipped control appears at tested widths.
- [ ] Hover, focus, active, pending, success, error, and disabled states are distinct where applicable.
- [ ] No information or action depends on hover alone.

### Accessibility

- [ ] Landmarks and headings form a meaningful document outline.
- [ ] The complete experience works with keyboard only.
- [ ] Focus is always visible and returns correctly after dialogs.
- [ ] Normal text meets WCAG AA contrast; `#8A8A90` is not used for essential small text.
- [ ] Reduced-motion behavior has been tested.
- [ ] Remote data and service failures leave useful local content or instructions.

## Coherence check

Ask whether each feature belongs to the same calm, minimal, corporate-editorial system. Reject components that introduce a new palette, typeface, radius language, tag treatment, motion style, or decoration without a documented need.

## Restraint check

Before sign-off, identify one element, shadow, animation, label, or container that could be removed. Prefer clearer hierarchy and more whitespace over added ornament.

## Rejection criteria

Reject the result if any of these are true:

- It includes a dark presentation, visible gradient, glow, or technical-display styling from the superseded direction.
- A card uses both a prominent border and prominent shadow.
- Skills and experience tags have been visually unified.
- Reference-site example content appears as if it were Rouhan's content.
- Any skill, role, employer, date, achievement, metric, or testimonial was invented.
- Essential metadata uses a failing contrast combination.
- A menu, dialog, form, or primary action fails keyboard or touch use.
- The page resembles a generic template because spacing, hierarchy, and real content were not resolved carefully.

## Definition of done

A phase is done only when its implementation matches the governing design document, passes every applicable item above, has been checked in a served browser at representative widths, and has no unexplained console or local-request errors.
