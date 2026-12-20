import { test, expect } from "./fixtures";
import type { Page } from "@playwright/test";

async function openAnalytics(page: Page) {
  await page.getByRole("button", { name: "More", exact: true }).click();
  await page.getByRole("menuitem", { name: /analytics/i }).click();
}

/** Add a column with a card so analytics is reachable. */
async function addColumnWithCard(page: Page) {
  await page.getByTestId("add-column-button").click();
  const column = page.getByTestId("column-0");
  await column.getByTestId("add-card-button-0").click();
}

test("can open and close the analytics modal", async ({ page }) => {
  await addColumnWithCard(page);
  await openAnalytics(page);
  const dlg = page.getByRole("dialog", { name: /analytics/i });
  await expect(dlg).toBeVisible();
  // Focus moves into the dialog, not left behind on the header
  await expect
    .poll(() => dlg.evaluate((el) => el.contains(document.activeElement)))
    .toBe(true);

  // Verify the title is present
  await expect(dlg.getByText("Analytics")).toBeVisible();

  // Close via close button
  await dlg.getByRole("button", { name: /close analytics/i }).click();
  await expect(dlg).not.toBeVisible();
});

test("opens analytics from the More menu by keyboard and returns focus to it", async ({
  page,
}) => {
  const more = page.getByRole("button", { name: "More", exact: true });
  await more.focus();
  await page.keyboard.press("Enter");

  const analyticsItem = page.getByRole("menuitem", { name: /analytics/i });
  await expect(analyticsItem).toBeFocused();
  await page.keyboard.press("Enter");

  const dlg = page.getByRole("dialog", { name: /analytics/i });
  await expect(dlg).toBeVisible();
  await expect(page.getByRole("menu")).toHaveCount(0);
  await expect
    .poll(() => dlg.evaluate((el) => el.contains(document.activeElement)))
    .toBe(true);

  await page.keyboard.press("Escape");
  await expect(dlg).not.toBeVisible();
  await expect(more).toBeFocused();
});

test("shows metric cards with a single card", async ({ page }) => {
  await addColumnWithCard(page);
  await openAnalytics(page);
  const dlg = page.getByRole("dialog", { name: /analytics/i });
  await expect(dlg).toBeVisible();

  await expect(dlg.getByText("Total cards", { exact: true })).toBeVisible();
  await expect(dlg.getByText("Cards in flight", { exact: true })).toBeVisible();
  await expect(dlg.getByText("Avg cycle time")).toBeVisible();
  await expect(dlg.getByText("Throughput", { exact: true })).toBeVisible();

  // Cycle time should show "Not enough data" with only one card
  await expect(dlg.getByText("Not enough data").first()).toBeVisible();
});

test("shows correct total card count", async ({ page }) => {
  // Create a column with two cards
  await page.getByTestId("add-column-button").click();
  const column = page.getByTestId("column-0");
  await column.getByTestId("add-card-button-0").click();
  await column.getByTestId("add-card-button-0").click();

  await openAnalytics(page);
  const dlg = page.getByRole("dialog", { name: /analytics/i });
  await expect(dlg).toBeVisible();

  // The "2" should appear as the total card count
  const totalCardsSection = dlg
    .getByText("Total cards", { exact: true })
    .locator("..");
  await expect(totalCardsSection.getByText("2")).toBeVisible();
});

test("can close analytics with Escape key", async ({ page }) => {
  await addColumnWithCard(page);
  await openAnalytics(page);
  const dlg = page.getByRole("dialog", { name: /analytics/i });
  await expect(dlg).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(dlg).not.toBeVisible();
});

test("can close analytics by clicking backdrop", async ({ page }) => {
  await addColumnWithCard(page);
  await openAnalytics(page);
  const dlg = page.getByRole("dialog", { name: /analytics/i });
  await expect(dlg).toBeVisible();

  // Click the backdrop button in the corner (outside the centered dialog)
  await page
    .getByTestId("modal-backdrop")
    .click({ position: { x: 10, y: 10 } });
  await expect(dlg).not.toBeVisible();
});

test("shows disclaimer text", async ({ page }) => {
  await addColumnWithCard(page);
  await openAnalytics(page);
  const dlg = page.getByRole("dialog", { name: /analytics/i });
  await expect(dlg).toBeVisible();

  await expect(dlg.getByText(/archived cards are included/i)).toBeVisible();
  await expect(dlg.getByText(/resets all data/i)).toHaveCount(0);
});
