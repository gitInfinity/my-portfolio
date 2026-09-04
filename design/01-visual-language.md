# Visual Language

## Foundation

Use a clean geometric or humanist sans-serif. Inter is the selected primary face with system sans-serif fallbacks. Use the browser-default root size (`1rem = 16px`). Do not introduce a monospace display face.

The palette is deliberately narrow:

| Token | Value | Use |
|---|---:|---|
| Page background | `#FFFFFF` | Main background and cards |
| Soft wash | `#F7F7F8` | Optional flat hero-area wash; do not convert it into a visible gradient |
| Primary text | `#111111` | Headings, emphasized text, controls |
| Secondary text | `#6B6B70` | Body copy and essential small metadata |
| Muted metadata | `#8A8A90` | Nonessential or sufficiently large metadata only |
| Hairline border | `#E5E5E7` | One-pixel dividers, card borders, secondary controls |
| Filled tag | `#F0F0F1` | Skill tags and the hero availability pill |

The availability indicator may use one small green status dot with a localized soft halo and pulse. Do not spread that green into headings, links, cards, skill tags, or experience tags. Skills and experience remain monochrome.

## Contrast note

Against `#FFFFFF`, `#111111` is 18.88:1 and `#6B6B70` is 5.30:1. Both pass WCAG AA for normal text. `#8A8A90` is 3.43:1 and therefore fails AA for normal-size text; use `#6B6B70` for essential metadata or increase size/weight and verify the rendered result. `#E5E5E7` is structural, never the sole visible cue for a required state.

## Type scale

- Hero heading: large, bold, two-line composition; choose the responsive size during implementation from the reference proportions and test it rather than inventing a fixed extraction value.
- Section heading: `2.5rem` to `3rem` desktop, weight `700`, centered, `#111111`.
- Section introduction: `1.05rem` to `1.1rem`, weight `400`, line length `55ch` to `60ch`, centered, `#6B6B70`.
- Card title: `1.1rem` to `1.15rem`, weight `600`, `#111111`.
- Card subtitle: about `1rem`, weight `500`, `#111111`.
- Card metadata: about `0.9rem`, weight `400`; use a contrast-safe text color.
- Card body: `0.95rem` to `1rem`, weight `400`, line-height `1.6`, `#6B6B70`.
- Tag text: `0.8rem` to `0.85rem`, weight `500`, `#111111`.

## Spacing

Use a compact scale derived from the extracted component dimensions:

- `0.35rem` — compact vertical tag padding
- `0.5rem` — tag gaps
- `0.7rem` to `0.75rem` — tag horizontal padding
- `1.25rem` to `1.5rem` — card/grid gaps
- `1.5rem` — skill-card padding
- `1.75rem` to `2rem` — experience-card padding
- `5rem` to `6rem` — desktop section block padding

Use intermediate spacing only when layout needs it. Preserve generous empty space; do not fill gaps with decoration.

## Shape and borders

- Cards: about `12px` radius and `1px solid #E5E5E7`.
- Buttons: `8px` to `10px` radius.
- Small skill and technology tags: about `6px` radius, not full pills.
- Availability labels: fully rounded.
- Portrait: circular.
- Social icon controls: circular, about `40px` to `44px` square.

Cards are defined by borders, not shadows. Shadows are absent or nearly imperceptible except for the portrait and its floating badge, which may use a soft, low-opacity shadow.

## Controls and tags

- Primary button: `#111111` background with `#FFFFFF` text.
- Secondary button: `#FFFFFF` background, `1px solid #E5E5E7`, `#111111` text.
- Skill tag: `#F0F0F1` background, no border or only a visually negligible one.
- Experience technology tag: `#FFFFFF` background with `1px solid #E5E5E7`.

The two tag styles are intentionally different and must not be unified.

## Prohibited treatments

Do not add gradients, dark-mode styling, glassmorphism, neon color, glow outside the availability indicator, text shadow, heavy card shadows, oversized rounding, decorative particles, or stock AI imagery.
