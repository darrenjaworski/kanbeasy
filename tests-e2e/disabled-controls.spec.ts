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

test("list view toggle is disabled when there are no cards", async ({
  page,
}) => {
  // Need at least one column for the view toggle to appear, but no cards
  await page.getByTestId("add-column-button").click();
  await expect(page.getByRole("radio", { name: /list view/i })).toBeDisabled();
});

test("list view toggle is enabled when cards exist", async ({ page }) => {
  await page.getByTestId("add-column-button").click();
  const column = page.getByTestId("column-0");
  await column.getByTestId("add-card-button-0").click();

  await expect(page.getByRole("radio", { name: /list view/i })).toBeEnabled();
});
