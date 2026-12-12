# Accessible charts library: build spec for Claude Code

Dec 12, 2026 · @Samarth

## 1. Overview

Accessichart (working name) is a small, zero-dependency TypeScript library that renders bar and line charts as SVG which screen-reader, keyboard-only, low-vision and color-blind users can fully use. It is published to npm, ships with a demo site and a documented accessibility audit, and serves as the main project in a portfolio for the Salesforce Product Accessibility Intern application.

**How to use this document:** give it to Claude Code as the build brief. Section 14 holds the rules Claude Code must follow, and section 13 holds the milestones and acceptance criteria.

**Goals**

- Charts that can be read, navigated and understood without sight or a mouse.
- A tiny API: one function call turns data into an accessible chart.
- Proof of quality: automated tests, a manual screen-reader audit, and a public report with before and after numbers.
- A published npm package with a clean README and a live demo.

**Non-goals for v1**

- Pie, scatter, map and 3D charts.
- Framework wrappers (React, Vue). Plain DOM first.
- Server-side rendering and animation-heavy effects.

## 2. Users and the problem

Most charts on the web are a single image or an SVG with no structure, so a screen-reader user hears nothing or "graphic". Dashboards and analytics, which are central to products like Salesforce and Tableau, depend on charts.

| User | What goes wrong today | What this library must give them |
| --- | --- | --- |
| Screen-reader user | Chart is silent or announced as an image | A text summary, a data table, and point-by-point announcements |
| Keyboard-only user | Hover tooltips cannot be reached | Full arrow-key navigation with visible focus |
| Low-vision user | Small text, low contrast, no zoom support | AA contrast, scalable text, reflow at 200% zoom |
| Color-blind user | Series told apart by color only | Patterns, markers and direct labels in addition to color |
| Cognitive or reading difficulty | Dense visuals with no explanation | A plain-language summary and a simple table view |
| Developer | Accessibility is hard to bolt on | One function call with accessible defaults |

## 3. Scope

v1 covers two chart types done thoroughly rather than many done shallowly.

| In scope (v1) | Out of scope (later) |
| --- | --- |
| Bar chart (single and grouped series) | Pie, donut, scatter, area, stacked |
| Line chart (1 to 4 series) | Maps, 3D, real-time streaming |
| Keyboard navigation and focus management | React, Vue, Angular wrappers |
| Live-region announcements | Server-side rendering |
| Auto-generated text summary | AI-generated summaries |
| Data-table view toggle | Export to PNG or PDF |
| Patterns and markers, not color alone | Custom animation system |
| Light, dark and high-contrast themes | Localization beyond English (structure ready, strings in one file) |
| `prefers-reduced-motion` support | Touch-gesture exploration |

## 4. Functional requirements

Each requirement has an ID so tests and the audit report can refer to it.

### 4.1 Rendering

- **FR-1:** Render a bar chart (one or more series) and a line chart (1 to 4 series) as inline SVG inside a container element the developer provides.
- **FR-2:** The chart is responsive: it fills its container width, reflows at 200% browser zoom and at 320 CSS pixel width without horizontal scrolling of the page.
- **FR-3:** Axes show labels and units. Tick labels never overlap; if they would, thin them out and keep the data table as the complete source.
- **FR-4:** Every series is distinguishable without color: bars use distinct fill patterns, lines use distinct dash styles and marker shapes. A legend shows the same patterns and markers.
- **FR-5:** Provide direct labels on the last point of each line (or on the bars) as an option, so a legend lookup is not required.

### 4.2 Keyboard navigation

- **FR-6:** The chart is a single tab stop. Tab enters it, and a second Tab leaves it.
- **FR-7:** Arrow Left and Right move between data points in the current series. Arrow Up and Down switch series.
- **FR-8:** Home and End jump to the first and last point. Page Up and Page Down jump by 10 percent of the points.
- **FR-9:** Press the key `S` to hear the chart summary again and `T` to toggle the data table.
- **FR-10:** Escape returns focus to the chart container without losing position.
- **FR-11:** The focused point has a visible indicator with at least 3:1 contrast against its surroundings and is never clipped.

### 4.3 Screen reader experience

- **FR-12:** The chart container has `role="group"` (or `role="figure"`), an accessible name from the chart title, and an `aria-describedby` pointing to the text summary.
- **FR-13:** When a point receives focus, a polite live region announces it, for example: "March, Cases: 420, up 12 percent from February. Point 3 of 12."
- **FR-14:** The text summary (see section 7) is available as visible-on-demand text and always present in the accessibility tree.
- **FR-15:** Decorative SVG elements are hidden from assistive technology (`aria-hidden="true"`) so the screen reader hears the structured content, not 200 separate shapes.

### 4.4 Data table view

- **FR-16:** A button (a real `<button>` with `aria-pressed`) toggles between chart view and a semantic `<table>` with `<caption>`, `<th scope="col">` and `<th scope="row">`.
- **FR-17:** The table contains all values and units, and is the canonical fallback for any user.
- **FR-18:** Toggling the view does not move focus unexpectedly: focus stays on the toggle button, and the change is announced.

### 4.5 Themes and motion

- **FR-19:** Built-in themes: `light`, `dark`, `high-contrast`. The default follows `prefers-color-scheme` and `prefers-contrast`.
- **FR-20:** All text meets 4.5:1 contrast and all graphical elements (bars, lines, markers, focus ring) meet 3:1 in every theme.
- **FR-21:** With `prefers-reduced-motion: reduce`, there is no animation at all.

### 4.6 Developer experience

- **FR-22:** Validate input data and throw clear, helpful errors (empty data, mismatched lengths, non-numeric values).
- **FR-23:** Expose `update(data)` and `destroy()` so charts can be changed and cleaned up without leaks.
- **FR-24:** Zero runtime dependencies. ESM and CommonJS builds plus TypeScript type declarations.

## 5. Public API

One factory function, one options object, one returned controller.

```ts
import { createChart } from "accessichart";

const chart = createChart(document.getElementById("chart")!, {
  type: "line",                 // "bar" | "line"
  title: "Support cases per month, 2026",
  description: "Monthly new support cases across all regions.", // optional extra context
  xLabel: "Month",
  yLabel: "Cases",
  unit: "cases",                // used in announcements and the summary
  series: [
    {
      name: "North",
      values: [
        { x: "Jan", y: 310 },
        { x: "Feb", y: 375 },
        { x: "Mar", y: 420 },
      ],
    },
    {
      name: "South",
      values: [
        { x: "Jan", y: 220 },
        { x: "Feb", y: 240 },
        { x: "Mar", y: 260 },
      ],
    },
  ],
  theme: "auto",                // "auto" | "light" | "dark" | "high-contrast"
  showDataTableToggle: true,    // default true
  directLabels: true,           // default false
  locale: "en",                 // default "en"
});

chart.update(newOptions);       // re-render with new data or options
chart.setView("table");         // "chart" | "table"
chart.getSummary();             // returns the generated summary string
chart.destroy();                // remove listeners and DOM
```

### Types

```ts
export type ChartType = "bar" | "line";
export type ThemeName = "auto" | "light" | "dark" | "high-contrast";

export interface DataPoint { x: string | number; y: number; }
export interface Series { name: string; values: DataPoint[]; }

export interface ChartOptions {
  type: ChartType;
  title: string;
  description?: string;
  xLabel?: string;
  yLabel?: string;
  unit?: string;
  series: Series[];
  theme?: ThemeName;
  showDataTableToggle?: boolean;
  directLabels?: boolean;
  locale?: string;
  formatValue?: (y: number) => string;   // custom number formatting
}

export interface ChartController {
  update(options: Partial<ChartOptions>): void;
  setView(view: "chart" | "table"): void;
  getSummary(): string;
  destroy(): void;
}
```

### API rules

- All series must have the same x values in the same order. If not, throw `ChartDataError` with a message naming the first mismatch.
- Maximum 4 series and 200 points per series in v1; throw a clear error beyond that.
- The library never reads from or writes to the network, `localStorage` or cookies.
- The container element gets a CSS class prefix `ac-` for all styles, and styles are injected once with a `<style>` tag (also exported as a separate CSS file for strict CSP setups).

## 6. Accessibility requirements (WCAG 2.2 AA)

Target: every row below passes at level AA in all three themes. The audit report (section 10) records the evidence per row.

| WCAG criterion | What it means here | Covered by |
| --- | --- | --- |
| 1.1.1 Non-text Content | Chart has a text alternative: summary plus data table | FR-12, FR-14, FR-16 |
| 1.3.1 Info and Relationships | Table uses real headers, caption and scope; legend is structured | FR-16, FR-17 |
| 1.3.2 Meaningful Sequence | Reading order of summary, chart and table is logical | FR-12, FR-14 |
| 1.4.1 Use of Color | No information by color alone: patterns, markers, labels | FR-4, FR-5 |
| 1.4.3 Contrast (Minimum) | Text at least 4.5:1 | FR-20 |
| 1.4.4 Resize Text | Text scales to 200% without loss | FR-2 |
| 1.4.10 Reflow | No two-dimensional scrolling at 320 CSS px width | FR-2 |
| 1.4.11 Non-text Contrast | Bars, lines, markers, focus ring at least 3:1 | FR-11, FR-20 |
| 1.4.12 Text Spacing | Layout survives user text-spacing overrides | FR-2 |
| 2.1.1 Keyboard | All functions work from the keyboard | FR-6 to FR-10 |
| 2.1.2 No Keyboard Trap | Tab and Escape always let the user leave | FR-6, FR-10 |
| 2.2.2 Pause, Stop, Hide | No auto-moving content | FR-21 |
| 2.3.3 Animation from Interactions (AAA, adopted anyway) | Respect reduced motion | FR-21 |
| 2.4.3 Focus Order | Focus moves in a predictable order | FR-6, FR-18 |
| 2.4.7 Focus Visible | Visible focus on chart and toggle | FR-11 |
| 2.4.11 Focus Not Obscured (Minimum) | Focus indicator is never hidden or clipped | FR-11 |
| 2.5.8 Target Size (Minimum) | Toggle button at least 24 by 24 CSS px | FR-16 |
| 3.2.2 On Input | Toggling the view causes no surprise context change | FR-18 |
| 4.1.2 Name, Role, Value | Correct roles, names and `aria-pressed` state | FR-12, FR-16 |
| 4.1.3 Status Messages | Live region announces focus and view changes | FR-13, FR-18 |

**Color palettes:** pick a color-blind-safe palette (for example the Okabe-Ito set) and verify every color pair with a contrast checker. Store the palette and its measured contrast ratios in `docs/contrast.md`.

## 7. Text summary generation

The summary is generated by deterministic rules, with no AI and no network, so results are testable and identical every time. Keep it to 3 to 5 sentences in plain language.

**Template**

1. What it is: "Line chart titled {title}. {n} series: {names}. X axis: {xLabel}, from {first x} to {last x}. Y axis: {yLabel} in {unit}."
2. Per series: the minimum, the maximum and where each occurs: "North ranges from 310 in Jan to 420 in Mar."
3. Overall trend per series, by comparing first and last values: rising, falling or roughly flat (flat means within 5 percent of the first value).
4. Biggest single change between neighbouring points per series: "Largest jump: +65 from Jan to Feb."
5. How to explore: "Use arrow keys to move between points. Press T for a data table."

**Rules**

- Round numbers sensibly and use `formatValue` if provided.
- Use the words "up" and "down", never arrows or symbols, in announcements.
- If there are more than 3 series, summarize the first 3 and state the count of the rest.
- Point announcements follow the pattern: "{x}, {series}: {value} {unit}, {change} from {previous x}. Point {i} of {n}." The first point omits the change.
- All sentences live in one `strings.ts` file so translation is possible later.
- Unit tests must cover rising, falling, flat, single-point, negative-value and tie cases.

## 8. Tech stack, repo structure and standards

| Concern | Choice |
| --- | --- |
| Language | TypeScript (strict mode) |
| Runtime dependencies | None |
| Rendering | Hand-built SVG and DOM, no chart libraries |
| Build | `tsup` producing ESM, CJS and `.d.ts`, plus a standalone CSS file |
| Unit tests | Vitest with jsdom |
| Accessibility tests | Playwright with `@axe-core/playwright` |
| Lint and format | ESLint (with `typescript-eslin``t`) and Prettier |
| Demo site | Vite, plain TypeScript, deployed to GitHub Pages |
| CI | GitHub Actions: lint, type-check, unit tests, a11y tests, build |
| Package manager | npm |

**Repo structure**

```text
accessichart/
  src/
    index.ts              # public exports
    createChart.ts        # factory and controller
    types.ts
    validate.ts           # input validation and ChartDataError
    scales.ts             # linear scale, tick generation
    render/
      svg.ts              # SVG helpers
      bar.ts
      line.ts
      legend.ts
      table.ts            # semantic data table
    a11y/
      keyboard.ts         # key handling and roving focus
      announcer.ts        # live region
      summary.ts          # summary generation
      strings.ts          # all user-facing text
    theme/
      tokens.ts           # palettes, patterns, contrast-checked colors
      styles.css
  tests/
    unit/                 # vitest
    a11y/                 # playwright + axe
  demo/                   # vite demo site
  docs/
    api.md
    contrast.md
    keyboard.md
    audit/                # audit report, screenshots, notes
  .github/workflows/
    ci.yml
    publish.yml
  README.md
  LICENSE
  package.json
  tsconfig.json
```

**Coding standards**

- Strict TypeScript, no `any` unless justified in a comment.
- Small pure functions for scales, summaries and validation so they are easy to unit test.
- Use semantic elements (`button`, `table`) before ARIA. Add ARIA only where no native element exists.
- All user-facing strings in `strings.ts`.
- Never use `innerHTML` with data-derived content; use `textContent` and `setAttribute` to avoid injection.

## 9. Demo site and portfolio case study

The demo site is itself accessible (it must pass the same audit) and doubles as the case-study page linked from the portfolio.

**Pages and sections**

1. **Hero:** one sentence on the problem, a live accessible chart, and links to npm and GitHub.
2. **Try it:** a chart with controls for chart type, theme, series count and data set (for example monthly support cases by region). Controls are native form elements with labels.
3. **Before and after:** the same data shown as a typical inaccessible chart (a plain image-like SVG) beside the accessible version. Include a short note on what a screen reader says for each.
4. **Keyboard guide:** a table of keys and their actions (generated from `docs/keyboard.md`).
5. **Install and usage:** `npm install` command and the minimal code sample from section 5.
6. **Accessibility report:** summary table of audit results (see section 10), linking to the full report.
7. **Accessibility statement:** conformance target (WCAG 2.2 AA), what was tested, known limitations, and a contact method for feedback.

**Demo-site requirements**

- Skip link, landmarks (`header`, `main`, `footer`), one `h1`, and a logical heading order.
- Works at 200% zoom and 320 px width, in all three themes.
- No autoplay media and no motion beyond what `prefers-reduced-motion` allows.
- Deployed to GitHub Pages from CI.

**Portfolio case study structure (written by the author, not generated)**

- Problem: why charts exclude users, with one concrete example.
- Approach: research, design decisions (keyboard model, summary rules, patterns).
- Result: before and after audit numbers and a short screen-reader recording or transcript.
- What I learned and what I would do next.

## 10. Testing and accessibility audit plan

The audit is the strongest part of the portfolio story, so it is planned as a deliverable, not an afterthought.

### 10.1 Automated tests (Claude Code builds these)

| Layer | Tool | What it checks |
| --- | --- | --- |
| Unit | Vitest | Scales, validation errors, summary text for rising, falling, flat, single-point, negative and tie cases, announcement wording |
| DOM and keyboard | Vitest and jsdom | Single tab stop, arrow, Home, End, Escape behavior, live-region text, `aria-pressed` toggling |
| Accessibility | Playwright and axe-core | Zero axe violations on the demo site in light, dark and high-contrast themes, in both chart and table views |
| Visual | Playwright screenshots | Focus ring visible, no clipping, patterns present, layout at 320 px and 200% zoom |

CI fails the build on any axe violation or failing test.

### 10.2 Manual audit (the author does this)

Claude Code cannot run a real screen reader, so the author performs and records these. Claude Code creates the template at `docs/audit/report.md`.

| Check | How |
| --- | --- |
| Screen reader, Windows | NVDA with Firefox and Chrome |
| Screen reader, Mac or iPhone | VoiceOver with Safari (if available) |
| Keyboard only | Unplug the mouse, complete every task |
| Zoom and reflow | 200% and 400% zoom, 320 px width |
| Color vision | Chrome DevTools vision-deficiency emulation (protanopia, deuteranopia, tritanopia, achromatopsia) |
| Contrast | A contrast checker on every color pair in every theme |
| Reduced motion | Enable the OS setting and confirm no animation |

**Screen-reader task script (run for each tool):**

1. Find the chart and say what it is.
2. Hear the summary.
3. Navigate to the highest point of one series.
4. Switch series and compare the same x position.
5. Open the data table and read one row.
6. Switch back to the chart view.

### 10.3 Before and after comparison

Build a deliberately naive baseline chart in the demo (plain SVG, color only, no keyboard support) and run the same checks on it. Record both in one table:

| Measure | Baseline | Accessichart |
| --- | --- | --- |
| axe violations | (measure) | (measure) |
| Lighthouse accessibility score | (measure) | (measure) |
| Screen-reader tasks completed (of 6) | (measure) | (measure) |
| Keyboard tasks completed (of 6) | (measure) | (measure) |

Fill these with real measured numbers only. Do not invent results.

### 10.4 Issue log format

Every issue found during the audit is logged as: ID, description, WCAG criterion, severity (blocker, major, minor), fix, and status. The log lives in `docs/audit/issues.md` and is summarized on the demo site.

## 11. Packaging and publishing to npm

Claude Code prepares everything for publishing; the author runs the final login and publish steps, because they need the author's npm account and two-factor code.

### 11.1 What Claude Code prepares

- `package.json` with: `name`, `version` starting at `0.1.0`, `description`, `license` (MIT), `author`, `repository`, `bugs`, `homepage`, `keywords` (accessibility, a11y, charts, wcag, svg, screen-reader), `type: "module"`, `main`, `module`, `types`, `exports` map (ESM, CJS and the CSS file), `files: ["dist", "README.md", "LICENSE"]`, `sideEffects: ["**/*.css"]`, and `publishConfig.access: "public"`.
- Scripts: `build`, `test`, `test:a11y`, `lint`, `typecheck`, `prepublishOnly` (runs lint, typecheck, tests and build).
- A `CHANGELOG.md` following Keep a Changelog.
- `.npmignore` or the `files` field so only `dist`, README and LICENSE ship.
- `.github/workflows/publish.yml` that publishes on a version tag using npm provenance.

**Package name:** check availability first with `npm view <name>`. If `accessichart` is taken, use a scoped name such as `@your-npm-username/accessichart`. Scoped packages need `--access public` on the first publish.

### 11.2 What the author does (manual steps)

1. Create an npm account at npmjs.com and turn on two-factor authentication.
2. Run `npm login` in the repo.
3. Run `npm pack --dry-run` and confirm the file list contains only `dist`, README and LICENSE.
4. Run `npm publish --access public` (the `prepublishOnly` script runs all checks first) and enter the one-time code.
5. Create a Git tag `v0.1.0` and a GitHub release with the changelog notes.
6. In a fresh empty folder, run `npm install <package>` and follow the README quick start to confirm it works for a new user.

### 11.3 Release hygiene

- Follow semantic versioning: patches for fixes, minors for features, majors for breaking changes.
- Never publish with failing tests or any axe violation.
- Never commit tokens. Use GitHub Actions secrets (`NPM_TOKEN`) only if automating publishing, and prefer npm trusted publishing with provenance where available.

## 12. Documentation, README and license

**README.md sections, in order**

1. Name, one-sentence pitch, and badges (npm version, CI status, license).
2. Live demo link and a screenshot with alt text.
3. Why this exists (three sentences on inaccessible charts).
4. Install and a quick start of 10 lines or fewer.
5. Features list tied to user needs (screen reader, keyboard, low vision, color blind).
6. Keyboard reference table.
7. API reference (options table and controller methods).
8. Accessibility conformance: target WCAG 2.2 AA, link to the audit report, known limitations stated honestly.
9. Browser and assistive-technology support matrix (only combinations actually tested).
10. Contributing, license and how to report an accessibility issue.

**Other documents**

- `docs/api.md`: full API with examples.
- `docs/keyboard.md`: the keyboard model and rationale.
- `docs/contrast.md`: palettes with measured ratios.
- `docs/audit/`: report, issue log, test scripts and screenshots.
- `CONTRIBUTING.md` and `CODE_OF_CONDUCT.md` (short).
- `SECURITY.md` with a contact for reporting vulnerabilities.

**License:** MIT, with the author's real name and the current year. All README images need meaningful alt text, and all demo media needs captions or transcripts if it has audio.

## 13. Build plan, milestones and acceptance criteria

Six milestones, built in order. Claude Code finishes each one, runs its checks, and stops for the author's review before starting the next.

| # | Milestone | Deliverables | Acceptance criteria |
| --- | --- | --- | --- |
| M1 | Project setup | Repo scaffold, TypeScript, tsup, Vitest, ESLint, Prettier, CI skeleton | `npm run build`, `lint`, `typecheck` and `test` all pass on an empty chart stub |
| M2 | Core rendering | Validation, scales, bar and line SVG, legend, patterns and markers, themes | Both chart types render from sample data; validation errors are clear; contrast tokens documented |
| M3 | Accessibility layer | Roles and names, keyboard model, live-region announcer, summary generator, data-table toggle | FR-6 to FR-18 pass in unit and DOM tests; summary tests cover all listed cases |
| M4 | Demo site | All sections from section 9, baseline chart, themes, accessibility statement | Zero axe violations in all themes and both views; works at 320 px and 200% zoom |
| M5 | Audit kit and docs | Playwright axe suite in CI, audit report template, issue log, README, API docs, contrast doc | CI runs a11y tests on every push; docs match the real API |
| M6 | Packaging and release prep | Final `package.json`, changelog, license, publish workflow, `npm pack --dry-run` check | Dry run lists only intended files; a clean-folder install and quick start works |

**Definition of done (whole project)**

- Every functional requirement (FR-1 to FR-24) has at least one automated test or an explicit manual check in the audit report.
- Zero axe violations on the demo site in every theme and view.
- The manual audit is completed by the author with real results.
- The package is published, the demo is live, and the README links to both.
- The portfolio case study is written and links to the repo, demo, npm page and audit report.

## 14. Instructions for Claude Code

Paste the block below as your first message, and save the whole document in the repo as `SPEC.md` so Claude Code can re-read it.

```text
You are building the open-source npm library "accessichart" from SPEC.md in this repo.
Read SPEC.md fully before writing code.

Rules:
1. Work milestone by milestone (section 13). After each milestone, run lint, typecheck,
   tests and build, summarize what passed, and STOP for my review before the next milestone.
2. Zero runtime dependencies. Hand-built SVG and DOM. TypeScript strict mode.
3. Semantic HTML first, ARIA only where no native element exists. Never use innerHTML
   with data-derived content.
4. Every functional requirement (FR-1 to FR-24) must map to a test or to a line in
   docs/audit/report.md. Keep a traceability table in docs/audit/traceability.md.
5. Do not invent audit results, screen-reader outputs, Lighthouse scores or contrast
   numbers. Compute contrast ratios in code and record the real values. Leave manual
   audit fields as clearly marked TODOs for me to fill in.
6. Do not run npm publish, npm login or anything needing my credentials. Prepare
   everything and print the exact commands for me to run (section 11.2).
7. Check package-name availability with `npm view` before finalizing package.json and
   tell me if the name is taken.
8. If a requirement is ambiguous or two requirements conflict, ask me before choosing.
   Prefer accessibility over visual polish when they conflict.
9. Keep commits small with clear messages, one logical change each.
10. At the end of each milestone, list anything you could not verify automatically.

Start with Milestone M1 now.
```

**Items the author must supply or do personally**

- Full name and year for the license, and the npm username if a scoped name is needed.
- The final decision on the package name.
- All manual screen-reader and keyboard testing, with real recordings or notes.
- The npm login, the publish command and the GitHub release.
- The written portfolio case study and the two articles (security and accessibility).

**Open questions to settle before M1**

- [ ] Final package name (check npm availability).
- [ ] Does the author have access to a Windows machine for NVDA, or should the audit use VoiceOver on a Mac?
- [ ] Preferred license (default MIT).
