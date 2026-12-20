import { test, expect, openCardMenu } from "./fixtures";

test("analytics opens from the more menu when there are no cards", async ({
  page,
}) => {
  await page.getByRole("button", { name: "More", exact: true }).click();
  await page.getByRole("menuitem", { name: /analytics/i }).click();

  await expect(page.getByRole("dialog", { name: /analytics/i })).toBeVisible();
});

test("archive is not offered in the more menu while it is empty", async ({
  page,
}) => {
  await page.getByRole("button", { name: "More", exact: true }).click();

  await expect(page.getByRole("menuitem", { name: /archive/i })).toHaveCount(0);
});

test("archive appears in the more menu with a count when cards are archived", async ({
  page,
}) => {
  await page.getByTestId("add-column-button").click();
  const column = page.getByTestId("column-0");
  await column.getByTestId("add-card-button-0").click();

  await column.getByTestId("card-0").hover();
  await openCardMenu(column, 0);
  await page.getByTestId("card-archive-0").click();

  await page.getByRole("button", { name: "More", exact: true }).click();
  await expect(
    page.getByRole("menuitem", { name: /archive \(1\)/i }),
  ).toBeVisible();
});

test("search input is disabled when there are no cards", async ({ page }) => {
  const searchInput = page.getByTestId("search-input");
  await expect(searchInput).toBeDisabled();
});

test("search input is enabled when a card exists", async ({ page }) => {
  await page.getByTestId("add-column-button").click();
  const column = page.getByTestId("column-0");
  await column.getByTestId("add-card-button-0").click();

  await expect(page.getByTestId("search-input")).toBeEnabled();
});

test("list and calendar views are always available, even with no cards", async ({
  page,
}) => {
  await page.getByTestId("add-column-button").click();

  await expect(page.getByRole("radio", { name: /list view/i })).toBeEnabled();
  await expect(
    page.getByRole("radio", { name: /calendar view/i }),
  ).toBeEnabled();
});

test("an empty list view offers a way back to the board", async ({ page }) => {
  await page.getByTestId("add-column-button").click();
  await page.getByRole("radio", { name: /list view/i }).click();

  await expect(page.getByText(/no cards yet/i)).toBeVisible();
  await page.getByRole("button", { name: "Go to board" }).click();

  await expect(page.getByRole("radio", { name: /board view/i })).toBeChecked();
});

test("an empty calendar says how to put cards on it", async ({ page }) => {
  await page.getByTestId("add-column-button").click();
  await page.getByRole("radio", { name: /calendar view/i }).click();

  await expect(page.getByText(/no cards have due dates yet/i)).toBeVisible();
});

test("list view toggle is enabled when cards exist", async ({ page }) => {
  await page.getByTestId("add-column-button").click();
  const column = page.getByTestId("column-0");
  await column.getByTestId("add-card-button-0").click();

  await expect(page.getByRole("radio", { name: /list view/i })).toBeEnabled();
});
