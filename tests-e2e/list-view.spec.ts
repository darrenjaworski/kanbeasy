import { test, expect, makeE2eCard } from "./fixtures";

const now = Date.now();

function seedBoard() {
  return {
    columns: [
      {
        id: "col-0",
        title: "To Do",
        createdAt: now,
        updatedAt: now,
        cards: [
          makeE2eCard("c1", "col-0", {
            number: 1,
            title: "Card 1",
            cardTypeId: "feat",
            cardTypeLabel: "Feature",
            cardTypeColor: "#22c55e",
            dueDate: "2025-06-15",
          }),
          makeE2eCard("c2", "col-0", {
            number: 2,
            title: "Card 2",
            cardTypeId: "fix",
            cardTypeLabel: "Fix",
            cardTypeColor: "#ef4444",
          }),
        ],
      },
      {
        id: "col-1",
        title: "Done",
        createdAt: now,
        updatedAt: now,
        cards: [makeE2eCard("c3", "col-1", { number: 3, title: "Card 3" })],
      },
    ],
  };
}

test.describe("List view", () => {
  test.use({ seed: { board: seedBoard(), nextCardNumber: 4 } });

  test.beforeEach(async ({ page }) => {
    // Switch to list view
    await page.getByRole("radio", { name: /list view/i }).click();
  });

  test("displays the expected column headers and no Type column", async ({
    page,
  }) => {
    const headers = page.locator("thead th");
    await expect(headers).toHaveCount(5);
    await expect(headers.nth(0)).toHaveText("#");
    await expect(headers.nth(1)).toHaveText("Title");
    await expect(headers.nth(2)).toHaveText("Due date");
    await expect(headers.nth(3)).toHaveText("Column");
    await expect(headers.nth(4)).toHaveText("Created");
    await expect(page.getByRole("columnheader", { name: "Type" })).toHaveCount(
      0,
    );
  });

  test("clicking anywhere on a row opens the card's details", async ({
    page,
  }) => {
    const firstRow = page.locator("tbody tr").first();
    const title = await firstRow.getByTestId("list-cell-title").innerText();

    await firstRow.getByTestId("list-cell-created").click();

    const detail = page.getByRole("dialog");
    await expect(detail).toBeVisible();
    await expect(detail.getByRole("textbox").first()).toHaveValue(title);
  });

  test("shows all cards from all columns", async ({ page }) => {
    const rows = page.locator("tbody tr");
    await expect(rows).toHaveCount(3);
  });

  test("sorts by due date with undated cards last, both directions", async ({
    page,
  }) => {
    const dueHeader = page.getByRole("columnheader", { name: /due date/i });
    const titleButton = (name: string) => page.getByRole("button", { name });

    await dueHeader.getByRole("button").click();
    await expect(dueHeader).toHaveAttribute("aria-sort", "ascending");
    await expect(titleButton("Card 1")).toBeVisible();
    await expect(titleButton("Card 2")).toBeVisible();
    await expect(titleButton("Card 3")).toBeVisible();
    await expect(
      page.locator("tbody tr").nth(0).getByTestId("list-cell-title"),
    ).toHaveText("Card 1");

    await dueHeader.getByRole("button").click();
    await expect(dueHeader).toHaveAttribute("aria-sort", "descending");
    await expect(
      page.locator("tbody tr").nth(0).getByTestId("list-cell-title"),
    ).toHaveText("Card 1");
    await expect(
      page.locator("tbody tr").nth(2).getByTestId("list-cell-title"),
    ).toHaveText("Card 3");
  });

  test("opens a card with the keyboard after sorting", async ({ page }) => {
    const dueHeader = page.getByRole("columnheader", { name: /due date/i });
    await dueHeader.getByRole("button").click();

    const title = page.getByRole("button", { name: "Card 1" });
    await title.focus();
    await expect(title).toBeFocused();
    await page.keyboard.press("Enter");

    await expect(page.getByTestId("card-detail-due-date")).toBeVisible();
  });

  test("displays card title and column name", async ({ page }) => {
    const rows = page.locator("tbody tr");

    // First row: title and column
    const firstRowTitle = rows.nth(0).getByTestId("list-cell-title");
    await expect(firstRowTitle).toHaveText("Card 1");

    const firstRowColumn = rows.nth(0).getByTestId("list-cell-column");
    await expect(firstRowColumn).toHaveText("To Do");

    // Third row is in "Done" column
    const thirdRowColumn = rows.nth(2).getByTestId("list-cell-column");
    await expect(thirdRowColumn).toHaveText("Done");
  });

  test("opens card detail modal when clicking a title", async ({ page }) => {
    const rows = page.locator("tbody tr");
    await rows.nth(0).getByRole("button").click();

    // Card detail modal should open with the due date field
    await expect(page.getByTestId("card-detail-due-date")).toBeVisible();
  });

  test("displays due date when present", async ({ page }) => {
    const rows = page.locator("tbody tr");

    // First card has due date
    const firstRowDue = rows.nth(0).getByTestId("list-cell-due-date");
    await expect(firstRowDue).toContainText("Jun");

    // Second card has no due date — shows em dash
    const secondRowDue = rows.nth(1).getByTestId("list-cell-due-date");
    await expect(secondRowDue).toHaveText("\u2014");
  });
});

test.describe("List view — empty board", () => {
  test.use({
    seed: {
      board: {
        columns: [
          {
            id: "col-0",
            title: "Empty",
            createdAt: now,
            updatedAt: now,
            cards: [],
          },
        ],
      },
    },
  });

  test("list view toggle is disabled when board has no cards", async ({
    page,
  }) => {
    await expect(
      page.getByRole("radio", { name: /list view/i }),
    ).toBeDisabled();
  });
});
