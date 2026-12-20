import { test, expect, idbKvGet, openCardMenu } from "./fixtures";
import type { Page } from "@playwright/test";

test.use({
  seed: {
    cardTypePreset: "development",
    cardTypes: [
      { id: "feat", label: "Feature", color: "#22c55e" },
      { id: "fix", label: "Fix", color: "#ef4444" },
      { id: "refactor", label: "Refactor", color: "#6366f1" },
      { id: "chore", label: "Chore", color: "#64748b" },
      { id: "test", label: "Test", color: "#f59e0b" },
      { id: "docs", label: "Docs", color: "#06b6d4" },
      { id: "style", label: "Style", color: "#ec4899" },
      { id: "ci", label: "CI", color: "#8b5cf6" },
      { id: "build", label: "Build", color: "#f97316" },
      { id: "perf", label: "Perf", color: "#14b8a6" },
      { id: "revert", label: "Revert", color: "#a855f7" },
    ],
  },
});

/** Open settings, expand Ticket Types section, return the dialog locator. */
async function openCardTypeSettings(page: Page) {
  await page.getByRole("button", { name: /open settings/i }).click();
  const dlg = page.getByRole("dialog", { name: /settings/i });
  await expect(dlg).toBeVisible();
  await dlg.getByRole("button", { name: /card types/i }).click();
  return dlg;
}

test("new cards get the default card type", async ({ page }) => {
  // Create a column first
  await page.getByTestId("add-column-button").click();
  const column = page.getByTestId("column-0");
  await expect(column).toBeVisible();

  // Set default card type to "feat" (Feature)
  const dlg = await openCardTypeSettings(page);
  const defaultSelect = dlg.getByTestId("default-card-type");
  await expect(defaultSelect).toBeVisible();
  await defaultSelect.selectOption("feat");
  await expect(defaultSelect).toHaveValue("feat");
  await dlg.getByRole("button", { name: /close settings/i }).click();

  // Add a card — it should have the "feat" type badge
  await column.getByTestId("add-card-button-0").click();
  const card = page.getByTestId("card-0");
  await expect(card).toBeVisible();

  // The badge should show "feat-1" format
  await expect(card.locator("text=feat-1")).toBeVisible();
});

test("new cards have no type when the preset is None", async ({ page }) => {
  // Create a column
  await page.getByTestId("add-column-button").click();
  const column = page.getByTestId("column-0");
  await expect(column).toBeVisible();

  // Switch to the None preset: the default-type dropdown disappears
  const dlg = await openCardTypeSettings(page);
  await dlg.getByTestId("card-type-preset").selectOption("none");
  await expect(dlg.getByTestId("card-type-preset")).toHaveValue("none");
  await expect(dlg.getByTestId("default-card-type")).toHaveCount(0);
  await expect(dlg.getByText(/Pick a preset to start/)).toBeVisible();
  await dlg.getByRole("button", { name: /close settings/i }).click();

  // Add a card — badge should show "#1" (no type prefix)
  await column.getByTestId("add-card-button-0").click();
  const card = page.getByTestId("card-0");
  await expect(card).toBeVisible();
  await expect(card.locator("text=#1")).toBeVisible();
});

test("default type persists to storage", async ({ page }) => {
  // Set default card type
  const dlg = await openCardTypeSettings(page);
  await dlg.getByTestId("default-card-type").selectOption("fix");
  await dlg.getByRole("button", { name: /close settings/i }).click();

  // Verify it was written to IndexedDB
  await expect
    .poll(() => idbKvGet(page, "kanbeasy:defaultTicketType"))
    .toBe("fix");
});

test("default type clears when switching to a preset without that type", async ({
  page,
}) => {
  // Set default type to "feat" (development preset)
  const dlg = await openCardTypeSettings(page);
  await dlg.getByTestId("default-card-type").selectOption("feat");
  await expect(dlg.getByTestId("default-card-type")).toHaveValue("feat");

  // Switch to "personal" preset which doesn't have "feat"
  await dlg.getByTestId("card-type-preset").selectOption("personal");

  // Default type should auto-clear to None
  await expect(dlg.getByTestId("default-card-type")).toHaveValue("");
});

test("default type clears when the selected type is removed", async ({
  page,
}) => {
  // Set default type to the first development type
  const dlg = await openCardTypeSettings(page);
  await dlg.getByTestId("default-card-type").selectOption("feat");
  await expect(dlg.getByTestId("default-card-type")).toHaveValue("feat");

  // Expand editor and remove the "feat" type
  await dlg.getByTestId("card-type-editor-toggle").click();
  await dlg.getByTestId("card-type-remove-0").click();

  // Default type should auto-clear
  await expect(dlg.getByTestId("default-card-type")).toHaveValue("");
});

test("presets are isolated — switching does not leak types between presets", async ({
  page,
}) => {
  const dlg = await openCardTypeSettings(page);
  await dlg.getByTestId("card-type-editor-toggle").click();

  // Add a custom type while on the development preset
  await dlg.getByTestId("card-type-add").click();
  // Preset should switch to custom
  await expect(dlg.getByTestId("card-type-preset")).toHaveValue("custom");

  // Switch to personal — should get exactly the personal preset types, no extras
  await dlg.getByTestId("card-type-preset").selectOption("personal");
  // The "new" type we added should NOT appear
  const personalInputs = await dlg.getByTestId(/^card-type-id-/).all();
  for (const input of personalInputs) {
    await expect(input).not.toHaveValue("new");
  }

  // Switch back to development — should get exactly the development preset types
  await dlg.getByTestId("card-type-preset").selectOption("development");
  const devInputs = await dlg.getByTestId(/^card-type-id-/).all();
  for (const input of devInputs) {
    await expect(input).not.toHaveValue("new");
  }
});

test("switching to custom keeps existing types and opens the editor", async ({
  page,
}) => {
  const dlg = await openCardTypeSettings(page);
  await dlg.getByTestId("card-type-editor-toggle").click();

  // Verify development types are present
  const devInputs = await dlg.getByTestId(/^card-type-id-/).all();
  expect(devInputs.length).toBeGreaterThan(0);

  // Switch to custom — types are preserved and the editor is already open
  await dlg.getByTestId("card-type-preset").selectOption("custom");

  await expect(dlg.getByTestId("card-type-preset")).toHaveValue("custom");
  await expect(dlg.getByTestId("card-type-editor-toggle")).toHaveAttribute(
    "aria-expanded",
    "true",
  );
  await expect(dlg.getByTestId(/^card-type-id-/)).toHaveCount(devInputs.length);

  // Switching back to development loads the preset fresh
  await dlg.getByTestId("card-type-preset").selectOption("development");
  const devInputs2 = await dlg.getByTestId(/^card-type-id-/).all();
  for (const input of devInputs2) {
    await expect(input).not.toHaveValue("new");
  }
});

test("card detail modal shows the default card type on new card", async ({
  page,
}) => {
  // Create a column
  await page.getByTestId("add-column-button").click();
  const column = page.getByTestId("column-0");
  await expect(column).toBeVisible();

  // Set default type to "fix"
  const dlg = await openCardTypeSettings(page);
  await dlg.getByTestId("default-card-type").selectOption("fix");
  await dlg.getByRole("button", { name: /close settings/i }).click();

  // Add a card and open detail modal
  await column.getByTestId("add-card-button-0").click();
  const card = page.getByTestId("card-0");
  await expect(card).toBeVisible();

  // Hover card to reveal controls, then click detail button
  await card.hover();
  await openCardMenu(column, 0);
  await page.getByTestId("card-detail-0").click();

  // Verify the type selector shows "fix"
  const detailType = page.getByTestId("card-detail-type");
  await expect(detailType).toHaveValue("fix");
});
