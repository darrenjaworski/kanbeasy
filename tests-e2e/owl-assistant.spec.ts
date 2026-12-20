import { test, expect, openColumnMenu } from "./fixtures";

test("owl assistant is hidden by default", async ({ page }) => {
  await expect(
    page.getByRole("button", { name: /owl buddy/i }),
  ).not.toBeVisible();
});

test("can enable owl assistant from settings", async ({ page }) => {
  await page.getByRole("button", { name: /open settings/i }).click();
  const dlg = page.getByRole("dialog", { name: /settings/i });
  await expect(dlg).toBeVisible();

  // Expand Preferences section, then toggle on owl assistant
  await dlg.getByRole("button", { name: /preferences/i }).click();
  await dlg.getByText(/owl assistant/i).click();
  await dlg.getByRole("button", { name: /close settings/i }).click();

  // Owl button should now be visible
  await expect(page.getByRole("button", { name: /owl buddy/i })).toBeVisible();
});

test("owl shows a tip on click and dismisses with button", async ({ page }) => {
  // Enable owl mode
  await page.getByRole("button", { name: /open settings/i }).click();
  const dlg = page.getByRole("dialog", { name: /settings/i });
  await dlg.getByRole("button", { name: /preferences/i }).click();
  await dlg.getByText(/owl assistant/i).click();
  await dlg.getByRole("button", { name: /close settings/i }).click();

  // Click the owl
  await page.getByRole("button", { name: /owl buddy/i }).click();

  // Speech bubble should appear with buttons
  await expect(page.getByRole("button", { name: /one more/i })).toBeVisible();
  await expect(
    page.getByRole("button", { name: /thanks!|good night!/i }),
  ).toBeVisible();

  // Dismiss
  await page.getByRole("button", { name: /thanks!|good night!/i }).click();
  await expect(
    page.getByRole("button", { name: /thanks!|good night!/i }),
  ).not.toBeVisible();
});

test("'One more' shows the next tip without closing", async ({ page }) => {
  // Enable owl mode
  await page.getByRole("button", { name: /open settings/i }).click();
  const dlg = page.getByRole("dialog", { name: /settings/i });
  await dlg.getByRole("button", { name: /preferences/i }).click();
  await dlg.getByText(/owl assistant/i).click();
  await dlg.getByRole("button", { name: /close settings/i }).click();

  // Open and read the first tip
  await page.getByRole("button", { name: /owl buddy/i }).click();
  const tipEl = page.getByTestId("owl-tip");
  await expect(tipEl).toBeVisible();
  const firstTip = await tipEl.textContent();

  // Click "One more" and verify the tip changed
  await page.getByRole("button", { name: /one more/i }).click();
  const secondTip = await tipEl.textContent();

  expect(firstTip).not.toBe(secondTip);

  // Dialog should still be open
  await expect(
    page.getByRole("button", { name: /thanks!|good night!/i }),
  ).toBeVisible();
});

test("a toast sits beside the owl instead of covering it", async ({ page }) => {
  await page.getByRole("button", { name: /open settings/i }).click();
  const dlg = page.getByRole("dialog", { name: /settings/i });
  await dlg.getByRole("button", { name: /preferences/i }).click();
  await dlg.getByText(/owl assistant/i).click();
  await dlg.getByRole("button", { name: /close settings/i }).click();
  const owl = page.getByRole("button", { name: /owl buddy/i });
  await expect(owl).toBeVisible();

  // Removing a column shows an undo toast in the bottom-left corner
  await page.getByTestId("add-column-button").click();
  await page.getByTestId("column-0").hover();
  await openColumnMenu(page, 0);
  await page.getByTestId("delete-column-button-0").click();
  const toast = page.getByTestId("toast");
  await expect(toast).toBeVisible();

  const owlBox = (await owl.boundingBox())!;
  const toastBox = (await toast.boundingBox())!;
  // Same bottom row, but the toast starts to the right of the owl
  expect(toastBox.x).toBeGreaterThanOrEqual(owlBox.x + owlBox.width);
});
