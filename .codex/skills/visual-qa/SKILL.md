---
name: visual-qa
description: Perform screenshot-based visual, responsive, interaction, accessibility, and runtime acceptance testing for the light minimal portfolio.
---

# Visual QA

## Required context

Always read `design/DESIGN.md` and `design/06-quality-bar.md`. Read the feature-specific design document for every area under review and inspect `IMPLEMENTATION-PHASES.md` when determining phase completion.

## Review method

1. Serve the site using the repository workflow.
2. Inspect the rendered page; do not infer visual quality from source alone.
3. Capture representative desktop and narrow-width screenshots.
4. Check the console and failed local requests.
5. Exercise navigation, scrolling, projects, dialogs, form UI, keyboard access, touch targets, and reduced motion as applicable.
6. Run the relevant quality-bar, coherence, restraint, content-integrity, contrast, and rejection checks.

## Reporting

Separate blocking failures, significant issues, and minor polish. Cite affected files and observable evidence. Distinguish implemented code from verified behavior. Never mark a phase complete merely because files exist.

## Boundaries

This is a review skill. Do not implement fixes unless asked. Do not approve fabricated facts, untested claims, or screenshots that do not represent current code.
