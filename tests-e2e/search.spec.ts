import { test, expect, openCardMenu, makeE2eCard } from "./fixtures";

test("search input is disabled when there are no cards", async ({ page }) => {
  const searchInput = page.getByTestId("search-input");
  await expect(searchInput).toBeVisible();
  await expect(searchInput).toBeDisabled();
});

test("search input is enabled when cards exist", async ({ page }) => {
  await page.getByTestId("add-column-button").click();
  const column = page.getByTestId("column-0");
  await column.getByTestId("add-card-button-0").click();

  const searchInput = page.getByTestId("search-input");
  await expect(searchInput).toBeEnabled();

  await searchInput.fill("test query");
  await expect(searchInput).toHaveValue("test query");
});

test("shows match count when cards match the search", async ({ page }) => {
  // Create a column with two cards
  await page.getByTestId("add-column-button").click();
  const column = page.getByTestId("column-0");
  await column.getByTestId("add-card-button-0").click();
  await column.getByTestId("add-card-button-0").click();

  // Give cards distinct titles
  const card0 = column.getByTestId("card-content-0");
  await card0.click();
  await card0.fill("Buy groceries");
  await card0.press("Enter");

  const card1 = column.getByTestId("card-content-1");
  await card1.click();
  await card1.fill("Walk the dog");
  await card1.press("Enter");

  // Search for "groceries" - should match 1 card
  const searchInput = page.getByTestId("search-input");
  await searchInput.fill("groceries");
  await expect(page.getByText("1 match")).toBeVisible();
});

test("highlights matching cards with blue border", async ({ page }) => {
  // Create a column with two cards
  await page.getByTestId("add-column-button").click();
  const column = page.getByTestId("column-0");
  await column.getByTestId("add-card-button-0").click();
  await column.getByTestId("add-card-button-0").click();

  const card0 = column.getByTestId("card-content-0");
  await card0.click();
  await card0.fill("Important task");
  await card0.press("Enter");

  const card1 = column.getByTestId("card-content-1");
  await card1.click();
  await card1.fill("Other work");
  await card1.press("Enter");

  // Search for "important"
  await page.getByTestId("search-input").fill("important");
  await expect(page.getByText("1 match")).toBeVisible();

  // The matching card should have the blue ring highlight
  const matchingCard = column.getByTestId("card-0");
  await expect(matchingCard).toHaveAttribute("data-search-highlight", "true");

  // The non-matching card should not have the blue ring
  const otherCard = column.getByTestId("card-1");
  await expect(otherCard).not.toHaveAttribute("data-search-highlight");
});

test("does not show match count for short queries", async ({ page }) => {
  // Create a column with a card
  await page.getByTestId("add-column-button").click();
  const column = page.getByTestId("column-0");
  await column.getByTestId("add-card-button-0").click();

  const card = column.getByTestId("card-content-0");
  await card.click();
  await card.fill("Test card");
  await card.press("Enter");

  // Type only 1 character - should not trigger search
  const searchInput = page.getByTestId("search-input");
  await searchInput.fill("T");
  await expect(page.getByText(/\d+ match/)).not.toBeVisible();
});

test("matches cards by description content", async ({ page }) => {
  // Create a column with two cards
  await page.getByTestId("add-column-button").click();
  const column = page.getByTestId("column-0");
  await column.getByTestId("add-card-button-0").click();
  await column.getByTestId("add-card-button-0").click();

  // Give cards titles that won't match the search term
  const card0 = column.getByTestId("card-content-0");
  await card0.click();
  await card0.fill("Fix login bug");
  await card0.press("Enter");

  const card1 = column.getByTestId("card-content-1");
  await card1.click();
  await card1.fill("Update homepage");
  await card1.press("Enter");

  // Open first card's detail modal and add a description
  const cardEl = column.getByTestId("card-0");
  await cardEl.hover();
  await openCardMenu(column, 0);
  await page.getByTestId("card-detail-0").click();
  await page.getByTestId("card-detail-description-placeholder").click();
  const descInput = page.getByTestId("card-detail-description");
  await descInput.fill("Users cannot authenticate with OAuth provider");
  // Close modal by clicking close button
  await page.getByRole("button", { name: /close #\d+ card details/i }).click();

  // Search for text only in the description
  const searchInput = page.getByTestId("search-input");
  await searchInput.fill("OAuth");
  await expect(page.getByText("1 match")).toBeVisible();

  // First card should match via description
  await expect(column.getByTestId("card-0")).toHaveAttribute(
    "data-search-highlight",
    "true",
  );

  // Second card should not match
  await expect(column.getByTestId("card-1")).not.toHaveAttribute(
    "data-search-highlight",
  );
});

test("clears results when search is emptied", async ({ page }) => {
  // Create a column with a card
  await page.getByTestId("add-column-button").click();
  const column = page.getByTestId("column-0");
  await column.getByTestId("add-card-button-0").click();

  const card = column.getByTestId("card-content-0");
  await card.click();
  await card.fill("Searchable card");
  await card.press("Enter");

  const searchInput = page.getByTestId("search-input");
  await searchInput.fill("searchable");
  await expect(page.getByText("1 match")).toBeVisible();

  // Clear the search
  await searchInput.fill("");
  await expect(page.getByText(/\d+ match/)).not.toBeVisible();

  // Card should no longer be highlighted
  const cardEl = column.getByTestId("card-0");
  await expect(cardEl).not.toHaveAttribute("data-search-highlight");
});

test.describe("search on a phone", () => {
  const now = Date.now();
  test.use({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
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
                title: "Plan the launch",
              }),
            ],
          },
        ],
      },
      nextCardNumber: 2,
    },
  });

  test("search is one tap from the top bar and Cancel clears it", async ({
    page,
  }) => {
    await page.getByRole("button", { name: "Search cards" }).click();
    const row = page.getByTestId("mobile-search-row");
    await row.getByRole("searchbox").fill("launch");

    await expect(page.locator("[data-search-highlight]")).toHaveCount(1);

    await row.getByRole("button", { name: "Cancel" }).click();

    await expect(page.getByTestId("header-title")).toBeVisible();
    await expect(page.locator("[data-search-highlight]")).toHaveCount(0);
  });
});
