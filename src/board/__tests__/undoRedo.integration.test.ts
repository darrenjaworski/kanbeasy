import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { createElement, type ReactNode } from "react";
import { BoardProvider } from "../BoardProvider";
import { useBoard } from "../useBoard";

function wrapper({ children }: { children: ReactNode }) {
  return createElement(BoardProvider, null, children);
}

describe("undo/redo through BoardProvider", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("can undo addColumn", () => {
    const { result } = renderHook(() => useBoard(), { wrapper });

    act(() => result.current.resetBoard());
    expect(result.current.columns).toHaveLength(0);

    act(() => result.current.addColumn("New"));
    expect(result.current.columns).toHaveLength(1);

    act(() => result.current.undo());
    expect(result.current.columns).toHaveLength(0);
  });

  it("can undo removeColumn", () => {
    const { result } = renderHook(() => useBoard(), { wrapper });

    act(() => result.current.resetBoard());
    act(() => result.current.addColumn("Col A"));
    const colId = result.current.columns[0].id;

    act(() => result.current.removeColumn(colId));
    expect(result.current.columns).toHaveLength(0);

    act(() => result.current.undo());
    expect(result.current.columns).toHaveLength(1);
    expect(result.current.columns[0].title).toBe("Col A");
  });

  it("can undo addCard", () => {
    const { result } = renderHook(() => useBoard(), { wrapper });

    act(() => result.current.resetBoard());
    act(() => result.current.addColumn("Col"));
    const colId = result.current.columns[0].id;

    act(() => result.current.addCard(colId, "Card 1"));
    expect(result.current.columns[0].cards).toHaveLength(1);

    act(() => result.current.undo());
    expect(result.current.columns[0].cards).toHaveLength(0);
  });

  it("can undo removeCard", () => {
    const { result } = renderHook(() => useBoard(), { wrapper });

    act(() => result.current.resetBoard());
    act(() => result.current.addColumn("Col"));
    const colId = result.current.columns[0].id;
    act(() => result.current.addCard(colId, "Card 1"));
    const cardId = result.current.columns[0].cards[0].id;

    act(() => result.current.removeCard(colId, cardId));
    expect(result.current.columns[0].cards).toHaveLength(0);

    act(() => result.current.undo());
    expect(result.current.columns[0].cards).toHaveLength(1);
    expect(result.current.columns[0].cards[0].title).toBe("Card 1");
  });

  it("can undo updateCard", () => {
    const { result } = renderHook(() => useBoard(), { wrapper });

    act(() => result.current.resetBoard());
    act(() => result.current.addColumn("Col"));
    const colId = result.current.columns[0].id;
    act(() => result.current.addCard(colId, "Original"));
    const cardId = result.current.columns[0].cards[0].id;

    act(() => result.current.updateCard(colId, cardId, { title: "Updated" }));
    expect(result.current.columns[0].cards[0].title).toBe("Updated");

    act(() => result.current.undo());
    expect(result.current.columns[0].cards[0].title).toBe("Original");
  });

  it("can undo updateCard description", () => {
    const { result } = renderHook(() => useBoard(), { wrapper });

    act(() => result.current.resetBoard());
    act(() => result.current.addColumn("Col"));
    const colId = result.current.columns[0].id;
    act(() => result.current.addCard(colId, "Card"));
    const cardId = result.current.columns[0].cards[0].id;

    act(() =>
      result.current.updateCard(colId, cardId, { description: "Notes" }),
    );
    expect(result.current.columns[0].cards[0].description).toBe("Notes");

    act(() => result.current.undo());
    expect(result.current.columns[0].cards[0].description).toBe("");
  });

  it("can undo resetBoard", () => {
    const { result } = renderHook(() => useBoard(), { wrapper });

    act(() => result.current.resetBoard());
    act(() => result.current.addColumn("Col A"));
    act(() => result.current.addColumn("Col B"));
    expect(result.current.columns).toHaveLength(2);

    act(() => result.current.resetBoard());
    expect(result.current.columns).toHaveLength(0);

    act(() => result.current.undo());
    expect(result.current.columns).toHaveLength(2);
  });

  it("can undo setColumns (import)", () => {
    const { result } = renderHook(() => useBoard(), { wrapper });

    act(() => result.current.resetBoard());
    act(() => result.current.addColumn("Original"));

    const now = Date.now();
    const imported = [
      {
        id: "imp-1",
        title: "Imported",
        cards: [],
        createdAt: now,
        updatedAt: now,
      },
    ];
    act(() => result.current.setColumns(imported));
    expect(result.current.columns[0].title).toBe("Imported");

    act(() => result.current.undo());
    expect(result.current.columns[0].title).toBe("Original");
  });

  it("can redo after undo", () => {
    const { result } = renderHook(() => useBoard(), { wrapper });

    act(() => result.current.resetBoard());
    act(() => result.current.addColumn("Col"));
    act(() => result.current.undo());
    expect(result.current.columns).toHaveLength(0);
    expect(result.current.canRedo).toBe(true);

    act(() => result.current.redo());
    expect(result.current.columns).toHaveLength(1);
    expect(result.current.columns[0].title).toBe("Col");
  });

  it("clears redo on new mutation", () => {
    const { result } = renderHook(() => useBoard(), { wrapper });

    act(() => result.current.resetBoard());
    act(() => result.current.addColumn("A"));
    act(() => result.current.addColumn("B"));
    act(() => result.current.undo());
    expect(result.current.canRedo).toBe(true);

    act(() => result.current.addColumn("C"));
    expect(result.current.canRedo).toBe(false);
  });

  it("can undo moveCard", () => {
    const { result } = renderHook(() => useBoard(), { wrapper });

    act(() => result.current.resetBoard());
    act(() => result.current.addColumn("Col A"));
    act(() => result.current.addColumn("Col B"));
    const colAId = result.current.columns[0].id;
    const colBId = result.current.columns[1].id;
    act(() => result.current.addCard(colAId, "Card 1"));
    const cardId = result.current.columns[0].cards[0].id;

    // Move card from Col A to Col B
    act(() => result.current.moveCard(colAId, colBId, cardId));
    expect(result.current.columns[0].cards).toHaveLength(0);
    expect(result.current.columns[1].cards).toHaveLength(1);
    expect(result.current.columns[1].cards[0].title).toBe("Card 1");

    // Undo should move it back
    act(() => result.current.undo());
    expect(result.current.columns[0].cards).toHaveLength(1);
    expect(result.current.columns[1].cards).toHaveLength(0);
    expect(result.current.columns[0].cards[0].title).toBe("Card 1");
  });

  it("moveCard to same column is a no-op", () => {
    const { result } = renderHook(() => useBoard(), { wrapper });

    act(() => result.current.resetBoard());
    act(() => result.current.addColumn("Col A"));
    const colAId = result.current.columns[0].id;
    act(() => result.current.addCard(colAId, "Card 1"));

    // Move to same column — should be a no-op
    act(() =>
      result.current.moveCard(
        colAId,
        colAId,
        result.current.columns[0].cards[0].id,
      ),
    );
    expect(result.current.columns[0].cards).toHaveLength(1);

    // Undo should go back to addCard, not moveCard
    act(() => result.current.undo());
    expect(result.current.columns[0].cards).toHaveLength(0);
  });

  it("no-op mutation does not create history entry", () => {
    const { result } = renderHook(() => useBoard(), { wrapper });

    act(() => result.current.resetBoard());
    act(() => result.current.addColumn("Col"));

    // removeCard on a non-existent card is a no-op (returns prev reference)
    act(() => result.current.removeCard("nonexistent", "nonexistent"));

    // Only 2 undo steps: addColumn and resetBoard
    act(() => result.current.undo());
    expect(result.current.columns).toHaveLength(0); // undid addColumn
  });

  it("keeps new card numbers unique after undoing a board clear", () => {
    const { result } = renderHook(() => useBoard(), { wrapper });
    const before = result.current.columns.flatMap((c) =>
      c.cards.map((card) => card.number),
    );
    expect(before.length).toBeGreaterThan(0);

    // Same calls Settings → Data → Clear board makes
    act(() => {
      result.current.resetBoard();
      result.current.setNextCardNumber(1);
    });
    act(() => result.current.undo());
    act(() => result.current.addCard(result.current.columns[0].id, "New"));

    const numbers = result.current.columns.flatMap((c) =>
      c.cards.map((card) => card.number),
    );
    expect(new Set(numbers).size).toBe(numbers.length);
    expect(Math.max(...numbers)).toBe(Math.max(...before) + 1);
  });
});
