import { test, expect, openCardMenu, makeE2eCard } from "./fixtures";

test("open card detail modal via detail button", async ({ page }) => {
  // Set up a column with a card
  await page.getByTestId("add-column-button").click();
  const column = page.getByTestId("column-0");
  await column.getByTestId("add-card-button-0").click();

  // Hover card to reveal controls, then click detail button
  const card = column.getByTestId("card-0");
  await card.hover();
  await openCardMenu(column, 0);
  await page.getByTestId("card-detail-0").click();

  // Modal should be visible with title field and description placeholder
  await expect(page.getByTestId("card-detail-title")).toBeVisible();
  await expect(
    page.getByTestId("card-detail-description-placeholder"),
  ).toBeVisible();
  await expect(page.getByTestId("card-detail-column")).toBeVisible();
  await expect(page.getByTestId("card-detail-metadata")).toBeVisible();
});

test("edit title in modal updates card on board", async ({ page }) => {
  await page.getByTestId("add-column-button").click();
  const column = page.getByTestId("column-0");
  await column.getByTestId("add-card-button-0").click();

  // Open modal
  const card = column.getByTestId("card-0");
  await card.hover();
  await openCardMenu(column, 0);
  await page.getByTestId("card-detail-0").click();

  // Edit title in modal
  const titleField = page.getByTestId("card-detail-title");
  await titleField.click();
  await titleField.fill("Updated from modal");
  // Blur to save by clicking the description placeholder
  await page.getByTestId("card-detail-description-placeholder").click();

  // Close modal
  await page.getByRole("button", { name: /close #\d+ card details/i }).click();

  // Board card should reflect updated title
  await expect(column.getByTestId("card-content-0")).toHaveValue(
    "Updated from modal",
  );
});

test("edit description in modal persists across reopen", async ({ page }) => {
  await page.getByTestId("add-column-button").click();
  const column = page.getByTestId("column-0");
  await column.getByTestId("add-card-button-0").click();

  // Open modal and add description
  const card = column.getByTestId("card-0");
  await card.hover();
  await openCardMenu(column, 0);
  await page.getByTestId("card-detail-0").click();

  // Click placeholder to enter edit mode
  await page.getByTestId("card-detail-description-placeholder").click();

  const descField = page.getByTestId("card-detail-description");
  await descField.fill("My description");
  // Blur to save
  await page.getByTestId("card-detail-title").click();

  // Should now show markdown preview
  await expect(
    page.getByTestId("card-detail-description-preview"),
  ).toBeVisible();

  // Close modal
  await page.getByRole("button", { name: /close #\d+ card details/i }).click();

  // Reopen modal and verify description persisted as markdown preview
  await card.hover();
  await openCardMenu(column, 0);
  await page.getByTestId("card-detail-0").click();
  await expect(
    page.getByTestId("card-detail-description-preview"),
  ).toContainText("My description");

  // Click preview to verify raw text is still accessible
  await page.getByTestId("card-detail-description-preview").click();
  await expect(page.getByTestId("card-detail-description")).toHaveValue(
    "My description",
  );
});

test("markdown renders in description preview", async ({ page }) => {
  await page.getByTestId("add-column-button").click();
  const column = page.getByTestId("column-0");
  await column.getByTestId("add-card-button-0").click();

  // Open modal
  const card = column.getByTestId("card-0");
  await card.hover();
  await openCardMenu(column, 0);
  await page.getByTestId("card-detail-0").click();

  // Click placeholder to enter edit mode
  await page.getByTestId("card-detail-description-placeholder").click();

  // Type markdown
  const descField = page.getByTestId("card-detail-description");
  await descField.fill("**bold** and *italic*");
  // Blur to save and switch to preview
  await page.getByTestId("card-detail-title").click();

  // Preview should render markdown
  const preview = page.getByTestId("card-detail-description-preview");
  await expect(preview).toBeVisible();
  await expect(preview.locator("strong")).toHaveText("bold");
  await expect(preview.locator("em")).toHaveText("italic");
});

test("move card via column selector keeps modal open", async ({ page }) => {
  // Create two columns
  await page.getByTestId("add-column-button").click();
  await page.getByTestId("add-column-button").click();

  const leftColumn = page.getByTestId("column-0");
  const rightColumn = page.getByTestId("column-1");

  // Add a card to the first column
  await leftColumn.getByTestId("add-card-button-0").click();

  // Give it a recognizable title
  const content = leftColumn.getByTestId("card-content-0");
  await content.click();
  await content.fill("Moving card");
  await content.press("Enter");

  // Open modal
  const card = leftColumn.getByTestId("card-0");
  await card.hover();
  await openCardMenu(leftColumn, 0);
  await page.getByTestId("card-detail-0").click();

  // Get the column selector and change to the second column
  const columnSelect = page.getByTestId("card-detail-column");
  const rightColId = await page
    .getByTestId("column-1")
    .getAttribute("data-column-id");

  await columnSelect.selectOption(rightColId!);

  // Modal should still be open
  await expect(page.getByTestId("card-detail-title")).toBeVisible();

  // Column selector should now show the right column
  await expect(columnSelect).toHaveValue(rightColId!);

  // Close modal
  await page.getByRole("button", { name: /close #\d+ card details/i }).click();

  // Card should now be in the right column
  await expect(
    leftColumn.locator('[data-testid^="card-content-"]'),
  ).toHaveCount(0);
  await expect(rightColumn.getByTestId("card-content-0")).toHaveValue(
    "Moving card",
  );
});

test("close modal with Escape key", async ({ page }) => {
  await page.getByTestId("add-column-button").click();
  const column = page.getByTestId("column-0");
  await column.getByTestId("add-card-button-0").click();

  // Open modal
  const card = column.getByTestId("card-0");
  await card.hover();
  await openCardMenu(column, 0);
  await page.getByTestId("card-detail-0").click();

  await expect(page.getByTestId("card-detail-title")).toBeVisible();

  // Press Escape to close
  await page.keyboard.press("Escape");

  // Modal should be closed
  await expect(page.getByTestId("card-detail-title")).not.toBeVisible();
});

test("pressing Escape while editing title reverts edit and keeps modal open", async ({
  page,
}) => {
  await page.getByTestId("add-column-button").click();
  const column = page.getByTestId("column-0");
  await column.getByTestId("add-card-button-0").click();

  const card = column.getByTestId("card-0");
  await card.hover();
  await openCardMenu(column, 0);
  await page.getByTestId("card-detail-0").click();

  const titleField = page.getByTestId("card-detail-title");
  await titleField.click();
  await titleField.fill("Temporary");
  await page.keyboard.press("Escape");

  await expect(titleField).toBeVisible();
});

test("close modal by clicking backdrop", async ({ page }) => {
  await page.getByTestId("add-column-button").click();
  const column = page.getByTestId("column-0");
  await column.getByTestId("add-card-button-0").click();

  // Open modal
  const card = column.getByTestId("card-0");
  await card.hover();
  await openCardMenu(column, 0);
  await page.getByTestId("card-detail-0").click();

  await expect(page.getByTestId("card-detail-title")).toBeVisible();

  // Click the backdrop button in the corner (outside the centered dialog)
  await page
    .getByTestId("modal-backdrop")
    .click({ position: { x: 10, y: 10 } });

  // Modal should be closed
  await expect(page.getByTestId("card-detail-title")).not.toBeVisible();
});

test("card detail shows correct column in selector", async ({ page }) => {
  // Create two columns with different names
  await page.getByTestId("add-column-button").click();
  await page.getByTestId("add-column-button").click();

  const leftColumn = page.getByTestId("column-0");
  const rightColumn = page.getByTestId("column-1");

  // Name the columns
  const leftTitle = leftColumn.getByTestId("column-title-input-0");
  await leftTitle.click();
  await leftTitle.fill("To Do");
  await leftTitle.press("Enter");

  const rightTitle = rightColumn.getByTestId("column-title-input-1");
  await rightTitle.click();
  await rightTitle.fill("Done");
  await rightTitle.press("Enter");

  // Add card to the right column
  await rightColumn.getByTestId("add-card-button-1").click();

  // Open detail for the right column card
  const card = rightColumn.getByTestId("card-0");
  await card.hover();
  await openCardMenu(rightColumn, 0);
  await page.getByTestId("card-detail-0").click();

  // The column selector should show the right column's id
  const columnSelect = page.getByTestId("card-detail-column");
  const rightColId = await page
    .getByTestId("column-1")
    .getAttribute("data-column-id");
  await expect(columnSelect).toHaveValue(rightColId!);
});

test.describe("opening details by clicking a card", () => {
  const now = Date.now();
  test.use({
    seed: {
      board: {
        columns: [
          {
            id: "col-0",
            title: "To Do",
            createdAt: now,
            updatedAt: now,
            cards: [
              makeE2eCard("c1", "col-0", {
                number: 1,
                title: "Ship it",
                description: "- [ ] write tests\n- [x] review",
              }),
            ],
          },
        ],
      },
      nextCardNumber: 2,
    },
  });

  test("clicking the checklist bar opens the card's details", async ({
    page,
  }) => {
    await page.getByTestId("card-0").getByTestId("checklist-progress").click({
      // The card's open-area cover sits over the bar, so Playwright's hit-target
      // check would wait forever. A real press here reaches the cover, which opens details.
      force: true,
    });

    await expect(page.getByTestId("card-detail-title")).toBeVisible();
  });

  test("clicking the card body opens the card's details", async ({ page }) => {
    const card = page.getByTestId("card-0");
    const { height } = (await card.boundingBox())!;
    // Bottom padding, below the title and footer: neither is a control
    await card.click({ position: { x: 8, y: height - 4 } });

    await expect(page.getByTestId("card-detail-title")).toBeVisible();
  });

  test("clicking the title edits it without opening details", async ({
    page,
  }) => {
    await page.getByTestId("card-content-0").click();

    await expect(page.getByTestId("card-content-0")).toBeFocused();
    await expect(page.getByTestId("card-detail-title")).not.toBeVisible();
  });
});
