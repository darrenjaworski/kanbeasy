import { test, expect, idbKvGet, idbGetBoard } from "./fixtures";

test("can select a dark theme", async ({ page }) => {
  await page.getByRole("button", { name: /open settings/i }).click();
  const dlg = page.getByRole("dialog", { name: /settings/i });
  await expect(dlg).toBeVisible();

  // Expand the Appearance section

  // Switch to dark mode, then pick a dark theme
  await dlg.getByRole("button", { name: /dark/i }).click();
  await dlg.getByRole("button", { name: /midnight theme/i }).click();

  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.classList.contains("dark")),
    )
    .toBe(true);

  await dlg.getByRole("button", { name: /close settings/i }).click();
});

test("has a setting to adjust the size of the cards", async ({ page }) => {
  // Prepare a column with a couple of cards
  await page.getByTestId("add-column-button").click();
  const column = page.getByTestId("column-0");
  await expect(column).toBeVisible();
  await column.getByTestId("add-card-button-0").click();
  await column.getByTestId("add-card-button-0").click();

  // Open settings and verify default selection (Compact/small)
  await page.getByRole("button", { name: /open settings/i }).click();
  const dlg = page.getByRole("dialog", { name: /settings/i });
  await expect(dlg).toBeVisible();
  const compactBtn = dlg.getByRole("button", { name: /compact/i });
  await expect(compactBtn).toHaveAttribute("aria-pressed", "true");
  await dlg.getByRole("button", { name: /close settings/i }).click();

  // rows should be 1 for small (compact)
  await expect(column.getByTestId("card-content-0")).toHaveAttribute(
    "rows",
    "1",
  );

  // Set Comfortable (rows = 2) — Appearance already persisted as open
  await page.getByRole("button", { name: /open settings/i }).click();
  const dlg2 = page.getByRole("dialog", { name: /settings/i });
  await dlg2.getByRole("button", { name: /comfortable/i }).click();
  await dlg2.getByRole("button", { name: /close settings/i }).click();
  await expect(column.getByTestId("card-content-0")).toHaveAttribute(
    "rows",
    "2",
  );

  // Set Spacious (rows = 3) — Appearance still persisted as open
  await page.getByRole("button", { name: /open settings/i }).click();
  const dlg3 = page.getByRole("dialog", { name: /settings/i });
  await dlg3.getByRole("button", { name: /spacious/i }).click();
  await dlg3.getByRole("button", { name: /close settings/i }).click();
  await expect(column.getByTestId("card-content-0")).toHaveAttribute(
    "rows",
    "3",
  );
});

test("header labels are always visible", async ({ page }) => {
  // Add a column so view toggles are enabled
  await page.getByTestId("add-column-button").click();
  const col = page.getByTestId("column-0");
  await col.getByTestId("add-card-button-0").click();

  // Labels show by default, and there is no compact-header setting to change
  await expect(page.getByText("Settings")).toBeVisible();
  await expect(page.getByText("Board")).toBeVisible();
  // Analytics lives in the "⋯" menu, which is always available
  await expect(
    page.getByRole("button", { name: "More", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "More", exact: true }).click();
  await expect(
    page.getByRole("menuitem", { name: /analytics/i }),
  ).toBeVisible();
  await page.keyboard.press("Escape");

  await page.getByRole("button", { name: /open settings/i }).click();
  const dlg = page.getByRole("dialog", { name: /settings/i });
  const preferences = dlg.getByRole("button", { name: /^preferences$/i });
  for (let i = 0; i < 3; i++) {
    if ((await preferences.getAttribute("aria-expanded")) === "true") break;
    await preferences.click();
  }

  await expect(dlg.getByText("Compact header")).toBeHidden();
  await expect(dlg.getByText("Accent gradient")).toBeHidden();
  await expect(dlg.getByText("Hold to drag")).toBeHidden();
  await expect(dlg.getByText("Lock column order")).toBeHidden();
  await expect(dlg.getByText("Keyboard shortcuts")).toBeHidden();
  await expect(
    dlg.getByRole("switch", { name: /column resizing/i }),
  ).toBeVisible();
  await expect(
    dlg.getByRole("switch", { name: /warn before removing/i }),
  ).toBeVisible();
  await expect(
    dlg.getByRole("switch", { name: /owl assistant/i }),
  ).toBeVisible();
  await dlg.getByRole("button", { name: /close settings/i }).click();
});

test("can wipe the board data", async ({ page }) => {
  // Create some board data
  await page.getByTestId("add-column-button").click();
  await page.getByTestId("add-column-button").click();
  const col0 = page.getByTestId("column-0");
  await expect(col0).toBeVisible();
  await col0.getByTestId("add-card-button-0").click();

  // Theme and density keys are already set by ThemeProvider on load

  // Open settings and clear
  await page.getByRole("button", { name: /open settings/i }).click();
  const dlg = page.getByRole("dialog", { name: /settings/i });
  await expect(dlg).toBeVisible();
  await dlg.getByRole("button", { name: /data/i }).click();
  await dlg.getByRole("button", { name: /clear all data/i }).click();
  await page.getByTestId("confirm-delete-button").click();

  // Board should be empty
  await expect(page.locator('[data-testid^="column-"]')).toHaveCount(0);

  // IndexedDB settings should be cleared
  await expect.poll(() => idbKvGet(page, "kanbeasy:theme")).toBeNull();
  await expect.poll(() => idbKvGet(page, "kanbeasy:cardDensity")).toBeNull();
});

test("clear board asks for confirmation before emptying the board", async ({
  page,
}) => {
  await page.getByTestId("add-column-button").click();
  const col0 = page.getByTestId("column-0");
  await col0.getByTestId("add-card-button-0").click();

  await page.getByRole("button", { name: /open settings/i }).click();
  const dlg = page.getByRole("dialog", { name: /settings/i });
  await dlg.getByRole("button", { name: /data/i }).click();

  // Cancel leaves cards in place
  await dlg.getByRole("button", { name: /clear board data/i }).click();
  const confirmDlg = page.getByRole("dialog", { name: /clear board data\?/i });
  await expect(confirmDlg).toBeVisible();
  const columnsBefore = await page.locator('[data-testid^="column-"]').count();
  await confirmDlg.getByRole("button", { name: /cancel/i }).click();
  await expect(confirmDlg).not.toBeVisible();
  await expect(page.locator('[data-testid^="column-"]')).toHaveCount(
    columnsBefore,
  );

  // Confirm empties the board
  await dlg.getByRole("button", { name: /clear board data/i }).click();
  await page.getByTestId("confirm-delete-button").click();
  await expect(page.locator('[data-testid^="column-"]')).toHaveCount(0);
});

test("undoing clear board keeps new card numbers unique", async ({ page }) => {
  await page.getByTestId("add-column-button").click();
  const col0 = page.getByTestId("column-0");
  await col0.getByTestId("add-card-button-0").click();
  await col0.getByTestId("add-card-button-0").click();
  await expect(col0.locator('[data-testid^="card-"]')).not.toHaveCount(0);

  // Clear the board, then undo from the toast
  await page.getByRole("button", { name: /open settings/i }).click();
  const dlg = page.getByRole("dialog", { name: /settings/i });
  await dlg.getByRole("button", { name: /data/i }).click();
  await dlg.getByRole("button", { name: /clear board data/i }).click();
  await page.getByTestId("confirm-delete-button").click();
  await expect(page.locator('[data-testid^="column-"]')).toHaveCount(0);

  const toast = page.getByTestId("toast");
  await expect(toast).toContainText("Board cleared");
  await toast.getByRole("button", { name: "Undo" }).click();
  await page.keyboard.press("Escape"); // close Settings
  await expect(dlg).not.toBeVisible();
  await expect(page.getByTestId("column-0")).toBeVisible();

  // A card added after the undo must not reuse a restored card's number
  await page.getByTestId("column-0").getByTestId("add-card-button-0").click();

  await expect
    .poll(async () => {
      const board = (await idbGetBoard(page)) as {
        columns: { cards: { number: number }[] }[];
      } | null;
      const numbers = (board?.columns ?? []).flatMap((c) =>
        c.cards.map((card) => card.number),
      );
      return { count: numbers.length, unique: new Set(numbers).size };
    })
    .toEqual({ count: 3, unique: 3 });
});

test("keyboard users can Tab from Settings to the toast's Undo", async ({
  page,
}) => {
  await page.getByTestId("add-column-button").click();
  await expect(page.getByTestId("column-0")).toBeVisible();

  await page.getByRole("button", { name: /open settings/i }).click();
  const dlg = page.getByRole("dialog", { name: /settings/i });
  await dlg.getByRole("button", { name: /data/i }).click();
  await dlg.getByRole("button", { name: /clear board data/i }).click();
  await page.getByTestId("confirm-delete-button").click();
  await expect(page.getByTestId("column-0")).toHaveCount(0);
  await expect(dlg).toBeVisible();

  const undo = page.getByTestId("toast").getByRole("button", { name: "Undo" });
  await expect(undo).toBeVisible();

  // Shift+Tab from the dialog's first control wraps to the end of the cycle,
  // which is the toast. Focus must never leave the dialog for the page.
  await dlg.getByRole("button", { name: /close/i }).first().focus();
  await page.keyboard.press("Shift+Tab");
  const dismiss = page
    .getByTestId("toast")
    .getByRole("button", { name: /dismiss/i });
  await expect(dismiss).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(undo).toBeFocused();

  // Back into the dialog's last control, then forward to the toast again.
  // The toast region sits before the modal in the DOM, so this only works
  // if the trap moves focus itself rather than leaving it to the browser.
  await page.keyboard.press("Shift+Tab");
  await expect
    .poll(() => dlg.evaluate((el) => el.contains(document.activeElement)))
    .toBe(true);
  await page.keyboard.press("Tab");
  await expect(undo).toBeFocused();

  await page.keyboard.press("Enter");
  await expect(page.getByTestId("column-0")).toBeVisible();
  await expect(dlg).toBeVisible();
});
