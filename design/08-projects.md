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
- subtle neutral signal lighting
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

The displayed collection should remain curated and data-driven:

```text
PREMIUM / END-TO-END
```

Only complete premium projects explicitly listed in `projects.json` appear in the portfolio. The collection is labelled once at the group level; individual cards do not repeat the category.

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
