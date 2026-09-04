# Accessibility

## Structure

Use semantic landmarks and correctly ordered headings. Keep all essential content in the DOM, use lists for collections, and use buttons for actions. Links must describe their destination.

## Keyboard and focus

Navigation, menu controls, project actions, dialogs, résumé/social links, and every form control must work from the keyboard. Provide a visible `:focus-visible` treatment with sufficient contrast and more than a low-contrast border-color change. Escape closes dismissible overlays and focus returns to the trigger.

## Color and contrast

- `#111111` on `#FFFFFF`: 18.88:1.
- `#6B6B70` on `#FFFFFF`: 5.30:1 and suitable for normal text.
- `#8A8A90` on `#FFFFFF`: 3.43:1 and not suitable for normal-size essential text.
- `#E5E5E7` on `#FFFFFF`: 1.26:1 and structural only.

Use `#6B6B70` when small metadata must meet normal-text AA. Do not rely on the border token or green status dot alone to communicate state. Verify actual font size, weight, and background in the browser before sign-off.

## Forms and status

Every input has a persistent label. Required and invalid states are communicated in text, programmatically associated with the field, and not expressed by color alone. Submission status uses an appropriate live region without stealing focus. Preserve a direct email alternative.

## Media and icons

Give the portrait concise meaningful alternative text. Decorative graphics use empty alternative text or `aria-hidden`. Icon-only controls have accessible names. Video controls remain keyboard-accessible and video content should gain captions when a verified caption source is available.

## Responsive and motion

Interactive targets should be at least `44px` in one dimension where practical and have adequate separation. Content must reflow without two-dimensional scrolling at `320px` CSS width. Honor the behavior in `04-motion.md` when reduced motion is requested.

## Validation

Test keyboard-only navigation, zoom to 200%, narrow viewport reflow, screen-reader names and landmarks, form errors, dialog focus, and automated accessibility checks. Automated results supplement rather than replace manual review.
