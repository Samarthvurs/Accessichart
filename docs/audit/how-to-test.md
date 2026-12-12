# How to run the manual audit

A step-by-step guide for filling in [report.md](report.md). Record what actually happens, including failures. A failure you find and fix is better portfolio evidence than a perfect score.

## 0. Set up (once, about 15 minutes)

1. **Install NVDA.** NVDA is a free screen reader for Windows. Download it from nvaccess.org and install it. On first launch, choose your keyboard layout:
   - **Desktop layout:** the NVDA key is **Insert**.
   - **Laptop layout:** the NVDA key is **Caps Lock**. Use this if your keyboard has no Insert key.
2. **Turn on the Speech Viewer.** Open the NVDA menu (NVDA + N), then Tools, then Speech Viewer. It shows every phrase NVDA speaks as text. You can copy that text straight into the report, which is your transcript.
3. **Have Firefox and Chrome installed.** Run the whole script in each.
4. **Start the test pages.** In the project folder run `npm run demo:dev`, then open:
   - Before: `http://localhost:5173/fixtures/baseline.html`
   - After: `http://localhost:5173/fixtures/accessible.html`
   - Full demo: `http://localhost:5173/`

   Once GitHub Pages is on, you can use `https://samarthvurs.github.io/Accessichart/` instead.

### NVDA keys you will need

| Keys                    | What it does                              |
| ----------------------- | ----------------------------------------- |
| Ctrl                    | Stop speaking                             |
| NVDA + Q                | Quit NVDA                                 |
| Tab / Shift + Tab       | Next / previous focusable element         |
| Down arrow              | Read the next line (browse mode)          |
| H / Shift + H           | Next / previous heading (browse mode)     |
| D                       | Next landmark (browse mode)               |
| T                       | Next table (browse mode)                  |
| Ctrl + Alt + arrow keys | Move between table cells                  |
| NVDA + Space            | Switch between browse mode and focus mode |
| NVDA + Tab              | Repeat what has focus                     |
| NVDA + F7               | List all links, headings and landmarks    |

**Browse mode vs focus mode.** In browse mode NVDA uses arrow keys and letters to read the page. In focus mode keys go to the web page. NVDA plays a low "pop" or high "click" sound when it switches. The Accessichart plot uses `role="application"`, so NVDA should switch to focus mode by itself when you Tab to it. Confirming that is one of the most important things this audit checks (decision D4).

## 1. Screen-reader task script

Do this for the **before** page, then the **after** page, in Firefox and then Chrome. For each task, write pass or fail and copy what NVDA said from the Speech Viewer.

Start each run by reloading the page and pressing Ctrl + Home.

| #   | Task                                          | What to do on the Accessichart page                                                                                                 | Pass if                                                                      |
| --- | --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| 1   | Find the chart and say what it is             | Press Tab until you reach the chart, or use H to the heading and Down arrow.                                                        | You can tell from speech alone that it is a chart and what it is about.      |
| 2   | Hear the summary                              | Tab to the chart plot and press **S**. Or Tab to the **Summary** button and press Enter, then read down.                            | You hear the plain-language summary.                                         |
| 3   | Navigate to the highest point of one series   | On the plot, press **Right arrow** repeatedly (or End, Home, Page Up, Page Down) and listen.                                        | You can tell which point is highest and what its value is.                   |
| 4   | Switch series and compare the same x position | On the plot, press **Down arrow**, then **Up arrow**.                                                                               | You hear the other series at the same month, and you can compare the values. |
| 5   | Open the data table and read one row          | On the plot press **T**, or Tab to **Data table** and press Enter. Then press Tab to the table region, and use Ctrl + Alt + arrows. | Each cell is read with its row and column headers.                           |
| 6   | Switch back to the chart view                 | Press Enter on the **Data table** button again.                                                                                     | You hear "Showing chart." and can navigate points again.                     |

On the **before** page, try the same six tasks with whatever keys you like. Most should fail, which is the point. Record what you hear (often nothing, or just "graphic").

Also check the five boxes under "Specific things to confirm" in report.md section 3.

### If something goes wrong

- **Arrow keys read the page instead of moving between points:** NVDA did not switch to focus mode. Press NVDA + Space and try again. Write down that you had to do this, because it is a real finding.
- **NVDA says nothing after a key press:** press NVDA + Tab to hear what has focus, and note it.
- **Too much speech:** press Ctrl to stop it, then continue.

## 2. Keyboard-only test (no screen reader)

Quit NVDA (NVDA + Q). Do not touch the mouse or trackpad.

1. Repeat tasks 1 to 6 using only Tab, Shift + Tab, Enter, Space, arrow keys, S, T and Escape. Read the values from the screen: the readout line under the chart shows the current point.
2. Check that you can always **see** where focus is.
3. Check that you can **always Tab away**: no keyboard trap anywhere.
4. Check that focus moves in the same order as things appear on screen.
5. Try the **skip link**: reload, press Tab once, press Enter. Focus should land on the main content.

## 3. Zoom and reflow

In Chrome or Firefox with the window at about 1280 pixels wide:

1. Press Ctrl + Plus until the zoom is **200%**. Check that nothing overlaps or is cut off, and that you never need to scroll sideways.
2. Zoom to **400%**. Same checks. This is the same as a 320 px wide screen.
3. Press Ctrl + 0 to reset.

## 4. Color vision

In Chrome:

1. Open DevTools (F12).
2. Press Ctrl + Shift + P, type "rendering" and choose **Show Rendering**.
3. Find **Emulate vision deficiencies** and try **Protanopia, Deuteranopia, Tritanopia and Achromatopsia** in turn.
4. On the Try it chart, set Number of series to 4, try both Line and Bar, and check that you can still tell every series apart and match it to the legend.

## 5. Contrast spot check

Install any WCAG contrast checker (for example a browser extension or desktop color picker). Pick three or four color pairs from `docs/contrast.md` in different themes, measure them, and write the tool name and ratio in the report. They should match the computed values.

## 6. Reduced motion

1. Windows: Settings, Accessibility, Visual effects, turn **Animation effects** off.
2. Reload the demo and use the charts. Confirm nothing animates. (The library has no animation at all, so this should pass.)
3. Turn the setting back on if you like.

## 7. VoiceOver (only if you have a Mac)

Turn VoiceOver on with Cmd + F5 and use Safari. The VoiceOver key (VO) is Control + Option.

| Keys                    | What it does                            |
| ----------------------- | --------------------------------------- |
| Tab                     | Next focusable element                  |
| VO + Right / Left arrow | Next / previous item                    |
| VO + U                  | Rotor: lists headings, links, landmarks |
| VO + Shift + Down arrow | Interact with an item (go inside it)    |

Run the same six tasks. Note whether arrow keys reach the chart directly or only after VO + Shift + Down arrow.

## 8. After testing

1. Fill every TODO in [report.md](report.md) with real results, and update the summary table at the top.
2. Log each problem in [issues.md](issues.md), starting at AC-5, with the WCAG criterion and a severity.
3. Update the support table in the README with the combinations you actually tested.
4. Update the last resume point with your real task counts.
