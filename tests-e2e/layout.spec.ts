import { test, expect, makeE2eCard } from "./fixtures";
import type { Locator, Page } from "@playwright/test";

const now = Date.now();

function board() {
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
            title: "Dated",
            dueDate: new Date(now).toLocaleDateString("en-CA"),
          }),
        ],
      },
    ],
  };
}

const viewports = [
  { width: 1280, height: 800 },
  { width: 1440, height: 900 },
];

for (const size of viewports) {
  test.describe(`shared page edges at ${size.width}×${size.height}`, () => {
    test.use({ viewport: size, seed: { board: board(), nextCardNumber: 2 } });

    // The header title and each view's first element must start at the same x.
    async function expectAlignedWith(page: Page, target: Locator) {
      const title = (await page.getByTestId("header-title").boundingBox())!;
      const content = (await target.boundingBox())!;
      expect(Math.abs(title.x - content.x)).toBeLessThanOrEqual(1);
    }

    test("board content lines up with the header", async ({ page }) => {
      await expectAlignedWith(page, page.getByTestId("column-0"));
    });

    test("list content lines up with the header", async ({ page }) => {
      await page.getByRole("radio", { name: /list view/i }).click();
      await expectAlignedWith(page, page.locator("table"));
    });

    test("calendar content lines up with the header", async ({ page }) => {
      await page.getByRole("radio", { name: /calendar view/i }).click();
      // The calendar's bordered panel is the content edge; the grid sits inside its padding
      await expectAlignedWith(page, page.getByTestId("calendar-panel"));
    });
  });
}
