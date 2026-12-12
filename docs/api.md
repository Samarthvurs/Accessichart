# API reference

```ts
import { createChart, ChartDataError } from "accessichart";
import type { ChartOptions, ChartController } from "accessichart";
```

## `createChart(container, options)`

Renders a chart inside `container` and returns a `ChartController`. The library adds one root element (`div.ac-chart`) to the container and never touches anything else. It never reads from or writes to the network, `localStorage` or cookies.

Throws `TypeError` if `container` is not an `HTMLElement`, and `ChartDataError` if the options are invalid.

### `ChartOptions`

| Option                | Type                                             | Default                             | Description                                                                                                                                                                                                         |
| --------------------- | ------------------------------------------------ | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `type`                | `"bar" \| "line"`                                | required                            | Chart type. Bars always start at zero.                                                                                                                                                                              |
| `title`               | `string`                                         | required                            | Visible title. Also the chart's accessible name, the table caption and the first sentence of the summary.                                                                                                           |
| `series`              | `Series[]`                                       | required                            | 1 to 4 series. See the rules below.                                                                                                                                                                                 |
| `description`         | `string`                                         | none                                | Extra context shown under the title. Included in the chart's accessible description.                                                                                                                                |
| `xLabel`              | `string`                                         | none                                | X axis heading and the first table column header.                                                                                                                                                                   |
| `yLabel`              | `string`                                         | none                                | Y axis heading.                                                                                                                                                                                                     |
| `unit`                | `string`                                         | none                                | Unit for values, such as `"cases"` or `"USD"`. Appears in announcements ("420 cases"), the summary and table headers ("North (cases)"). Shown in the y heading when it differs from `yLabel`.                       |
| `theme`               | `"auto" \| "light" \| "dark" \| "high-contrast"` | `"auto"`                            | `auto` follows `prefers-color-scheme`, and switches to high contrast when `prefers-contrast: more`.                                                                                                                 |
| `showDataTableToggle` | `boolean`                                        | `true`                              | Show the Data table button. The T key always works.                                                                                                                                                                 |
| `directLabels`        | `boolean`                                        | `false`                             | Lines: the series name next to the last point. Bars: the value above each bar, only where it fits. Dropped automatically if line labels would take more than 40% of the width; the legend still names every series. |
| `locale`              | `string`                                         | `"en"`                              | BCP 47 tag for number formatting. An invalid tag falls back to English.                                                                                                                                             |
| `formatValue`         | `(y: number) => string`                          | locale formatting, up to 2 decimals | Formats every value: ticks, labels, summary, announcements and table.                                                                                                                                               |

### `Series` and `DataPoint`

```ts
interface Series {
  name: string; // non-empty
  values: DataPoint[]; // 1 to 200 points
}
interface DataPoint {
  x: string | number; // category label or number
  y: number; // finite number; negatives are fine
}
```

Rules, checked on every `createChart` and `update`:

- At most 4 series and 200 points per series.
- Every series has the same x values in the same order. `1` and `"1"` are different values.
- `y` must be a finite number: `NaN`, `Infinity`, strings and `null` are rejected.

### `ChartController`

| Method                                   | Description                                                                                                                                                                          |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `update(options: Partial<ChartOptions>)` | Merges `options` into the current options, validates, and re-renders. If validation fails it throws and the chart stays as it was. Keeps the keyboard position when it still exists. |
| `setView(view: "chart" \| "table")`      | Shows the plot or the data table. Does not move focus or announce; use it for app-driven changes.                                                                                    |
| `getSummary(): string`                   | The generated plain-language summary.                                                                                                                                                |
| `destroy()`                              | Disconnects the resize observer, removes every event listener and the chart's DOM. Safe to call twice. Other methods throw after it.                                                 |

## `ChartDataError`

A subclass of `Error` with `name === "ChartDataError"`. Messages name the series and point involved:

```text
options.series has 5 series; the maximum is 4.
Series "North", point 3: y must be a finite number, got "42".
Series "South" has 11 points but "North" has 12; all series need the same x values.
Series "South", point 1 has x "Mar" but "North" has x "Feb" there; all series need the same x values in the same order.
```

## Styling

All classes start with `ac-`. Styles are injected once in a `<style id="ac-styles">` tag. For a strict Content Security Policy, import the same rules as a file instead:

```ts
import "accessichart/styles.css";
```

Each theme is a set of CSS custom properties on `.ac-chart` (`--ac-bg`, `--ac-text`, `--ac-muted`, `--ac-axis`, `--ac-grid`, `--ac-focus`, `--ac-s0` to `--ac-s3`). If you override them, check the new colors against the requirements in [contrast.md](contrast.md).

## Rendered structure

```text
div.ac-chart              role="figure", aria-labelledby = title, aria-describedby = description + summary
  p.ac-title
  p.ac-description
  div.ac-toolbar
    button  Summary       aria-expanded
    button  Data table    aria-pressed
  p.ac-summary            visually hidden until Summary is pressed; always in the accessibility tree
  div.ac-chart-view
    div.ac-plot           tabindex="0", role="application", aria-roledescription="interactive chart"
      svg                 aria-hidden="true"
    p.ac-readout          aria-hidden="true", visible text of the current point
    ul.ac-legend          aria-label="Legend"
  p.ac-sr-only            keyboard help, referenced by the plot's aria-describedby
  div.ac-table-wrap       role="region", tabindex="0", hidden in chart view
    table                 caption, th scope="col", th scope="row"
  div.ac-live             aria-live="polite", aria-atomic="true"
```
