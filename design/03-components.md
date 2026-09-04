# Components

Reference examples describe anatomy, not portfolio content. Labels, claims, dates, technologies, and links must come from verified repository data or user confirmation.

## Navigation bar

A full-width white bar with a `1px solid #E5E5E7` bottom edge. The left side is a text wordmark with no icon. The right side contains the primary section links at approximately `2rem` spacing. Active, hover, and focus states must remain monochrome and clearly visible.

The reference includes a circular theme control, but the approved site is light-only. Omit that control unless another verified function is assigned to it.

## Availability pill

A fully rounded `#F0F0F1` pill with a `1px solid #E5E5E7` edge and a small leading status symbol. Use availability copy only when it is current. The green status dot is the site's only color accent.

## Buttons

Primary actions use `#111111` with white text and an `8px` to `10px` radius. Secondary actions use white, a `#E5E5E7` border, and `#111111` text. A leading download icon may support the résumé action. Labels remain explicit even when icons are present.

## Social icon controls

Use circular outline controls approximately `40px` to `44px` in diameter with a `#E5E5E7` border. Provide accessible names and visible hover/focus treatment. External links retain safe `target` and `rel` attributes.

## Hero portrait

Crop a real existing portrait into a large circle. Use a soft, low-opacity shadow and no hard decorative ring. A white, softly shadowed availability badge may overlap the bottom edge, with a small green dot and dark text. Ensure the badge does not obscure the face or clip at mobile widths.

## Section heading

Use a centered bold heading at `2.5rem` to `3rem` on desktop followed by a centered `#6B6B70` introduction constrained to about `55ch` to `60ch`. Write copy from verified experience rather than adopting claims from the reference screenshots.

## Skill card

The container is white with `1px solid #E5E5E7`, about `12px` radius, approximately `1.5rem` padding, and no meaningful shadow.

The header row has a small black outline icon near `20px`, followed by the category title at `1.1rem` to `1.15rem` and weight `600`. Below it, tags wrap with about `0.5rem` gaps. Tags use `#F0F0F1`, `#111111`, about `6px` radius, `0.35rem 0.75rem` padding, and `0.8rem` to `0.85rem` medium text.

Derive categories and icon meanings from the actual entries in `skills.json`. The reference site's example skills are prohibited as source content.

## Experience card

The container is white with `1px solid #E5E5E7`, about `12px` radius, `1.75rem 2rem` padding, and no card shadow.

The top row contains:

- Left: a small briefcase outline icon, verified role title in semibold black, and verified company name immediately below in slightly quieter black text.
- Right: date and location as two right-aligned rows with small calendar and location icons. Use contrast-safe metadata text.

Below that, use one to three concise sentences in `#6B6B70` at `0.95rem` to `1rem` with `1.6` line-height. Technology tags sit last and use white backgrounds, `1px solid #E5E5E7`, `#111111`, about `6px` radius, `0.3rem 0.7rem` padding, and `0.8rem` to `0.85rem` medium text.

Only the real FourMinds Flutter internship from Summer 2025 is currently approved as employment content. Education may use related card structure but must remain clearly identified as education. Do not add roles to fill space.

## Icons

Use inline outline SVG icons with `currentColor`, consistent stroke width, and no decorative fill. Hide purely decorative icons from assistive technology; otherwise give the control or icon an accessible name.
