# Motion

Motion is supporting feedback, not a defining visual layer. The page uses normal browser scrolling and normal document flow.

## Allowed behavior

- Links and buttons may change background, border, or text color with a short transition.
- Cards may use a slight border or background change on hover/focus when interactive.
- Content may use a restrained fade with a small upward translation when it first enters the viewport, but only if it improves orientation.
- Menus and dialogs may use short opacity or position transitions that do not delay access.
- The small availability dot may emit a restrained repeating pulse that expands and returns to its resting state.

Do not use bounce, dramatic scale, long parallax, scroll hijacking, staged camera movement, continuous ambient animation, or decorative motion.

## Timing

Keep interaction feedback brief, generally around `150ms` to `220ms`, using a simple ease-out curve. Motion must not be required to understand state.

## Reduced motion

Under `prefers-reduced-motion: reduce`, remove nonessential transforms and entrance effects and make state changes immediate or nearly immediate. Navigation, menus, dialogs, and forms must remain fully functional.

## Review question

For every animation, identify the user-facing purpose. If removing it does not reduce clarity, remove it.
