import { test, expect, makeE2eCard } from "./fixtures";

const now = Date.now();

/** One very tall column plus enough short ones to overflow horizontally. */
function tallBoard() {
  const tall = Array.from({ length: 25 }, (_, i) =>
    makeE2eCard(`t${i}`, "col-0", { number: i + 1, title: `Tall ${i + 1}` }),
  );
  const columns = [
    { id: "col-0", title: "Tall", createdAt: now, updatedAt: now, cards: tall },
    ...Array.from({ length: 5 }, (_, i) => ({
      id: `col-${i + 1}`,
      title: `Short ${i + 1}`,
      createdAt: now,
      updatedAt: now,
      cards: [],
    })),
  ];
  return { columns };
}

test.describe("desktop board layout", () => {
  test.use({ seed: { board: tallBoard(), nextCardNumber: 26 } });

  test("keeps the horizontal scrollbar at the bottom of the window", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 700 });
    const scroller = page.getByTestId("board-scroller");
    await expect(scroller).toBeVisible();

    // The board scrolls inside itself; the page doesn't grow with the column
    const pageScrolls = await page.evaluate(
      () => document.documentElement.scrollHeight > window.innerHeight + 1,
    );
    expect(pageScrolls).toBe(false);

    // The scroller (and so its horizontal scrollbar) ends near the window's
    // bottom edge, not under the tallest column
    const box = (await scroller.boundingBox())!;
    expect(box.y + box.height).toBeGreaterThan(700 - 40);
    expect(box.y + box.height).toBeLessThanOrEqual(700);

    // It overflows both ways, and the last card is reachable by scrolling
    const overflow = await scroller.evaluate((el) => ({
      x: el.scrollWidth > el.clientWidth,
      y: el.scrollHeight > el.clientHeight,
    }));
    expect(overflow).toEqual({ x: true, y: true });
    const last = page.getByText("Tall 25", { exact: true });
    await last.scrollIntoViewIfNeeded();
    await expect(last).toBeInViewport();
  });
});
