# `04-environment.md`

````md
# Environment

## Purpose

The environment establishes the physical space surrounding the black hole.

The environment must make the black hole feel like an enormous object existing within a coherent three-dimensional universe.

The environment is NOT a decorative particle background.

---

# 1. Environment Hierarchy

The environment consists of:

```text
BACKGROUND
    ↓
DISTANT STARS
    ↓
MIDGROUND STARS
    ↓
BLACK HOLE
    ↓
ACCRETION DISK
    ↓
LENSING
    ↓
FOREGROUND / INTERACTION ELEMENTS
```

Depth must be visually perceptible.

---

# 2. Star Field

Stars should exist in actual three-dimensional space.

Avoid using a single flat star texture.

The star field should have:

- variable depth
- variable size
- subtle brightness variation
- non-uniform distribution
- enough density to reveal gravitational lensing

Avoid perfectly uniform random noise.

The distribution should feel spatially natural.

---

# 3. Star Motion

Stars should generally remain calm.

Movement should primarily come from:

- camera movement
- parallax
- gravitational effects

Do not continuously animate every star independently.

The universe should feel massive and slow.

---

# 4. Star Brightness

Most stars should be relatively dim.

A small number may be brighter.

This creates luminance hierarchy.

Avoid:

```text
10000 equally bright stars
```

because this produces visual noise and makes lensing difficult to perceive.

---

# 5. Depth

The environment should contain multiple depth layers.

Example:

```text
Layer 1
very distant stars

Layer 2
medium-distance stars

Layer 3
nearby stars / particles

Layer 4
black hole

Layer 5
accretion disk
```

Parallax should reveal this structure as the camera moves.

---

# 6. Gravitational Lensing

Lensing should modify actual environmental information.

The viewer should be able to observe:

```text
star
  ↓
distorted path
  ↓
black hole
```

rather than merely seeing a radial blur.

Lensing should:

- bend background information
- increase near the black hole
- diminish with distance
- preserve recognizable star structure where possible

---

# 7. Lensing Restraint

Lensing should not turn the entire scene into a vortex.

Avoid:

- extreme swirling
- psychedelic distortion
- excessive warping
- completely unreadable backgrounds

The viewer should still understand the scene.

---

# 8. Atmosphere

Optional atmospheric effects may include:

- extremely subtle dust
- faint volumetric haze
- extremely subtle distant nebula structures

These are secondary.

Do not introduce a colorful nebula unless explicitly justified by art direction.

The dominant palette remains black, white, gray, and controlled green where appropriate.

---

# 9. Background

The background should be predominantly black.

Do not use:

- generic space wallpapers
- photographic galaxies
- obvious nebula images
- stock astronomy backgrounds

Procedural rendering is preferred.

---

# 10. Post Processing

Allowed effects:

- restrained bloom
- subtle vignette
- subtle tone mapping
- subtle anti-aliasing
- controlled exposure

Post-processing must preserve detail.

Bloom must not erase the structure of the accretion disk.

---

# 11. Depth Cues

Use:

- scale
- parallax
- perspective
- brightness
- blur
- lensing
- occlusion
- camera movement

Do not rely exclusively on fog.

---

# 12. Environment Performance

The environment must support adaptive quality.

High quality:

- larger star field
- higher shader complexity
- enhanced lensing
- optional post-processing

Medium:

- reduced star count
- simplified shaders
- reduced post-processing

Low:

- simplified environment
- reduced particles
- reduced distortion
- fallback rendering if required

See `10-performance.md`.

---

# 13. Visual Quality Test

The environment passes only if:

- stars clearly have depth
- black hole dominates the scene
- lensing is perceptible
- background remains readable
- there is no obvious flat wallpaper
- there is no generic particle effect aesthetic
- atmosphere supports rather than competes with the black hole
````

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

---

# `06-motion.md`

````md
# Motion & Interaction

## Purpose

Motion gives the environment life.

Motion should communicate:

- scale
- gravity
- energy
- progression
- interaction

Motion is NOT decoration.

---

# 1. Motion Philosophy

Use fewer, better animations.

Every animation should have a purpose.

The experience should contain periods of relative stillness.

The contrast between stillness and movement is important.

---

# 2. Motion Hierarchy

Motion priority:

```text
1. Black-hole physical motion
2. Camera movement
3. Scroll progression
4. Environmental parallax
5. UI transitions
6. Micro-interactions
```

Lower-priority animations must never compete with higher-priority motion.

---

# 3. Black Hole

The black hole should have continuous subtle motion.

Possible motion:

- accretion disk rotation
- turbulence
- subtle luminosity variation
- lensing variation
- extremely subtle particle movement

Avoid rotating the entire black hole like a 3D logo.

---

# 4. Accretion Disk

The disk should communicate rotation.

Motion should contain:

- different apparent velocities
- procedural turbulence
- non-uniform structure

Avoid a single uniform rotating texture.

---

# 5. Idle State

When the user stops interacting:

- the environment should continue subtle motion
- the camera should settle
- UI should remain stable

Do not make the page feel dead.

Do not make every element continuously animate.

---

# 6. Scroll Motion

Scroll controls progression through the experience.

Scroll should influence:

- camera
- environment
- UI state
- project visibility
- object positioning

The relationship between scroll and motion should feel continuous.

---

# 7. UI Transitions

UI elements should:

- fade
- slide slightly
- scale subtly when appropriate

Avoid:

- dramatic bouncing
- elastic transitions everywhere
- excessive blur transitions
- aggressive zooms

Recommended duration:

```text
150–250ms
```

for micro-interactions.

Larger environmental transitions may take:

```text
500ms–1500ms+
```

depending on context.

---

# 8. Hover

Hover should communicate interactivity.

Examples:

- border changes
- subtle brightness increase
- small translation
- cursor change
- project node expansion

Avoid large scale changes.

Maximum UI scale change should generally remain around:

```text
1.00 → 1.02
```

---

# 9. Click

Click interactions should feel intentional.

A selected object may:

- brighten
- expand
- become isolated
- trigger camera movement

The transition should visually explain what happened.

---

# 10. Loading

Loading should establish the environment rather than display a generic spinner.

Possible:

```text
INITIALIZING SYSTEM
LOADING ENVIRONMENT
ESTABLISHING GRAVITATIONAL FIELD
```

Use sparingly.

Do not create a fake loading screen simply to appear technical.

---

# 11. Motion Restraint

Never animate an element merely because it is possible.

Avoid:

- perpetual floating
- constant pulsing
- constant shaking
- excessive particle motion
- infinite text animations
- random rotations

---

# 12. Reduced Motion

Respect:

```css
prefers-reduced-motion
```

When enabled:

- disable nonessential camera movement
- disable large transitions
- reduce environmental animation
- preserve essential interaction
- provide stable readable content

---

# 13. Motion Quality Bar

Motion should feel:

- intentional
- smooth
- weighted
- coherent
- connected to the environment

Reject motion that feels:

- random
- game-like
- flashy
- repetitive
- distracting
- mechanically linear
````

---

# `07-ui.md`

````md
# User Interface

## Purpose

The UI provides information and navigation without overpowering the 3D environment.

The interface should feel like a sophisticated observational instrument layered over the environment.

It is NOT a conventional dashboard.

---

# 1. UI Philosophy

The environment is primary.

The UI is secondary.

The UI should reveal information progressively as the visitor explores the environment.

Avoid covering the entire viewport with panels.

---

# 2. Navigation

Navigation should remain minimal.

Primary navigation:

```text
Home
About
Skills
Education
Work
Experience
Contact
```

The navigation may be visually simplified if the spatial navigation system replaces conventional sections.

---

# 3. Navigation Style

Default:

```text
font: Inter
color: #888888
```

Active:

```text
color: #FFFFFF
```

Interactive/selected:

```text
color: #00FF00
```

Avoid permanent green navigation text.

---

# 4. Navigation Position

Desktop:

- fixed/sticky near top
- sufficient breathing room
- visually lightweight

The navigation should not consume excessive vertical space.

---

# 5. Hero / Identity

The identity area should contain:

```text
technical label
name
role
short description
primary action
secondary links
```

Example conceptual structure:

```text
/* AI SYSTEMS ENGINEER */

Muhammad Rouhan

Building intelligent systems at the intersection
of LLMs, RAG, and production-grade AI.

[ VIEW WORK → ]
```

The exact content should come from the portfolio data.

---

# 6. HUD Elements

HUD elements may communicate:

- current section
- system state
- project identifier
- coordinates
- status
- progress

Examples:

```text
// SYSTEM STATUS
ONLINE

// CURRENT REGION
PROJECT DISCOVERY

// PROJECT 03
AUTOCREW
```

HUD elements must remain subtle.

---

# 7. Panels

Panels should use:

```text
background: rgba(10, 10, 10, 0.75–0.9)
border: 1px solid #2A2A2A
border-radius: 8px
```

Avoid opaque giant cards whenever transparency would work.

---

# 8. Project Information

Project information should prioritize:

1. Project name
2. What it does
3. Why it matters
4. Technical architecture
5. Technologies
6. Links

Do not present projects as simple skill-tag cards.

---

# 9. Buttons

## Primary

```text
background: #00FF00
color: #0A0A0A
font-weight: 600
border-radius: 8px
```

Hover:

- slight darkening
- slight scale
- arrow movement

Do not add enormous glow effects.

---

## Secondary

```text
background: transparent
border: 1px solid #2A2A2A
color: #FFFFFF
```

Hover:

```text
border: #00FF00
color: #00FF00
```

---

# 10. Links

Links should have obvious interactive states.

Default:

```text
#FFFFFF
```

Hover:

```text
#00FF00
```

Do not require hover-only information to understand the link.

---

# 11. Technical Labels

Use JetBrains Mono.

Examples:

```text
/* PROJECT */
[ACTIVE]
SYSTEM_03
v1.4
99.83% ACCURACY
```

Technical labels should be short.

---

# 12. Icons

Icons should be minimal.

Avoid icon-heavy interfaces.

Use icons only where they improve recognition.

---

# 13. UI Layering

Establish clear z-index layers:

```text
background
↓
3D environment
↓
environment effects
↓
HUD
↓
navigation
↓
modal/project entry
↓
accessibility controls
```

The UI must never accidentally interfere with WebGL pointer events.

---

# 14. Responsiveness

Desktop may use:

- side HUD
- large typography
- spatial project nodes
- expanded navigation

Mobile should use:

- compact navigation
- simplified HUD
- larger touch targets
- reduced visual density

See `09-layout.md`.

---

# 15. Accessibility

All UI must remain accessible independently of the 3D scene.

The DOM must contain meaningful content.

WebGL cannot be the only representation of portfolio information.

See `11-accessibility.md`.

---

# 16. Anti-Patterns

Do NOT create:

- dashboard layouts
- excessive cards
- glassmorphism everywhere
- giant floating panels
- neon borders everywhere
- excessive rounded pills
- animated UI for no reason
- inaccessible text over busy backgrounds
- UI that requires understanding the 3D scene to read basic information
````

---

# `08-projects.md`

````md
# Project Visualization

## Purpose

Projects are not merely portfolio cards.

They should become part of the computational environment.

The goal is to make the visitor explore projects rather than simply scroll through a list.

---

# 1. Project Philosophy

Each project represents a distinct computational system.

Project visualization should communicate:

- identity
- complexity
- architecture
- technology
- purpose

Do not create arbitrary 3D objects just to represent projects.

---

# 2. Project Nodes

Projects may be represented as spatial nodes surrounding or interacting with the black hole.

Conceptually:

```text
                  PROJECT
                     ●
                    /
                   /
        ● -------- ◎ -------- ●
                 BLACK
                 HOLE
        ● -------- ◎ -------- ●
                   \
                    \
                     ●
```

The actual arrangement should be compositionally designed rather than mechanically generated.

---

# 3. Node Design

A project node may contain:

- project identifier
- project title
- subtle visual symbol
- activity indicator

Example:

```text
PROJECT_01
AUTOCREW
●
```

Avoid giant floating cards.

---

# 4. Node Appearance

Nodes should visually belong to the environment.

They may use:

- dark geometry
- subtle green signal lighting
- restrained emissive materials
- small particles
- thin orbital paths

Do not make every node brightly glowing.

---

# 5. Node Hierarchy

Inactive:

```text
low brightness
subtle visibility
```

Hovered:

```text
slightly brighter
small scale increase
metadata appears
```

Selected:

```text
stronger contrast
environment de-emphasizes
camera transitions toward node
```

---

# 6. Project Discovery

Projects should become discoverable progressively.

Avoid showing every project at maximum prominence immediately.

The visitor should feel like they are discovering systems within the environment.

---

# 7. Project Entry

Selecting a project should transition from:

```text
environment
    ↓
project node
    ↓
project entry
    ↓
project architecture
```

The project detail view may visualize its architecture.

---

# 8. Architecture Visualization

Where appropriate, represent architecture as connected computational nodes.

Example:

```text
INPUT
  ↓
PROCESSING
  ↓
RETRIEVAL
  ↓
MODEL
  ↓
OUTPUT
```

For agentic systems:

```text
TASK
 ↓
DECOMPOSITION
 ↓
AGENT SELECTION
 ↓
TOOL ASSIGNMENT
 ↓
EXECUTION
 ↓
RESULT
```

Architecture diagrams should reflect the actual project.

Do not invent architecture that the project does not contain.

---

# 9. Project Content

Every project should expose:

```text
Name
Description
Problem
Solution
Architecture
Technologies
Results / Metrics
Repository
Demo (if available)
```

Prioritize the most meaningful information.

---

# 10. Metrics

Metrics should be presented only when meaningful.

Examples:

```text
99.83% ACCURACY
5 RETRIEVED DOCUMENTS
8 → 5 RERANKING
```

Never fabricate metrics.

---

# 11. Interaction

Hover:

- reveal project identity
- subtle highlight

Click:

- begin project entry transition

Escape:

- return to project discovery

Keyboard navigation must also be supported.

---

# 12. Spatial Relationship

Project nodes should feel connected to the black hole.

Possible relationships:

- orbital paths
- gravitational attraction
- radial positioning
- depth positioning
- subtle motion

Do not make the nodes look like random objects scattered around a scene.

---

# 13. Project Count

The visual system must handle an arbitrary number of projects.

Do not hard-code individual project positions into the core renderer.

Project data should remain data-driven.

---

# 14. Mobile

On mobile, spatial project interaction may be simplified.

Possible fallback:

```text
PROJECT_01
PROJECT_02
PROJECT_03
...
```

with subtle spatial effects retained where performance allows.

Content must remain fully accessible.

---

# 15. Quality Bar

A project visualization fails if:

- it looks like a random glowing sphere
- the 3D object has no relationship to the project
- the architecture is fabricated
- project information is difficult to read
- interaction feels gimmicky
- the environment becomes secondary to project cards
````

---

# `09-layout.md`

````md
# Layout & Responsive Composition

## Purpose

This document defines how the portfolio occupies the viewport across desktop, tablet, and mobile.

The portfolio is an immersive environment with HTML content layered over WebGL.

---

# 1. Layout Philosophy

The layout should prioritize:

```text
environment
+
negative space
+
readability
+
spatial composition
```

Do not attempt to fill every available pixel with UI.

Empty space is intentional.

---

# 2. Viewport

The WebGL canvas should generally occupy:

```text
100vw × 100vh
```

The canvas should remain behind the UI.

---

# 3. Main Container

Maximum content width:

```text
1400px
```

Desktop horizontal padding:

```text
40px
```

Content should remain centered when appropriate.

---

# 4. Section Spacing

Use generous spacing.

Preferred scale:

```text
8px
16px
24px
32px
40px
48px
60px
80px
120px
```

Large environmental transitions may use larger spatial intervals.

---

# 5. Desktop

Breakpoint:

```text
≥ 1200px
```

Characteristics:

- full visual experience
- large typography
- expanded navigation
- spatial project nodes
- large negative space
- full environment complexity

H1:

```text
4.5rem
```

---

# 6. Tablet

Breakpoint:

```text
768px–1199px
```

Adjust:

- typography
- horizontal padding
- project spacing
- HUD density
- camera distance

H1 may reduce toward:

```text
3rem–4rem
```

---

# 7. Mobile

Breakpoint:

```text
< 768px
```

Priorities:

1. readability
2. navigation
3. project content
4. interaction
5. environmental effects

Do not attempt to preserve every desktop effect.

---

# 8. Mobile Typography

H1:

```text
2.5rem
```

Potential range:

```text
2.25rem–3rem
```

depending on viewport.

Body:

```text
1rem
```

Do not make body text smaller merely to fit more content.

---

# 9. Navigation Mobile

Use a compact navigation mechanism.

Possible:

- menu button
- overlay navigation
- compact top navigation

Touch targets should be sufficiently large.

Do not compress seven navigation links into an unreadable horizontal row.

---

# 10. Content Width

Text should not span excessively wide areas.

Preferred readable width:

```text
45rem–60rem
```

depending on context.

---

# 11. WebGL + DOM

The architecture should separate:

```text
WebGL layer
```

from:

```text
DOM/UI layer
```

WebGL provides:

- environment
- black hole
- project visualization
- atmosphere

DOM provides:

- text
- navigation
- accessibility
- links
- detailed project content

---

# 12. Scrolling

Scrolling should remain natural.

Avoid trapping the user inside a custom scroll implementation unless there is a strong reason.

The experience may synchronize scroll position with the 3D scene.

---

# 13. Overflow

Avoid horizontal overflow.

The canvas must adapt to viewport changes.

DOM overlays must not accidentally create horizontal scrolling.

---

# 14. Safe Areas

Support mobile safe-area insets where necessary.

Example:

```css
padding-top: env(safe-area-inset-top);
```

---

# 15. Orientation

Portrait mobile is the primary mobile target.

Landscape should remain functional.

---

# 16. Responsive Environment

Responsive changes may include:

```text
Desktop
10k stars
full lensing
full post-processing

Tablet
5k stars
moderate lensing
reduced post-processing

Mobile
1k–3k stars
simplified lensing
minimal post-processing
```

Actual values should be determined through profiling.

---

# 17. Fallback Layout

If WebGL is unavailable or disabled:

The portfolio must still present:

- identity
- skills
- projects
- education
- experience
- contact

The 3D environment is an enhancement, not the only content layer.

---

# 18. Layout Quality Bar

Reject layouts where:

- UI covers the black hole unnecessarily
- text overlaps important environmental features
- mobile requires horizontal scrolling
- project content becomes unreadable
- typography becomes too small
- the desktop experience feels like a standard centered website
- responsive behavior is achieved by simply shrinking everything
````

---

# `10-performance.md`

````md
# WebGL Performance

## Purpose

The visual experience must be ambitious without becoming unusable.

Performance is a design constraint, not an afterthought.

---

# 1. Targets

Primary target:

```text
60 FPS
```

Acceptable minimum:

```text
30 FPS
```

The experience should feel smooth on capable desktop hardware.

Low-end devices should degrade gracefully.

---

# 2. Frame Time

Primary metric:

```text
60 FPS ≈ 16.67 ms/frame
30 FPS ≈ 33.33 ms/frame
```

Optimize frame time rather than relying exclusively on average FPS.

---

# 3. Quality Tiers

Implement:

```text
HIGH
MEDIUM
LOW
```

---

# 4. HIGH

Target:

```text
desktop / capable GPU
```

May enable:

- full star field
- detailed accretion shader
- full lensing
- bloom
- higher pixel ratio
- additional atmospheric effects

---

# 5. MEDIUM

Reduce:

- star count
- shader iterations
- post-processing
- particle density
- pixel ratio

Maintain the primary visual identity.

---

# 6. LOW

Prioritize:

- black hole silhouette
- basic accretion disk
- essential UI
- basic environment

Disable expensive secondary effects.

---

# 7. Star Count

Initial targets:

```text
HIGH
≤ 10,000

MEDIUM
≤ 5,000

LOW
≤ 3,000
```

These are starting limits, not guarantees.

Use profiling to determine appropriate values.

---

# 8. Pixel Ratio

Avoid blindly rendering at native high-DPI resolution.

Use a capped pixel ratio.

Example conceptual approach:

```text
HIGH
min(devicePixelRatio, 2)

MEDIUM
min(devicePixelRatio, 1.5)

LOW
min(devicePixelRatio, 1.25)
```

Adjust based on actual performance.

---

# 9. Draw Calls

Minimize draw calls where practical.

Prefer:

- instancing
- shared geometries
- shared materials
- batched objects

Avoid thousands of independent Mesh objects when instancing can achieve the same visual result.

---

# 10. Shader Complexity

Avoid unnecessarily expensive fragment shaders.

Be careful with:

- long loops
- high iteration noise
- ray marching
- multiple texture lookups
- expensive branching
- unnecessary precision

Shader quality must be balanced against pixel count.

---

# 11. Accretion Shader

The accretion disk should remain visually rich without requiring excessive procedural iterations.

Prefer efficient procedural techniques.

Do not add shader complexity merely because the GPU can theoretically handle it.

---

# 12. Lensing

Screen-space effects can become expensive at high resolution.

Lensing should be implemented efficiently.

Do not perform expensive calculations multiple times when a cheaper approximation produces an equivalent visual result.

---

# 13. Post Processing

Bloom should be optional.

Post-processing pipeline:

```text
HIGH
Bloom + AA + tone mapping

MEDIUM
Reduced bloom + AA

LOW
AA / tone mapping only where necessary
```

---

# 14. Adaptive Performance

Monitor frame time.

If sustained performance drops below the desired threshold:

1. reduce post-processing
2. reduce pixel ratio
3. reduce star count
4. reduce shader complexity
5. disable secondary effects

Do not immediately destroy the primary black-hole effect.

---

# 15. Initialization

Avoid blocking page interaction unnecessarily during initialization.

The DOM content should become available as soon as practical.

The WebGL environment may progressively initialize.

---

# 16. Resize

Resize handling must:

- update renderer dimensions
- update camera aspect ratio
- update projection matrix
- update composer dimensions
- avoid excessive resize calculations

Use debouncing/throttling where appropriate.

---

# 17. Memory

Dispose of unused:

- geometries
- materials
- textures
- render targets
- post-processing resources

especially when entering/exiting project visualizations.

---

# 18. Browser Compatibility

Support modern browsers with WebGL2 where possible.

Detect WebGL availability.

If unavailable:

```text
disable 3D rendering
preserve DOM experience
```

Do not display a broken canvas.

---

# 19. Performance Instrumentation

During development, expose:

- FPS
- frame time
- renderer information
- quality tier

Development diagnostics should not necessarily ship in production.

---

# 20. Performance Quality Bar

The experience fails performance review if:

- desktop consistently drops below 30 FPS
- scrolling causes severe frame spikes
- shader compilation visibly freezes the page
- mobile becomes unusable
- post-processing consumes disproportionate resources
- visual complexity exists without meaningful visual benefit
````

---

# `11-accessibility.md`

````md
# Accessibility & Fallback

## Purpose

The portfolio must remain usable regardless of:

- WebGL support
- device capability
- input method
- vision
- motion sensitivity
- keyboard usage

The 3D environment is an enhancement.

The content itself must remain accessible.

---

# 1. Core Principle

No essential portfolio information may exist exclusively inside WebGL.

The DOM must contain meaningful semantic content.

This includes:

- name
- role
- about information
- skills
- education
- projects
- experience
- contact information

---

# 2. Semantic HTML

Use semantic elements where appropriate:

```html
<header>
<nav>
<main>
<section>
<article>
<footer>
```

Do not build the entire interface from generic `<div>` elements.

---

# 3. Navigation

Navigation must be keyboard accessible.

Users must be able to:

- reach every navigation item
- activate navigation
- determine current section
- return to previous sections

---

# 4. Focus

Keyboard focus must be clearly visible.

Do not remove:

```css
outline: none;
```

without replacing it with an equally visible focus indicator.

Preferred focus treatment:

```text
green outline
or
green border
```

---

# 5. Keyboard Interaction

Support:

```text
Tab
Shift + Tab
Enter
Space
Escape
Arrow keys where appropriate
```

Project nodes that are clickable must have an accessible DOM equivalent.

---

# 6. Project Nodes

Do not make WebGL meshes the only project interaction.

Each project must have a DOM-accessible representation.

Example:

```html
<button>
  AutoCrew
</button>
```

The button may trigger the same project-entry behavior as the 3D node.

---

# 7. Screen Readers

Use meaningful labels.

Avoid exposing decorative WebGL elements as meaningful content.

Decorative canvas:

```html
aria-hidden="true"
```

when appropriate.

The DOM provides the actual content.

---

# 8. Canvas

The WebGL canvas should not be the only source of information.

If the canvas is interactive, provide accessible controls outside it.

---

# 9. Color Contrast

Maintain sufficient contrast for:

- body text
- navigation
- buttons
- metadata
- focus indicators

Do not rely exclusively on green to communicate meaning.

---

# 10. Color Independence

Never communicate state solely through:

```text
green vs gray
```

Use:

- text
- icons
- labels
- borders
- position
- state attributes

where appropriate.

---

# 11. Reduced Motion

Respect:

```text
prefers-reduced-motion
```

When enabled:

- disable nonessential camera movement
- minimize transitions
- stop decorative particle movement
- reduce lensing animation
- maintain readable static composition

Essential interactions must remain functional.

---

# 12. Reduced Visual Complexity

Provide an experience that remains usable on:

- low-end devices
- reduced-motion environments
- disabled WebGL
- mobile devices

---

# 13. WebGL Failure

Detect WebGL failure gracefully.

Fallback should present a conventional but visually consistent version of the portfolio.

Fallback should include:

```text
Identity
About
Skills
Education
Projects
Experience
Contact
```

The fallback must not appear broken.

---

# 14. Touch

Touch targets should be sufficiently large.

Avoid interactions that depend on:

- precise cursor positioning
- hover-only behavior
- tiny project nodes

---

# 15. Hover Independence

Important information must not be available only on hover.

Anything revealed on hover should also be available through:

- click
- keyboard
- focus

---

# 16. Motion Safety

Avoid:

- rapid flashing
- intense camera movement
- sudden zooming
- high-frequency visual changes

The environment should remain comfortable for prolonged viewing.

---

# 17. Loading States

Loading states must communicate meaningful progress without blocking access unnecessarily.

Avoid requiring users to wait for the complete 3D environment before accessing essential content.

---

# 18. External Links

External links should clearly communicate that they leave the portfolio.

Use accessible labels where necessary.

Example:

```text
GitHub — opens GitHub
LinkedIn — opens LinkedIn
```

---

# 19. Accessibility Quality Bar

The portfolio fails accessibility review if:

- essential information exists only in WebGL
- project nodes cannot be keyboard accessed
- focus is invisible
- navigation requires mouse input
- reduced motion is ignored
- WebGL failure produces a blank page
- important information depends only on hover
- mobile interaction requires precise cursor-like control
````

---

## One important change I'd make to your project structure

At this point, your design directory becomes:

````text
design/
├── DESIGN.md
├── 01-art-direction.md
├── 02-visual-language.md
├── 03-black-hole.md
├── 04-environment.md
├── 05-camera.md
├── 06-motion.md
├── 07-ui.md
├── 08-projects.md
├── 09-layout.md
├── 10-performance.md
├── 11-accessibility.md
└── 12-quality-bar.md
````

