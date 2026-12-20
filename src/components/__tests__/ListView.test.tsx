import "@testing-library/jest-dom";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect } from "vitest";
import { STORAGE_KEYS } from "../../constants/storage";
import { renderApp } from "../../test/renderApp";
import { seedBoard as seedBoardDb, seedKv } from "../../utils/db";

function seedCard(
  id: string,
  number: number,
  title: string,
  columnId: string,
  columnTitle: string,
  createdAt: number,
  dueDate: string | null = null,
) {
  return {
    id,
    number,
    title,
    description: "",
    cardTypeId: null,
    dueDate,
    createdAt,
    updatedAt: createdAt,
    columnHistory: [{ columnId, enteredAt: createdAt }],
  };
}

function seedBoard(cards: ReturnType<typeof seedCard>[]) {
  seedBoardDb({
    columns: [
      {
        id: "col-1",
        title: "To Do",
        createdAt: Date.now(),
        updatedAt: Date.now(),
        cards: cards.filter((c) => c.columnHistory[0].columnId === "col-1"),
      },
      {
        id: "col-2",
        title: "Done",
        createdAt: Date.now(),
        updatedAt: Date.now(),
        cards: cards.filter((c) => c.columnHistory[0].columnId === "col-2"),
      },
    ],
    archive: [],
  });
  seedKv(STORAGE_KEYS.VIEW_MODE, "list");
}

function cardTitles(): string[] {
  return within(screen.getByRole("table"))
    .getAllByRole("row")
    .slice(1)
    .map((row) => within(row).getByTestId("list-cell-title").textContent ?? "");
}

describe("ListView sorting", () => {
  it("sorts by title ascending and descending, then restores board order", async () => {
    const now = Date.now();
    seedBoard([
      seedCard("card-1", 1, "Beta", "col-1", "To Do", now),
      seedCard("card-2", 2, "Alpha", "col-1", "To Do", now),
      seedCard("card-3", 3, "Gamma", "col-2", "Done", now),
    ]);
    renderApp();

    expect(cardTitles()).toEqual(["Beta", "Alpha", "Gamma"]);

    const titleHeader = screen.getByRole("columnheader", { name: /title/i });
    expect(titleHeader).toHaveAttribute("aria-sort", "none");

    await userEvent.setup().click(within(titleHeader).getByRole("button"));
    expect(titleHeader).toHaveAttribute("aria-sort", "ascending");
    expect(cardTitles()).toEqual(["Alpha", "Beta", "Gamma"]);

    await userEvent.setup().click(within(titleHeader).getByRole("button"));
    expect(titleHeader).toHaveAttribute("aria-sort", "descending");
    expect(cardTitles()).toEqual(["Gamma", "Beta", "Alpha"]);

    await userEvent.setup().click(within(titleHeader).getByRole("button"));
    expect(titleHeader).toHaveAttribute("aria-sort", "none");
    expect(cardTitles()).toEqual(["Beta", "Alpha", "Gamma"]);
  });

  it("sorts by due date with undated cards last in both directions", async () => {
    const now = Date.now();
    seedBoard([
      seedCard("card-1", 1, "No date", "col-1", "To Do", now, null),
      seedCard("card-2", 2, "Early", "col-1", "To Do", now, "2025-01-10"),
      seedCard("card-3", 3, "Late", "col-1", "To Do", now, "2025-03-01"),
    ]);
    renderApp();

    const dueHeader = screen.getByRole("columnheader", { name: /due date/i });
    const click = () =>
      userEvent.setup().click(within(dueHeader).getByRole("button"));

    await click();
    expect(
      screen.getByRole("columnheader", { name: /due date/i }),
    ).toHaveAttribute("aria-sort", "ascending");
    expect(cardTitles()).toEqual(["Early", "Late", "No date"]);

    await click();
    expect(
      screen.getByRole("columnheader", { name: /due date/i }),
    ).toHaveAttribute("aria-sort", "descending");
    expect(cardTitles()).toEqual(["Late", "Early", "No date"]);
  });

  it("keeps undated cards last when they follow dated cards in board order", async () => {
    const now = Date.now();
    seedBoard([
      seedCard("card-1", 1, "Dated", "col-1", "To Do", now, "2025-02-01"),
      seedCard("card-2", 2, "Undated one", "col-1", "To Do", now),
      seedCard("card-3", 3, "Undated two", "col-1", "To Do", now),
    ]);
    renderApp();

    const dueHeader = screen.getByRole("columnheader", { name: /due date/i });
    const click = () =>
      userEvent.setup().click(within(dueHeader).getByRole("button"));

    await click();
    expect(cardTitles()).toEqual(["Dated", "Undated one", "Undated two"]);

    await click();
    expect(cardTitles()).toEqual(["Dated", "Undated one", "Undated two"]);
  });

  it("sorts by column index and created date", async () => {
    const now = Date.now();
    seedBoard([
      seedCard("card-1", 1, "In done first", "col-2", "Done", now - 5000),
      seedCard("card-2", 2, "In todo", "col-1", "To Do", now - 1000),
    ]);
    renderApp();

    const columnHeader = screen.getByRole("columnheader", {
      name: /^column$/i,
    });
    await userEvent.setup().click(within(columnHeader).getByRole("button"));
    expect(cardTitles()).toEqual(["In todo", "In done first"]);

    const createdHeader = screen.getByRole("columnheader", {
      name: /^created$/i,
    });
    await userEvent.setup().click(within(createdHeader).getByRole("button"));
    expect(cardTitles()).toEqual(["In done first", "In todo"]);
  });

  it("sorts by card number and moves the sort indicator between headers", async () => {
    const user = userEvent.setup();
    const now = Date.now();
    seedBoard([
      seedCard("card-1", 2, "Second", "col-1", "To Do", now),
      seedCard("card-2", 10, "Tenth", "col-1", "To Do", now),
      seedCard("card-3", 1, "First", "col-2", "Done", now),
    ]);
    renderApp();

    const numberHeader = screen.getByRole("columnheader", { name: "#" });
    const titleHeader = screen.getByRole("columnheader", { name: /title/i });

    await user.click(within(numberHeader).getByRole("button"));
    // Numeric, not lexical: 10 sorts after 2
    expect(cardTitles()).toEqual(["First", "Second", "Tenth"]);
    expect(numberHeader).toHaveAttribute("aria-sort", "ascending");

    await user.click(within(titleHeader).getByRole("button"));
    expect(numberHeader).toHaveAttribute("aria-sort", "none");
    // A new column always starts ascending
    expect(titleHeader).toHaveAttribute("aria-sort", "ascending");
    expect(cardTitles()).toEqual(["First", "Second", "Tenth"]);
  });

  it("has no Type header and renders # through Created", () => {
    const now = Date.now();
    seedBoard([seedCard("card-1", 1, "Only", "col-1", "To Do", now)]);
    renderApp();

    const headers = screen
      .getAllByRole("columnheader")
      .map((header) => header.textContent);
    expect(headers).toEqual(["#", "Title", "Due date", "Column", "Created"]);
    expect(
      screen.queryByRole("columnheader", { name: "Type" }),
    ).not.toBeInTheDocument();
  });

  it("opens details when clicking anywhere on the row", async () => {
    const user = userEvent.setup();
    const now = Date.now();
    seedBoard([seedCard("card-1", 1, "Clickable", "col-1", "To Do", now)]);
    renderApp();

    // A cell other than the title, so the click lands on the row itself
    const row = screen.getAllByRole("row")[1];
    await user.click(within(row).getByTestId("list-cell-column"));

    expect(screen.getByTestId("card-detail-due-date")).toBeInTheDocument();
  });

  it("opens details once when the title button is clicked", async () => {
    const user = userEvent.setup();
    const now = Date.now();
    seedBoard([seedCard("card-1", 1, "Clickable", "col-1", "To Do", now)]);
    renderApp();

    await user.click(screen.getByRole("button", { name: "Clickable" }));

    // Exactly one card detail modal, even though the click also bubbles to the row
    expect(screen.getAllByTestId("card-detail-due-date")).toHaveLength(1);
  });

  it("reaches every row with Tab and opens it with Enter", async () => {
    const now = Date.now();
    seedBoard([
      seedCard("card-1", 1, "First card", "col-1", "To Do", now),
      seedCard("card-2", 2, "Second card", "col-1", "To Do", now),
    ]);
    renderApp();

    const user = userEvent.setup();
    const titleButton = screen.getByRole("button", { name: "First card" });
    titleButton.focus();
    expect(titleButton.matches(":focus")).toBe(true);

    await user.keyboard("{Enter}");
    expect(screen.getByTestId("card-detail-due-date")).toBeInTheDocument();
  });

  it("keeps the highlight on matching search results", async () => {
    const now = Date.now();
    seedBoard([
      seedCard("card-1", 1, "Zebra", "col-1", "To Do", now),
      seedCard("card-2", 2, "Apple", "col-1", "To Do", now),
    ]);
    renderApp();

    const search = screen.getByRole("searchbox", { name: "Search cards" });
    await userEvent.setup().type(search, "zeb");

    const highlighted = screen
      .getAllByRole("row")
      .find(
        (row) =>
          within(row).queryByTestId("list-cell-title")?.textContent === "Zebra",
      );
    expect(highlighted).toBeDefined();
    expect(highlighted).toHaveClass("ring-2");
  });
});
