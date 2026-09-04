# Layout

## Page frame

Use normal document flow with a wide centered container of approximately `1200px` to `1400px`, protected by responsive inline gutters. Major sections receive approximately `5rem` to `6rem` of desktop block padding.

Section headings and introductions are centered. Introductions stay near `55ch` to `60ch` and may wrap to two lines. Body content may use narrower measures where readability benefits.

## Navigation

The navigation spans the top of the viewport and is sticky or fixed. It uses a white background and `1px` bottom border in `#E5E5E7`.

- Left: text-only wordmark/name in medium-weight black text.
- Right: Home, Skills, Experience, Projects, and Contact links at roughly `2rem` gaps.
- Optional utility control: a circular icon button only when it has a real function. Do not implement a theme switch because the approved design is light-only.
- Mobile: replace the horizontal links with an accessible menu button and a simple white menu surface. Preserve logical source order and practical touch targets.

## Hero

Desktop uses two columns: text and actions on the left, large circular portrait on the right, with an approximately `50/55` visual split. The left column contains the availability pill, two-line heading, short supporting copy, CTA row, and social icons. A very subtle flat `#F7F7F8` wash may sit behind the text area.

On narrow screens, stack content into one column, keep the written introduction before the portrait in reading order, and prevent the floating badge from clipping.

## Skills

Place the centered heading and introduction above a responsive card grid.

- Desktop: three columns.
- Intermediate widths: two columns when card content remains comfortable.
- Narrow widths: one column.
- Gap: about `1.5rem` on both axes.
- Cards size to content; do not force equal heights or a fixed row count.

## Experience

Use one full-width column of stacked cards with roughly `1.25rem` to `1.5rem` between cards. Inside each card, align role/company at left and date/location at right on wider screens. Stack the metadata beneath the main title block on narrow screens.

Education may reuse this anatomy only when it remains truthfully labeled and does not imply employment.

## Projects and contact

These sections were not supplied in the visual reference. Extend the established container, centered-heading, border, radius, spacing, and button rules. Do not invent a competing layout or decorative motif.

## Responsive checks

Test at content-driven breakpoints rather than device names. The layout must retain readable line lengths, no horizontal overflow, visible focus, unclipped dialogs, and touch targets of at least `44px` in either dimension where practical.
