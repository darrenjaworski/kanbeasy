import { test, expect } from "./fixtures";

test("⌘K opens the command palette without any setting", async ({ page }) => {
  const modifier = process.platform === "darwin" ? "Meta" : "Control";
  await page.keyboard.press(`${modifier}+k`);

  const palette = page.getByTestId("command-palette");
  await expect(palette).toBeVisible();
  await expect(page.getByTestId("command-palette-input")).toBeFocused();
});

test("command palette closes when backdrop is clicked", async ({ page }) => {
  const modifier = process.platform === "darwin" ? "Meta" : "Control";
  await page.keyboard.press(`${modifier}+k`);
  await expect(page.getByTestId("command-palette")).toBeVisible();

  // Click near the corner: the palette now lists every command, so it covers the centre
  await page
    .getByTestId("command-palette-backdrop")
    .click({ position: { x: 8, y: 8 } });
  await expect(page.getByTestId("command-palette")).not.toBeVisible();
});

test("command palette opens settings modal directly", async ({ page }) => {
  const modifier = process.platform === "darwin" ? "Meta" : "Control";
  await page.keyboard.press(`${modifier}+k`);

  await expect(page.getByTestId("command-palette")).toBeVisible();
  await page.getByTestId("command-open-settings").click();

  await expect(page.getByRole("dialog", { name: /settings/i })).toBeVisible();
});
