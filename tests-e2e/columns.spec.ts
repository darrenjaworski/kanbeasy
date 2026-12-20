import { test, expect, openColumnMenu } from "./fixtures";

test("add a new column to the board", async ({ page }) => {
  // Click the button to add a new column
  await page.getByTestId("add-column-button").click();

  // Verify the new column is added
  const newColumn = page.getByTestId("column-0");
  await expect(newColumn).toBeVisible();

  // Check the column title is editable
  await newColumn.getByTestId("column-title-input-0").click();
  await newColumn.getByTestId("column-title-input-0").fill("test header");
  await newColumn.getByTestId("column-title-input-0").press("Enter");

  // Verify the title is updated
  await expect(newColumn.getByTestId("column-title-input-0")).toHaveValue(
    "test header",
  );
});

test("delete a column from the board", async ({ page }) => {
  // Add a new column first
  await page.getByTestId("add-column-button").click();
  const newColumn = page.getByTestId("column-0");
  await expect(newColumn).toBeVisible();

  // Click the delete button on the new column
  await openColumnMenu(newColumn, 0);
  await page.getByTestId("delete-column-button-0").click();

  // Confirm the column is deleted
  await expect(newColumn).not.toBeVisible();
});

test("reorder columns by dragging", async ({ page }) => {
  // Click the button to add a new column
  await page.getByTestId("add-column-button").click();

  // Verify the new column is added
  const firstColumn = page.getByTestId("column-0");
  await expect(firstColumn).toBeVisible();

  // Check the column title is editable
  await firstColumn.getByTestId("column-title-input-0").click();
  await firstColumn.getByTestId("column-title-input-0").fill("test header");
  await firstColumn.getByTestId("column-title-input-0").press("Enter");

  await page.getByTestId("add-column-button").click();

  // Drag the first column and drop it onto the second column
  const secondColumn = page.getByTestId("column-1");

  // Reveal the drag handle (controls are hidden until column is hovered)
  await firstColumn.hover();
  const dragHandleFirst = firstColumn.getByTestId("drag-column-button-0");
  await dragHandleFirst.scrollIntoViewIfNeeded();
  await expect(dragHandleFirst).toBeVisible();

  // Perform a mouse-based drag sequence compatible with dnd-kit
  const handleBox = await dragHandleFirst.boundingBox();
  const targetBox = await secondColumn.boundingBox();
  if (!handleBox || !targetBox)
    throw new Error("Could not get bounding boxes for drag");

  const startX = handleBox.x + handleBox.width / 2;
  const startY = handleBox.y + handleBox.height / 2;
  const targetX = targetBox.x + targetBox.width / 2;
  const targetY = targetBox.y + targetBox.height / 2;

  await page.mouse.move(startX, startY);
  await page.mouse.down();
  // Move 6px to exceed MouseSensor's activation distance (5px) — no delay needed
  await page.mouse.move(startX + 6, startY);
  // move to the center of the second column
  await page.mouse.move(targetX, targetY, { steps: 12 });
  await page.mouse.up();

  // Verify the columns have been reordered
  await expect(page.getByTestId("column-title-input-1")).toHaveValue(
    "test header",
  );
});

test.describe("three columns at 1280px", () => {
  const now = Date.now();
  test.use({
    seed: {
      board: {
        columns: ["To Do", "In Progress", "Done"].map((title, i) => ({
          id: `col-${i}`,
          title,
          createdAt: now,
          updatedAt: now,
          cards: [],
        })),
      },
    },
  });

  test("fit without horizontal scrolling", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await expect(page.getByTestId("column-2")).toBeVisible();
    const fits = await page
      .getByTestId("board-scroller")
      .evaluate((el) => el.scrollWidth <= el.clientWidth);
    expect(fits).toBe(true);
  });
});

test("rename from the column menu focuses and selects the title", async ({
  page,
}) => {
  await page.getByTestId("add-column-button").click();
  await openColumnMenu(page, 0);
  await page.getByTestId("rename-column-button-0").click();

  const title = page.getByTestId("column-title-input-0");
  await expect(title).toBeFocused();
  await page.keyboard.type("Backlog");
  await expect(title).toHaveValue("Backlog");
});
