# Keyboard model

The demo site's keyboard guide is generated from the table below, so keep it in this format.

| Key         | Action                                                                                  |
| ----------- | --------------------------------------------------------------------------------------- |
| Tab         | Move focus into the chart, then on to the next control. The chart is a single tab stop. |
| Right arrow | Next point in the current series. The first press lands on the first point.             |
| Left arrow  | Previous point in the current series.                                                   |
| Down arrow  | Same position in the next series.                                                       |
| Up arrow    | Same position in the previous series.                                                   |
| Home        | First point of the current series.                                                      |
| End         | Last point of the current series.                                                       |
| Page Down   | Forward by 10 percent of the points.                                                    |
| Page Up     | Back by 10 percent of the points.                                                       |
| S           | Hear the chart summary again.                                                           |
| T           | Switch to the data table. Focus moves to the Data table button.                         |
| Escape      | Leave point navigation. Focus stays on the chart and your position is kept.             |

## Rationale

- **One tab stop (FR-6).** A chart with 200 points must not add 200 stops to the tab order. Tab enters the chart and a second Tab leaves it, so there is no keyboard trap (WCAG 2.1.2).
- **Arrows follow the picture.** Left and right follow the x axis. Up and down move between series in legend order, which matches how the series are listed in the summary and table.
- **Moves stop at the ends.** Arrows do not wrap from the last point to the first, because a silent jump would be disorienting; the announcement says "Point 12 of 12".
- **Keys with Ctrl, Alt or Meta are ignored**, so browser and screen-reader shortcuts keep working.
- **Why `role="application"` on the plot.** Screen readers in browse mode use the arrow keys themselves. The application role tells them to pass arrow keys to the chart while it has focus. It is limited to the plot only; the title, summary, buttons, legend and table stay ordinary content. This choice must be confirmed in the manual NVDA and VoiceOver audit (see `docs/audit/report.md`).
- **Announcements are polite**, so they never interrupt what the screen reader is already saying. A visible readout under the chart shows the same text for sighted keyboard and mouse users.
- **T moves focus to the Data table button.** The plot is hidden in table view, so focus has to go somewhere predictable (WCAG 2.4.3, 3.2.2). Clicking the button itself keeps focus on the button (FR-18).
- **Escape** leaves point navigation without moving focus, and the next arrow key continues from where the user was (FR-10).
