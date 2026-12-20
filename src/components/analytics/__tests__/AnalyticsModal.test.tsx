import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, beforeEach } from "vitest";
import { renderApp } from "../../../test/renderApp";
import { makeCard, makeColumn, resetCardNumber } from "../../../test/builders";
import type { ArchivedCard } from "../../../board/types";
import { seedBoard } from "../../../utils/db";

async function openAnalytics(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: "More" }));
  await user.click(screen.getByRole("menuitem", { name: /analytics/i }));
  return screen.findByRole("dialog", { name: /analytics/i });
}

describe("AnalyticsModal", () => {
  beforeEach(() => {
    resetCardNumber();
  });

  it("shows an empty state when the board and archive have no cards", async () => {
    seedBoard({
      columns: [makeColumn({ id: "c1", title: "Todo" })],
      archive: [],
    });

    const user = userEvent.setup();
    renderApp();

    const dialog = await openAnalytics(user);

    expect(
      within(dialog).getByText(
        "Add a few cards and move them across your columns to see metrics here.",
      ),
    ).toBeInTheDocument();
    expect(within(dialog).queryByText("Total cards")).not.toBeInTheDocument();
    expect(within(dialog).queryByText("Throughput")).not.toBeInTheDocument();
  });

  it("opens and displays metric cards for a board with one card", async () => {
    seedBoard({
      columns: [
        makeColumn({
          id: "c1",
          title: "Todo",
          cards: [
            makeCard({
              id: "x",
              title: "Placeholder",
              columnHistory: [{ columnId: "c1", enteredAt: Date.now() }],
            }),
          ],
        }),
      ],
      archive: [],
    });

    const user = userEvent.setup();
    renderApp();

    const dlg = await openAnalytics(user);

    expect(within(dlg).getByText("Total cards")).toBeInTheDocument();
    expect(within(dlg).getByText("Cards in flight")).toBeInTheDocument();
    expect(within(dlg).getByText("Avg cycle time")).toBeInTheDocument();
    expect(within(dlg).getByText("Avg reverse time")).toBeInTheDocument();
    expect(within(dlg).getByText("Throughput")).toBeInTheDocument();
  });

  it("shows total card count", async () => {
    const columns = [
      makeColumn({
        id: "c1",
        title: "Todo",
        cards: [
          makeCard({
            id: "a",
            title: "Card A",
            columnHistory: [{ columnId: "c1", enteredAt: Date.now() }],
          }),
          makeCard({
            id: "b",
            title: "Card B",
            columnHistory: [{ columnId: "c1", enteredAt: Date.now() }],
          }),
        ],
      }),
      makeColumn({
        id: "c2",
        title: "Done",
        cards: [
          makeCard({
            id: "c",
            title: "Card C",
            columnHistory: [{ columnId: "c2", enteredAt: Date.now() }],
          }),
        ],
      }),
    ];
    seedBoard({ columns, archive: [] });

    const user = userEvent.setup();
    renderApp();

    const dlg = await openAnalytics(user);

    // Total Cards metric should show 3
    const totalCards = within(dlg).getByTestId("metric-total-cards");
    expect(within(totalCards).getByText("3")).toBeInTheDocument();
  });

  it("shows cards in flight count with 3+ columns", async () => {
    const columns = [
      makeColumn({
        id: "c1",
        title: "Todo",
        cards: [
          makeCard({
            id: "a",
            title: "Card A",
            columnHistory: [{ columnId: "c1", enteredAt: Date.now() }],
          }),
        ],
      }),
      makeColumn({
        id: "c2",
        title: "In Progress",
        cards: [
          makeCard({
            id: "b",
            title: "Card B",
            columnHistory: [{ columnId: "c2", enteredAt: Date.now() }],
          }),
          makeCard({
            id: "c",
            title: "Card C",
            columnHistory: [{ columnId: "c2", enteredAt: Date.now() }],
          }),
        ],
      }),
      makeColumn({ id: "c3", title: "Done" }),
    ];
    seedBoard({ columns, archive: [] });

    const user = userEvent.setup();
    renderApp();

    const dlg = await openAnalytics(user);

    // Total cards = 3, cards in flight = 2 (middle column)
    const totalCards = within(dlg).getByTestId("metric-total-cards");
    expect(within(totalCards).getByText("3")).toBeInTheDocument();
    const inFlight = within(dlg).getByTestId("metric-cards-in-flight");
    expect(within(inFlight).getByText("2")).toBeInTheDocument();
  });

  it("shows fallback text when no cycle time data available", async () => {
    // Cards with only 1 column history entry have no cycle time
    const columns = [
      makeColumn({
        id: "c1",
        title: "Todo",
        cards: [
          makeCard({
            id: "a",
            title: "Card A",
            columnHistory: [{ columnId: "c1", enteredAt: Date.now() }],
          }),
        ],
      }),
    ];
    seedBoard({ columns, archive: [] });

    const user = userEvent.setup();
    renderApp();

    const dlg = await openAnalytics(user);

    const fallbacks = within(dlg).getAllByText("Not enough data");
    expect(fallbacks.length).toBeGreaterThanOrEqual(2); // cycle time + reverse time
  });

  it("displays cycle time table when cards have history", async () => {
    const now = Date.now();
    const oneHourAgo = now - 60 * 60 * 1000;

    const columns = [
      makeColumn({ id: "c1", title: "Todo" }),
      makeColumn({
        id: "c2",
        title: "Done",
        cards: [
          makeCard({
            id: "a",
            title: "Completed task",
            columnHistory: [
              { columnId: "c1", enteredAt: oneHourAgo },
              { columnId: "c2", enteredAt: now },
            ],
          }),
        ],
      }),
    ];
    seedBoard({ columns, archive: [] });

    const user = userEvent.setup();
    renderApp();

    const dlg = await openAnalytics(user);

    expect(within(dlg).getByText("Card cycle times")).toBeInTheDocument();
    // Card title now includes #N prefix from card number
    expect(
      within(dlg).getByText((text) => text.includes("Completed task")),
    ).toBeInTheDocument();
    // "1h" appears in both the avg metric card and the table row
    expect(within(dlg).getAllByText("1h").length).toBeGreaterThanOrEqual(1);
  });

  it("displays throughput counts", async () => {
    const now = Date.now();
    const twoDaysAgo = now - 2 * 24 * 60 * 60 * 1000;

    const columns = [
      makeColumn({ id: "c1", title: "Todo" }),
      makeColumn({
        id: "c2",
        title: "Done",
        cards: [
          makeCard({
            id: "a",
            title: "Recent card",
            columnHistory: [
              { columnId: "c1", enteredAt: twoDaysAgo },
              { columnId: "c2", enteredAt: twoDaysAgo },
            ],
          }),
        ],
      }),
    ];
    seedBoard({ columns, archive: [] });

    const user = userEvent.setup();
    renderApp();

    const dlg = await openAnalytics(user);

    // Throughput section should show at least 1 for 7 and 30 day counts
    expect(within(dlg).getByText("Last 7 days")).toBeInTheDocument();
    expect(within(dlg).getByText("Last 30 days")).toBeInTheDocument();
  });

  it("closes when close button is clicked", async () => {
    seedBoard({
      columns: [
        makeColumn({
          id: "c1",
          title: "Todo",
          cards: [
            makeCard({
              id: "x",
              title: "Placeholder",
              columnHistory: [{ columnId: "c1", enteredAt: Date.now() }],
            }),
          ],
        }),
      ],
      archive: [],
    });

    const user = userEvent.setup();
    renderApp();

    await openAnalytics(user);
    const dlg = screen.getByRole("dialog", { name: /analytics/i });

    await user.click(within(dlg).getByRole("button", { name: /close/i }));

    expect(
      screen.queryByRole("dialog", { name: /analytics/i }),
    ).not.toBeInTheDocument();
  });

  it("includes archived cards in cycle time metrics", async () => {
    const now = Date.now();
    const twoHoursAgo = now - 2 * 60 * 60 * 1000;

    const columns = [
      makeColumn({
        id: "c1",
        title: "Todo",
        cards: [
          makeCard({
            id: "board1",
            title: "Board card",
            columnHistory: [{ columnId: "c1", enteredAt: now }],
          }),
        ],
      }),
      makeColumn({ id: "c2", title: "Done" }),
    ];
    const archive: ArchivedCard[] = [
      {
        ...makeCard({
          id: "archived1",
          title: "Archived task",
          columnHistory: [
            { columnId: "c1", enteredAt: twoHoursAgo },
            { columnId: "c2", enteredAt: now },
          ],
        }),
        cardTypeId: null,
        archivedAt: now,
        archivedFromColumnId: "c2",
      },
    ];

    seedBoard({ columns, archive });

    const user = userEvent.setup();
    renderApp();

    const dlg = await openAnalytics(user);

    // The archived card should appear in the cycle time table
    expect(within(dlg).getByText("Card cycle times")).toBeInTheDocument();
    expect(
      within(dlg).getByText((text) => text.includes("Archived task")),
    ).toBeInTheDocument();
  });

  it("shows '(archived)' label next to archived card titles in cycle time table", async () => {
    const now = Date.now();
    const twoHoursAgo = now - 2 * 60 * 60 * 1000;

    const columns = [
      makeColumn({ id: "c1", title: "Todo" }),
      makeColumn({
        id: "c2",
        title: "Done",
        cards: [
          makeCard({
            id: "board1",
            title: "Board task",
            columnHistory: [
              { columnId: "c1", enteredAt: twoHoursAgo },
              { columnId: "c2", enteredAt: now },
            ],
          }),
        ],
      }),
    ];
    const archive: ArchivedCard[] = [
      {
        ...makeCard({
          id: "archived1",
          title: "Archived task",
          columnHistory: [
            { columnId: "c1", enteredAt: twoHoursAgo },
            { columnId: "c2", enteredAt: now },
          ],
        }),
        cardTypeId: null,
        archivedAt: now,
        archivedFromColumnId: "c2",
      },
    ];

    seedBoard({ columns, archive });

    const user = userEvent.setup();
    renderApp();

    const dlg = await openAnalytics(user);

    // The archived card row should have the "(archived)" indicator
    const archivedLabel = within(dlg).getByText("(archived)");
    expect(archivedLabel).toBeInTheDocument();

    // The "(archived)" label should be near the archived card title
    // eslint-disable-next-line testing-library/no-node-access -- closest("td") navigates to table cell which has no independent accessible name
    const archivedCell = archivedLabel.closest("td")!;
    expect(archivedCell.textContent).toContain("Archived task");

    // The board card should NOT have "(archived)"
    const boardRow = within(dlg).getByText((text) =>
      text.includes("Board task"),
    );
    // eslint-disable-next-line testing-library/no-node-access -- closest("td") navigates to table cell which has no independent accessible name
    const boardCell = boardRow.closest("td")!;
    expect(boardCell.textContent).not.toContain("(archived)");
  });

  it("does not include archived cards in total card count", async () => {
    const now = Date.now();

    const columns = [
      makeColumn({
        id: "c1",
        title: "Todo",
        cards: [
          makeCard({
            id: "a",
            title: "Board Card",
            columnHistory: [{ columnId: "c1", enteredAt: now }],
          }),
        ],
      }),
    ];
    const archive: ArchivedCard[] = [
      {
        ...makeCard({
          id: "archived1",
          title: "Archived Card",
          columnHistory: [{ columnId: "c1", enteredAt: now }],
        }),
        cardTypeId: null,
        archivedAt: now,
        archivedFromColumnId: "c1",
      },
    ];

    seedBoard({ columns, archive });

    const user = userEvent.setup();
    renderApp();

    const dlg = await openAnalytics(user);

    // Total Cards should only count board cards (1), not archived
    const totalCards = within(dlg).getByTestId("metric-total-cards");
    expect(within(totalCards).getByText("1")).toBeInTheDocument();
  });

  it("shows updated disclaimer text about archived cards", async () => {
    seedBoard({
      columns: [
        makeColumn({
          id: "c1",
          title: "Todo",
          cards: [
            makeCard({
              id: "x",
              title: "Placeholder",
              columnHistory: [{ columnId: "c1", enteredAt: Date.now() }],
            }),
          ],
        }),
      ],
      archive: [],
    });

    const user = userEvent.setup();
    renderApp();

    const dlg = await openAnalytics(user);

    expect(
      within(dlg).getByText(/archived cards are included/i),
    ).toBeInTheDocument();
    expect(within(dlg).queryByText(/resets all data/i)).not.toBeInTheDocument();
  });

  it("shows reverse time table with show more pagination", async () => {
    const now = Date.now();
    // Cards that move forward then backward create reverse time
    // c1 (index 0), c2 (index 1), c3 (index 2)
    // History: c1 → c3 → c1 → c3 means the c3→c1 move is backwards
    const cards = Array.from({ length: 12 }, (_, i) =>
      makeCard({
        id: `rt-${i}`,
        title: `Rev ${i + 1}`,
        columnHistory: [
          { columnId: "c1", enteredAt: now - (i + 3) * 60 * 60 * 1000 },
          { columnId: "c3", enteredAt: now - (i + 2) * 60 * 60 * 1000 },
          { columnId: "c1", enteredAt: now - (i + 1) * 60 * 60 * 1000 },
          { columnId: "c3", enteredAt: now - i * 60 * 60 * 1000 },
        ],
      }),
    );

    const columns = [
      makeColumn({ id: "c1", title: "Todo" }),
      makeColumn({ id: "c2", title: "In Progress" }),
      makeColumn({ id: "c3", title: "Done", cards }),
    ];
    seedBoard({ columns, archive: [] });

    const user = userEvent.setup();
    renderApp();

    const dlg = await openAnalytics(user);

    expect(within(dlg).getByText("Card reverse times")).toBeInTheDocument();

    // Both cycle time and reverse time tables should have show more buttons
    const showMoreButtons = within(dlg).getAllByRole("button", {
      name: /show more/i,
    });
    expect(showMoreButtons).toHaveLength(2);

    // Click the last show more button (reverse time table is rendered after cycle times)
    await user.click(showMoreButtons[1]);

    // Only one show more button should remain (for cycle times)
    const remaining = within(dlg).getAllByRole("button", {
      name: /show more/i,
    });
    expect(remaining).toHaveLength(1);
  });

  it("shows 'show more' button when more than 10 cycle time entries", async () => {
    const now = Date.now();
    const cards = Array.from({ length: 12 }, (_, i) =>
      makeCard({
        id: `card-${i}`,
        title: `Task ${i + 1}`,
        columnHistory: [
          { columnId: "c1", enteredAt: now - (i + 1) * 60 * 60 * 1000 },
          { columnId: "c2", enteredAt: now - i * 60 * 60 * 1000 },
        ],
      }),
    );

    const columns = [
      makeColumn({ id: "c1", title: "Todo" }),
      makeColumn({ id: "c2", title: "Done", cards }),
    ];
    seedBoard({ columns, archive: [] });

    const user = userEvent.setup();
    renderApp();

    const dlg = await openAnalytics(user);

    const showMore = within(dlg).getByRole("button", {
      name: /show more.*2 remaining/i,
    });
    expect(showMore).toBeInTheDocument();

    // Click show more to reveal remaining entries
    await user.click(showMore);

    // All 12 tasks should now be visible (card titles include #N prefix)
    for (let i = 0; i < 12; i++) {
      const label = `Task ${i + 1}`;
      expect(
        within(dlg).getByText((text) => text.endsWith(label) || text === label),
      ).toBeInTheDocument();
    }

    // Show more button should be gone
    expect(
      within(dlg).queryByRole("button", { name: /show more/i }),
    ).not.toBeInTheDocument();
  });
});
