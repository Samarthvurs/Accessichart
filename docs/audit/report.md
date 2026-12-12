# Accessibility audit report

**Product:** Accessichart 0.1.0 and its demo site
**Target:** WCAG 2.2 level AA
**Auditor:** Samarth Veeraraje Urs
**Dates:** Automated checks 2026-12-12 to 2026-12-13. Manual checks TODO.

> How to run each check step by step: [how-to-test.md](how-to-test.md).
>
> Rule for this report: only real, measured results. Every field marked **TODO** is for the author to fill in after testing. Nothing here is estimated.

## 1. Summary

| Measure                                       | Typical chart (before)                | Accessichart (after) | Source                           |
| --------------------------------------------- | ------------------------------------- | -------------------- | -------------------------------- |
| axe-core violations (WCAG 2.2 A and AA rules) | 1 rule (`color-contrast`), 3 elements | 0, across 12 scans   | `automated-results.json`         |
| Lighthouse accessibility score                | 86                                    | 100                  | `lighthouse.json`, fixture pages |
| Screen-reader tasks completed (of 6)          | TODO                                  | TODO                 | Section 3                        |
| Keyboard tasks completed (of 6)               | TODO                                  | TODO                 | Section 4                        |

**Note on the automated numbers.** axe and Lighthouse flagged only one problem in the typical chart: low text contrast. They did not flag that it has no accessible name, that its series differ by color only, or that its values are only in mouse tooltips. Automated tools see a small part of chart accessibility, which is why sections 3 and 4 matter.

## 2. Automated testing

| Layer                       | Tool                      | Result                                                                                                                         |
| --------------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Unit and DOM                | Vitest with jsdom         | 134 tests in 8 files, all passing (2026-12-13)                                                                                 |
| Accessibility rules         | Playwright with axe-core  | 0 violations in 12 scans: 3 themes x 2 views x 2 widths (1280 and 320 CSS px)                                                  |
| Keyboard, in a real browser | Playwright                | Tab order, arrows, Home, End, Page Up, S, T, Escape, focus ring geometry, skip link: all pass                                  |
| Layout                      | Playwright                | No horizontal scrolling at 640 and 320 CSS px; 200% text; WCAG text-spacing overrides; forced colors; reduced motion: all pass |
| Contrast                    | Unit test on theme tokens | All text at least 4.5:1, all graphics at least 3:1, in all three themes (`docs/contrast.md`)                                   |

Screenshots: `docs/audit/screenshots/`.

## 3. Screen-reader testing (manual)

Run the task script for each combination, once on the typical chart (fixture `fixtures/baseline.html`) and once on Accessichart (fixture `fixtures/accessible.html`). Record what the screen reader actually said.

**Task script**

1. Find the chart and say what it is.
2. Hear the summary.
3. Navigate to the highest point of one series.
4. Switch series and compare the same x position.
5. Open the data table and read one row.
6. Switch back to the chart view.

**Combinations**

| Screen reader | Version | Browser | Version | OS                        |
| ------------- | ------- | ------- | ------- | ------------------------- |
| NVDA          | TODO    | Firefox | TODO    | Windows TODO              |
| NVDA          | TODO    | Chrome  | TODO    | Windows TODO              |
| VoiceOver     | TODO    | Safari  | TODO    | macOS TODO (if available) |

**Results: Accessichart**

| Task                 | NVDA + Firefox | NVDA + Chrome | VoiceOver + Safari | Notes (what was announced) |
| -------------------- | -------------- | ------------- | ------------------ | -------------------------- |
| 1. Find and identify | TODO pass/fail | TODO          | TODO               | TODO                       |
| 2. Hear the summary  | TODO           | TODO          | TODO               | TODO                       |
| 3. Highest point     | TODO           | TODO          | TODO               | TODO                       |
| 4. Switch series     | TODO           | TODO          | TODO               | TODO                       |
| 5. Table row         | TODO           | TODO          | TODO               | TODO                       |
| 6. Back to chart     | TODO           | TODO          | TODO               | TODO                       |

**Results: typical chart**

| Task   | NVDA + Firefox | NVDA + Chrome | VoiceOver + Safari | Notes |
| ------ | -------------- | ------------- | ------------------ | ----- |
| 1 to 6 | TODO           | TODO          | TODO               | TODO  |

**Specific things to confirm**

- [ ] Arrow keys reach the chart (application role) without first switching to focus mode by hand. TODO: NVDA and VoiceOver behavior.
- [ ] Point announcements are read politely and are not cut off by the next key press.
- [ ] The summary is read as the figure's description when entering the chart.
- [ ] Pressing T announces "Showing data table" and focus lands on the Data table button.
- [ ] Table headers are read with each cell (row and column).

Recording or transcript: TODO link.

## 4. Keyboard-only testing (manual)

Unplug the mouse and complete the same six tasks with a keyboard and no screen reader.

| Task   | Typical chart | Accessichart | Notes |
| ------ | ------------- | ------------ | ----- |
| 1 to 6 | TODO          | TODO         | TODO  |

- [ ] Focus is always visible.
- [ ] No keyboard trap anywhere on the demo site.
- [ ] Focus order matches the visual order.

## 5. Zoom and reflow (manual)

| Check                             | Result | Notes                  |
| --------------------------------- | ------ | ---------------------- |
| 200% browser zoom, 1280 px window | TODO   |                        |
| 400% browser zoom, 1280 px window | TODO   |                        |
| 320 px wide window                | TODO   | Automated check passes |

## 6. Color vision (manual)

Chrome DevTools, Rendering, "Emulate vision deficiencies".

| Simulation    | Series distinguishable? | Notes |
| ------------- | ----------------------- | ----- |
| Protanopia    | TODO                    |       |
| Deuteranopia  | TODO                    |       |
| Tritanopia    | TODO                    |       |
| Achromatopsia | TODO                    |       |

## 7. Contrast (manual spot check)

Computed ratios are in `docs/contrast.md`. Spot-check a few pairs with a contrast checker of your choice and record them.

| Pair | Theme | Tool | Ratio |
| ---- | ----- | ---- | ----- |
| TODO |       |      |       |

## 8. Reduced motion (manual)

- [ ] OS setting on: no animation anywhere. TODO

## 9. Issues

All issues are in [issues.md](issues.md).

## 10. Conclusion

TODO: written by the author after the manual checks.
