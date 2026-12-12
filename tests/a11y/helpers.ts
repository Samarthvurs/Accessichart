import type { Page } from "@playwright/test";

export const THEMES = ["light", "dark", "high-contrast"] as const;
export type Theme = (typeof THEMES)[number];

/** WCAG 2.0, 2.1 and 2.2 A and AA rules: the conformance target in SPEC section 6. */
export const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"];

export async function openDemo(page: Page, theme: Theme = "light"): Promise<void> {
  await page.goto("/");
  await page.locator(".ac-chart svg").first().waitFor();
  await page.selectOption("#site-theme", theme);
}

/** Switches every chart on the page to its data table view using the real buttons. */
export async function showAllTables(page: Page): Promise<void> {
  const buttons = page.locator('.ac-btn[aria-pressed="false"]');
  const count = await buttons.count();
  for (let i = 0; i < count; i++) await buttons.nth(0).click();
}
