import { expect, test } from "@playwright/test";
import { openDemo } from "./helpers";

/** Real-browser keyboard checks (FR-6 to FR-11, FR-18), on the hero chart. */
test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await openDemo(page, "light");
});

const hero = "#hero-chart";

test("Tab reaches the summary, table toggle and plot, then leaves (FR-6, 2.1.2)", async ({
  page,
}) => {
  await page.locator(`${hero} .ac-btn`).first().focus();
  await expect(page.locator(`${hero} .ac-btn`).first()).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator(`${hero} .ac-btn[aria-pressed]`)).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator(`${hero} .ac-plot`)).toBeFocused();
  await page.keyboard.press("Tab");
  // Focus has left the chart: the next stop is outside the hero chart.
  const inside = await page.evaluate(
    (sel) => document.querySelector(sel)?.contains(document.activeElement) ?? false,
    hero,
  );
  expect(inside).toBe(false);
});

test("arrow keys announce points through the live region (FR-7, FR-13)", async ({ page }) => {
  const plot = page.locator(`${hero} .ac-plot`);
  await plot.focus();
  await page.keyboard.press("ArrowRight");
  const live = page.locator(`${hero} .ac-live`);
  await expect(live).toHaveText(/^Jan, North: 310 cases\. Point 1 of 12\./);
  await page.keyboard.press("ArrowRight");
  await expect(live).toHaveText(/^Feb, North: 375 cases, up 21 percent from Jan\. Point 2 of 12\./);
  await page.keyboard.press("ArrowDown");
  await expect(live).toHaveText(/^Feb, South/);
  await page.keyboard.press("End");
  await expect(live).toHaveText(/^Dec, South.*Point 12 of 12\./);
  await page.keyboard.press("PageUp");
  await expect(live).toHaveText(/Point 11 of 12\./);
  await page.keyboard.press("Home");
  await expect(live).toHaveText(/Point 1 of 12\./);
});

test("focus indicator is visible, inside the chart and not clipped (FR-11)", async ({ page }) => {
  await page.locator(`${hero} .ac-plot`).focus();
  // Last point of the top series sits near the top-right corner: the hardest case for clipping.
  await page.keyboard.press("End");
  const ring = page.locator(`${hero} .ac-focus-ring`);
  await expect(ring).toBeVisible();
  const ringBox = await ring.boundingBox();
  const slot = await page.locator(hero).boundingBox();
  expect(ringBox && slot).toBeTruthy();
  if (ringBox && slot) {
    expect(ringBox.x).toBeGreaterThanOrEqual(slot.x);
    expect(ringBox.y).toBeGreaterThanOrEqual(slot.y);
    expect(ringBox.x + ringBox.width).toBeLessThanOrEqual(slot.x + slot.width);
    expect(ringBox.y + ringBox.height).toBeLessThanOrEqual(slot.y + slot.height);
  }
  const stroke = await ring.evaluate((n) => getComputedStyle(n).stroke);
  expect(stroke).toBe("rgb(26, 26, 26)");
});

test("T switches to the table and focus lands on the toggle (FR-9, FR-18)", async ({ page }) => {
  await page.locator(`${hero} .ac-plot`).focus();
  await page.keyboard.press("t");
  const toggle = page.locator(`${hero} .ac-btn[aria-pressed]`);
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(`${hero} table`)).toBeVisible();
  await expect(page.locator(`${hero} .ac-live`)).toHaveText(/Showing data table/);
  await page.keyboard.press("Enter");
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await expect(toggle).toBeFocused();
  await expect(page.locator(`${hero} .ac-plot`)).toBeVisible();
});

test("S announces the summary; Escape keeps focus and position (FR-9, FR-10)", async ({ page }) => {
  const plot = page.locator(`${hero} .ac-plot`);
  await plot.focus();
  await page.keyboard.press("s");
  await expect(page.locator(`${hero} .ac-live`)).toHaveText(/^Line chart titled Support cases/);
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Escape");
  await expect(plot).toBeFocused();
  await expect(page.locator(`${hero} .ac-focus-ring`)).toHaveCount(0);
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(`${hero} .ac-live`)).toHaveText(/^Mar, North/);
});

test("the toggle and buttons are at least 24 by 24 CSS px (2.5.8)", async ({ page }) => {
  for (const button of await page.locator(".ac-btn").all()) {
    const box = await button.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(24);
    expect(box?.height).toBeGreaterThanOrEqual(24);
  }
});

test("skip link moves focus to main content", async ({ page }) => {
  await page.keyboard.press("Tab");
  await expect(page.locator(".skip-link")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
});
