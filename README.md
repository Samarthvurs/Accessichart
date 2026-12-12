# Accessichart

Zero-dependency TypeScript library for bar and line charts that screen-reader, keyboard-only, low-vision and color-blind users can fully use.

[![npm version](https://img.shields.io/npm/v/accessichart.svg)](https://www.npmjs.com/package/accessichart)
[![CI](https://github.com/YOUR-GITHUB-USERNAME/accessichart/actions/workflows/ci.yml/badge.svg)](https://github.com/YOUR-GITHUB-USERNAME/accessichart/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**[Live demo](https://YOUR-GITHUB-USERNAME.github.io/accessichart/)**

![A grouped bar chart of support cases per month for four regions. Each region has its own fill: solid, diagonal stripes, dots and crosshatch, repeated in the legend below the chart.](docs/audit/screenshots/bar-patterns-light.png)

## Why this exists

Most charts on the web are a picture or an unlabelled SVG, so a screen-reader user hears nothing, or just "graphic". Values hide in hover tooltips that keyboard users cannot reach, and series are told apart by color alone. Dashboards depend on charts, so these users are locked out of the data that everyone else uses to make decisions.

## Install and quick start

```sh
npm install accessichart
```

```ts
import { createChart } from "accessichart";

createChart(document.getElementById("chart")!, {
  type: "line",
  title: "Support cases per month, 2026",
  yLabel: "Cases",
  unit: "cases",
  series: [
    {
      name: "North",
      values: [
        { x: "Jan", y: 310 },
        { x: "Feb", y: 375 },
      ],
    },
  ],
});
```

Styles are injected automatically. On pages with a strict Content Security Policy that blocks inline styles, link the stylesheet instead: `import "accessichart/styles.css"`.

## Features

| Who                       | What they get                                                                                                                                                                                                                                                                      |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Screen-reader users       | The chart is a figure named by its title, with a 3 to 5 part plain-language summary as its description. Arrow keys move between points and each point is announced, for example "Mar, North: 420 cases, up 12 percent from Feb. Point 3 of 12." A full data table is one key away. |
| Keyboard-only users       | One tab stop per chart, arrow-key navigation, Home, End, Page Up and Page Down, and a visible focus ring that is never clipped.                                                                                                                                                    |
| Low-vision users          | Text at 4.5:1 and graphics at 3:1 contrast in light, dark and high-contrast themes, measured in code. Charts re-render at their real width, so text stays real-size at 200% zoom and reflows at 320 CSS px.                                                                        |
| Color-blind users         | Okabe-Ito palette checked with a color-vision simulator, and every series also has its own bar pattern, or line dash and marker shape, repeated in the legend. Works in Windows forced-colors mode.                                                                                |
| People who prefer reading | A plain-language summary and a simple table view.                                                                                                                                                                                                                                  |
| Developers                | One function call with accessible defaults, clear validation errors, TypeScript types, no runtime dependencies.                                                                                                                                                                    |

## Keyboard

When the chart has focus:

| Key                 | Action                                              |
| ------------------- | --------------------------------------------------- |
| Left / Right arrow  | Previous / next point                               |
| Up / Down arrow     | Previous / next series, same position               |
| Home / End          | First / last point                                  |
| Page Up / Page Down | Back / forward 10 percent of the points             |
| S                   | Hear the summary again                              |
| T                   | Switch to the data table                            |
| Escape              | Leave point navigation; focus and position are kept |

The full model and its rationale are in [docs/keyboard.md](docs/keyboard.md).

## API

`createChart(container: HTMLElement, options: ChartOptions): ChartController`

| Option                | Type                                             | Default         | Notes                                                                               |
| --------------------- | ------------------------------------------------ | --------------- | ----------------------------------------------------------------------------------- |
| `type`                | `"bar" \| "line"`                                | required        |                                                                                     |
| `title`               | `string`                                         | required        | Becomes the accessible name, table caption and summary title.                       |
| `series`              | `{ name, values: { x, y }[] }[]`                 | required        | 1 to 4 series, up to 200 points each, all with the same x values in the same order. |
| `description`         | `string`                                         | none            | Extra context, shown under the title and read as part of the description.           |
| `xLabel`, `yLabel`    | `string`                                         | none            | Axis headings.                                                                      |
| `unit`                | `string`                                         | none            | Used in announcements, the summary and table headers.                               |
| `theme`               | `"auto" \| "light" \| "dark" \| "high-contrast"` | `"auto"`        | Auto follows `prefers-color-scheme` and `prefers-contrast`.                         |
| `showDataTableToggle` | `boolean`                                        | `true`          | Show the Data table button. The T key works either way.                             |
| `directLabels`        | `boolean`                                        | `false`         | Series names at the end of each line, or values on bars when they fit.              |
| `locale`              | `string`                                         | `"en"`          | Number formatting locale.                                                           |
| `formatValue`         | `(y: number) => string`                          | locale rounding | Custom number formatting everywhere values appear.                                  |

| Controller method             | What it does                                                                          |
| ----------------------------- | ------------------------------------------------------------------------------------- |
| `update(options)`             | Merge new options and re-render. Invalid options throw and leave the chart unchanged. |
| `setView("chart" \| "table")` | Switch views.                                                                         |
| `getSummary()`                | Return the generated summary text.                                                    |
| `destroy()`                   | Remove listeners, observers and DOM.                                                  |

Invalid input throws `ChartDataError` with a message that names the problem, for example `Series "South", point 1 has x "Mar" but "North" has x "Feb" there`. Full reference: [docs/api.md](docs/api.md).

## Accessibility conformance

Target: **WCAG 2.2 level AA**.

Automated evidence, all re-run in CI:

- 0 axe-core violations on the demo site across 12 scans: light, dark and high-contrast themes, chart and table views, at 1280 and 320 CSS px ([results](docs/audit/automated-results.json)).
- Lighthouse accessibility score of 100 for a page with an Accessichart chart, against 86 for the same data drawn as a typical chart ([results](docs/audit/lighthouse.json)).
- Every theme color measured against its background in code ([docs/contrast.md](docs/contrast.md)).
- Unit, DOM and browser tests for every functional requirement ([traceability](docs/audit/traceability.md)).

Manual screen-reader and keyboard results are in the [audit report](docs/audit/report.md).

Known limitations:

- Bar and line charts only, up to 4 series and 200 points each.
- English strings only (all in one file, ready for translation).
- No touch-gesture exploration of individual points yet; the summary and table work on touch devices.
- The plot uses `role="application"` so screen readers pass arrow keys through. Behavior varies between screen readers; see the audit report.
- Automated tools cannot judge whether the summary is useful. That is what the manual audit is for.

## Browser and assistive-technology support

Only combinations that have actually been tested are listed.

| Browser                          | Assistive technology                            | Status               |
| -------------------------------- | ----------------------------------------------- | -------------------- |
| Chromium (Playwright)            | none (automated keyboard, axe and layout tests) | Tested in CI         |
| TODO: Firefox, Chrome on Windows | TODO: NVDA                                      | Pending manual audit |
| TODO: Safari on macOS            | TODO: VoiceOver                                 | Pending manual audit |

## Contributing and reporting accessibility issues

Contributions are welcome; see [CONTRIBUTING.md](CONTRIBUTING.md). If a chart does not work with your browser or assistive technology, please [open an issue](https://github.com/YOUR-GITHUB-USERNAME/accessichart/issues/new) and say which browser, screen reader or other tool you use. Security issues: see [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE)
