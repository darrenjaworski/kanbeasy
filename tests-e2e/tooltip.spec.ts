import { test, expect } from "./fixtures";
import type { Page } from "@playwright/test";

// Tooltips use aria-hidden so they don't double-announce for screen readers.
// Use CSS selector instead of getByRole to locate them.
const tooltip = (page: Page, text: string) =>
  page.locator(`[role="tooltip"]`, { hasText: text });

test("undo button shows tooltip with keyboard shortcut on hover", async ({
  page,
}) => {
  // Add a column so undo becomes available
  await page.getByTestId("add-column-button").click();

  const undoBtn = page.getByRole("button", { name: "Undo" });
  await undoBtn.hover({ force: true });
  await expect(tooltip(page, "Undo")).toBeVisible();
  await expect(tooltip(page, "Undo")).toContainText("⌘Z");
});

test("redo button shows tooltip with keyboard shortcut on hover", async ({
  page,
}) => {
  // Add a column then undo so redo becomes available
  await page.getByTestId("add-column-button").click();
  await page.getByRole("button", { name: "Undo" }).click();

  const redoBtn = page.getByRole("button", { name: "Redo" });
  await redoBtn.hover({ force: true });
  await expect(tooltip(page, "Redo")).toBeVisible();
  await expect(tooltip(page, "Redo")).toContainText("⌘⇧Z");
});

test("column drag grip shows a tooltip on hover", async ({ page }) => {
  // Two columns, so the grip is offered
  await page.getByTestId("add-column-button").click();
  await page.getByTestId("add-column-button").click();

  // Hover the column to reveal its grip
  await page.getByTestId("column-0").hover();

  await page.getByTestId("drag-column-button-0").hover({ force: true });
  // Each column has its own tooltip, so scope to the one we hovered
  await expect(
    page
      .getByTestId("column-0")
      .locator('[role="tooltip"]')
      .filter({ hasText: "Drag to reorder" }),
  ).toBeVisible();
});
