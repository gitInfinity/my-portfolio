---
name: visual-qa
description: Perform screenshot-based visual, responsive, interaction, accessibility, and runtime acceptance testing for the portfolio against its design quality bar. Use for review and sign-off rather than feature implementation.
---

# Visual QA

## Purpose

Use this skill to decide whether implemented work actually passes the portfolio's design and runtime requirements.

## Required Context

Always read:

- `design/01-art-direction.md`
- `design/12-qualtiy-bar.md`

Read the feature-specific design document for every area under review. Inspect `IMPLEMENTATION-PHASES.md` when determining phase completion.

## Review Method

1. Serve the site over HTTP using the repository's supported workflow.
2. Inspect the real rendered page; do not infer visual quality from source code.
3. Capture representative screenshots at desktop and mobile widths.
4. Check browser console and failed requests.
5. Exercise navigation, scrolling, projects, overlays, contact UI, keyboard access, and reduced motion as applicable.
6. Run the relevant quality-bar sections, Three-Act Test, coherence check, restraint check, and rejection criteria.

## Reporting

Separate findings into blocking failures, significant issues, and minor polish. Cite the affected file or subsystem and observable evidence. Distinguish implemented code from verified behavior. Never mark a phase complete merely because its files exist.

When asked for sign-off, record the environment and concrete results in `design/QA-LOG.md`; create it only when the user requested QA/sign-off or the active implementation phase requires it.

## Boundaries

This is a review skill. Do not implement fixes unless the user also asks for changes. Do not approve fabricated project facts, untested performance claims, or screenshots that do not represent the current code.
