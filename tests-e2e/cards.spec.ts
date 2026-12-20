import { test, expect, openCardMenu } from "./fixtures";

test("add a card to a column", async ({ page }) => {
  // Add a column
  await page.getByTestId("add-column-button").click();
  const column = page.getByTestId("column-0");
  await expect(column).toBeVisible();

  // Add a card to the column
  await column.getByTestId("add-card-button-0").click();

  // Verify the card appears and has default content
  await expect(column.getByTestId("card-0")).toBeVisible();
  await expect(column.getByTestId("card-content-0")).toHaveValue("New card");
});

test("auto-focuses and selects new card title for quick editing", async ({
  page,
}) => {
  await page.getByTestId("add-column-button").click();
  const column = page.getByTestId("column-0");

  await column.getByTestId("add-card-button-0").click();

  const textarea = column.getByTestId("card-content-0");
  await expect(textarea).toBeFocused();

  // The default title should be fully selected so typing replaces it
  const selection = await textarea.evaluate((el) => {
    const ta = el as HTMLTextAreaElement;
    return { start: ta.selectionStart, end: ta.selectionEnd, value: ta.value };
  });
  expect(selection.start).toBe(0);
  expect(selection.end).toBe(selection.value.length);

  // Typing should replace the selected text entirely
  await page.keyboard.type("My task");
  await expect(textarea).toHaveValue("My task");
});

test("can reorder cards within a column", async ({ page }) => {
  // Add a column and three cards
  await page.getByTestId("add-column-button").click();
  const column = page.getByTestId("column-0");
  await expect(column).toBeVisible();

  await column.getByTestId("add-card-button-0").click();
  await column.getByTestId("add-card-button-0").click();
  await column.getByTestId("add-card-button-0").click();

  // Set identifiable content for each card
  await column.getByTestId("card-content-0").click();
  await column.getByTestId("card-content-0").fill("A");
  await column.getByTestId("card-content-0").press("Enter");

  await column.getByTestId("card-content-1").click();
  await column.getByTestId("card-content-1").fill("B");
  await column.getByTestId("card-content-1").press("Enter");

  await column.getByTestId("card-content-2").click();
  await column.getByTestId("card-content-2").fill("C");
  await column.getByTestId("card-content-2").press("Enter");

  // Reveal the drag handle of the first card and drag it to the position of the third card
  const firstCard = column.getByTestId("card-0");
  await firstCard.hover();
  const dragHandle = column.getByTestId("card-drag-0");
  await dragHandle.scrollIntoViewIfNeeded();
  await expect(dragHandle).toBeVisible();

  const handleBox = await dragHandle.boundingBox();
  const targetCard = column.getByTestId("card-2");
  const targetBox = await targetCard.boundingBox();
  if (!handleBox || !targetBox)
    throw new Error("Could not get bounding boxes for card drag");

  const startX = handleBox.x + handleBox.width / 2;
  const startY = handleBox.y + handleBox.height / 2;
  const targetX = targetBox.x + targetBox.width / 2;
  const targetY = targetBox.y + targetBox.height / 2;

  await page.mouse.move(startX, startY);
  await page.mouse.down();
  // Move 6px to exceed MouseSensor's activation distance (5px) — no delay needed
  await page.mouse.move(startX + 6, startY);
  await page.mouse.move(targetX, targetY, { steps: 10 });
  await page.mouse.up();

  // After reordering, the values should be B, C, A
  await expect(column.getByTestId("card-content-0")).toHaveValue("B");
  await expect(column.getByTestId("card-content-1")).toHaveValue("C");
  await expect(column.getByTestId("card-content-2")).toHaveValue("A");
});

test("can update the card content", async ({ page }) => {
  // Add a column and one card
  await page.getByTestId("add-column-button").click();
  const column = page.getByTestId("column-0");
  await column.getByTestId("add-card-button-0").click();

  // Update card content and commit with Enter
  const content = column.getByTestId("card-content-0");
  await content.click();
  await content.fill("Updated title");
  await content.press("Enter");

  await expect(column.getByTestId("card-content-0")).toHaveValue(
    "Updated title",
  );
});

test("can delete a card from a column", async ({ page }) => {
  // Add a column and two cards
  await page.getByTestId("add-column-button").click();
  const column = page.getByTestId("column-0");
  await column.getByTestId("add-card-button-0").click();
  await column.getByTestId("add-card-button-0").click();

  // Reveal controls for the first card and click archive
  const firstCard = column.getByTestId("card-0");
  await firstCard.hover();
  await openCardMenu(column, 0);
  await page.getByTestId("card-archive-0").click();

  // Verify only one card remains in the column (count textareas by testid)
  await expect(column.locator('[data-testid^="card-content-"]')).toHaveCount(1);
  // Also verify the remaining card's index has collapsed to 0
  await expect(column.getByTestId("card-0")).toBeVisible();
});

test("can drag and drop a card from one column to another", async ({
  page,
}) => {
  // Create two columns
  await page.getByTestId("add-column-button").click();
  await page.getByTestId("add-column-button").click();

  const leftColumn = page.getByTestId("column-0");
  const rightColumn = page.getByTestId("column-1");

  await expect(leftColumn).toBeVisible();
  await expect(rightColumn).toBeVisible();

  // Add one card to each column
  await leftColumn.getByTestId("add-card-button-0").click();
  await rightColumn.getByTestId("add-card-button-1").click();

  // Give them distinct content so we can assert later
  const leftContent = leftColumn.getByTestId("card-content-0");
  await leftContent.click();
  await leftContent.fill("Left Card");
  await leftContent.press("Enter");

  const rightContent = rightColumn.getByTestId("card-content-0");
  await rightContent.click();
  await rightContent.fill("Right Card");
  await rightContent.press("Enter");

  // Drag the left card onto the right card
  const leftCard = leftColumn.getByTestId("card-0");
  await leftCard.hover();
  const leftDragHandle = leftColumn.getByTestId("card-drag-0");
  await leftDragHandle.scrollIntoViewIfNeeded();
  await expect(leftDragHandle).toBeVisible();

  const handleBox = await leftDragHandle.boundingBox();
  const rightTargetCard = rightColumn.getByTestId("card-0");
  const rightTargetBox = await rightTargetCard.boundingBox();
  if (!handleBox || !rightTargetBox) {
    throw new Error("Could not get bounding boxes for cross-column drag");
  }

  const startX = handleBox.x + handleBox.width / 2;
  const startY = handleBox.y + handleBox.height / 2;
  const targetX = rightTargetBox.x + rightTargetBox.width / 2;
  const targetY = rightTargetBox.y + rightTargetBox.height / 2;

  await page.mouse.move(startX, startY);
  await page.mouse.down();
  // Move 6px to exceed MouseSensor's activation distance (5px) — no delay needed
  await page.mouse.move(startX + 6, startY);
  await page.mouse.move(targetX, targetY, { steps: 12 });
  await page.mouse.up();

  // Assert left column now has no cards
  await expect(
    leftColumn.locator('[data-testid^="card-content-"]'),
  ).toHaveCount(0);

  // Assert right column now has both cards
  const rightCardsContents = rightColumn.locator(
    '[data-testid^="card-content-"]',
  );
  await expect(rightCardsContents).toHaveCount(2);

  // Read values and assert both are present (order can vary by drop position)
  const values = await rightCardsContents.evaluateAll((nodes) =>
    nodes.map((n) => (n as HTMLTextAreaElement).value),
  );
  expect(new Set(values)).toEqual(new Set(["Left Card", "Right Card"]));
});

test.describe("card menu on a phone-sized screen", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test("the menu trigger is at least 44×44px", async ({ page }) => {
    await page.getByTestId("add-column-button").click();
    const column = page.getByTestId("column-0");
    await column.getByTestId("add-card-button-0").click();

    const box = await column.getByTestId("card-menu-0").boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(44);
    expect(box?.height).toBeGreaterThanOrEqual(44);
  });
});
