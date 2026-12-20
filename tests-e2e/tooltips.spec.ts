import { test, expect } from "./fixtures";
import type { Locator } from "@playwright/test";

/** Tooltips fade in after a 300ms delay; wait past it, then read opacity. */
async function tooltipOpacity(tooltip: Locator) {
  await tooltip.page().waitForTimeout(600);
  return tooltip.evaluate((el) => getComputedStyle(el).opacity);
}

test("opening a modal does not focus the close button or show its tooltip", async ({
  page,
}) => {
  await page.getByRole("button", { name: /open settings/i }).click();
  const dlg = page.getByRole("dialog", { name: /settings/i });
  await expect(dlg).toBeVisible();
  // Move the pointer away so hover can't explain a tooltip either
  await page.mouse.move(0, 0);

  // The dialog itself takes focus, so no control is highlighted on open
  await expect(dlg).toBeFocused();
  const tooltip = dlg.getByRole("tooltip", { includeHidden: true }).first();
  expect(await tooltipOpacity(tooltip)).toBe("0");
});

test("a mouse-clicked button doesn't keep its tooltip after the pointer leaves", async ({
  page,
}) => {
  await page.getByRole("button", { name: /open settings/i }).click();
  const dlg = page.getByRole("dialog", { name: /settings/i });
  const close = dlg.getByRole("button", { name: /close/i }).first();
  // Press and release on the button without activating it, so it keeps focus
  await close.hover();
  await page.mouse.down();
  await page.mouse.move(0, 0);
  await page.mouse.up();

  const tooltip = dlg.getByRole("tooltip", { includeHidden: true }).first();
  expect(await tooltipOpacity(tooltip)).toBe("0");
});

test("keyboard focus shows a tooltip", async ({ page }) => {
  await page.getByRole("button", { name: /open settings/i }).click();
  const dlg = page.getByRole("dialog", { name: /settings/i });
  await page.mouse.move(0, 0);

  // First Tab from the dialog moves into its first control, the close button
  await page.keyboard.press("Tab");
  const close = dlg.getByRole("button", { name: /close/i }).first();
  await expect(close).toBeFocused();
  const tooltip = dlg.getByRole("tooltip", { includeHidden: true }).first();
  expect(await tooltipOpacity(tooltip)).toBe("1");
});
