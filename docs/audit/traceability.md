# Requirement traceability

Every functional requirement maps to an automated test or a manual check in [report.md](report.md). Status is updated at the end of each milestone.

| ID    | Requirement (short)                             | Milestone | Verified by                                                         | Status                               |
| ----- | ----------------------------------------------- | --------- | ------------------------------------------------------------------- | ------------------------------------ |
| FR-1  | Bar and line charts render as inline SVG        | M2        | TBD                                                                 | Planned                              |
| FR-2  | Responsive; reflows at 200% zoom and 320 px     | M2        | TBD                                                                 | Planned                              |
| FR-3  | Axis labels and units; no overlapping ticks     | M2        | TBD                                                                 | Planned                              |
| FR-4  | Patterns, dashes and markers distinguish series | M2        | TBD                                                                 | Planned                              |
| FR-5  | Optional direct labels                          | M2        | TBD                                                                 | Planned                              |
| FR-6  | Single tab stop                                 | M3        | TBD                                                                 | Planned                              |
| FR-7  | Arrow keys move between points and series       | M3        | TBD                                                                 | Planned                              |
| FR-8  | Home, End, Page Up, Page Down                   | M3        | TBD                                                                 | Planned                              |
| FR-9  | S repeats summary, T toggles table              | M3        | TBD                                                                 | Planned                              |
| FR-10 | Escape returns to container, keeps position     | M3        | TBD                                                                 | Planned                              |
| FR-11 | Focus indicator 3:1 and never clipped           | M3        | TBD                                                                 | Planned                              |
| FR-12 | Group or figure role, name, aria-describedby    | M3        | TBD                                                                 | Planned                              |
| FR-13 | Polite live-region point announcements          | M3        | TBD                                                                 | Planned                              |
| FR-14 | Summary present in accessibility tree           | M3        | TBD                                                                 | Planned                              |
| FR-15 | Decorative SVG hidden from AT                   | M3        | TBD                                                                 | Planned                              |
| FR-16 | Toggle button with aria-pressed; semantic table | M3        | TBD                                                                 | Planned                              |
| FR-17 | Table holds all values and units                | M3        | TBD                                                                 | Planned                              |
| FR-18 | Toggle keeps focus and announces change         | M3        | TBD                                                                 | Planned                              |
| FR-19 | light, dark, high-contrast themes; auto default | M2        | TBD                                                                 | Planned                              |
| FR-20 | 4.5:1 text and 3:1 graphics in every theme      | M2        | TBD                                                                 | Planned                              |
| FR-21 | No animation with reduced motion                | M2        | TBD                                                                 | Planned                              |
| FR-22 | Clear validation errors                         | M2        | TBD                                                                 | Planned                              |
| FR-23 | update() and destroy() without leaks            | M1        | tests/unit/createChart.test.ts (destroy cleanup; full update in M2) | Partial                              |
| FR-24 | Zero runtime deps; ESM, CJS and .d.ts           | M1        | `npm run build` output; package.json has no `dependencies`          | Done (CI check for deps added in M6) |
