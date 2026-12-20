import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, beforeEach } from "vitest";
import { BoardProvider } from "../BoardProvider";
import { useBoard } from "../useBoard";
import { useUndoToast } from "../useUndoToast";
import { ToastProvider } from "../../components/shared/ToastProvider";
import { seedBoard } from "../../utils/db";
import { makeCard, makeColumn, resetCardNumber } from "../../test/builders";

function Harness() {
  const { columns, archiveCard, addCard } = useBoard();
  const { showUndo } = useUndoToast();
  const col = columns[0];

  return (
    <div>
      <ul>
        {col?.cards.map((c) => (
          <li key={c.id}>{c.title}</li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => {
          const card = col?.cards[0];
          if (!col || !card) return;
          archiveCard(col.id, card.id);
          showUndo("Card archived");
        }}
      >
        Archive first
      </button>
      <button
        type="button"
        onClick={() => {
          if (!col) return;
          addCard(col.id, "Another card");
        }}
      >
        Add another
      </button>
    </div>
  );
}

function renderHarness() {
  return render(
    <BoardProvider>
      <ToastProvider>
        <Harness />
      </ToastProvider>
    </BoardProvider>,
  );
}

describe("useUndoToast", () => {
  beforeEach(() => {
    resetCardNumber();
    seedBoard({
      columns: [
        makeColumn({
          id: "col-1",
          title: "To Do",
          cards: [makeCard({ id: "card-1", title: "Ship phase 1" })],
        }),
      ],
      archive: [],
    });
  });

  it("restores the archived card when Undo is clicked", async () => {
    const user = userEvent.setup();
    renderHarness();

    expect(screen.getByText("Ship phase 1")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Archive first" }));
    expect(screen.queryByText("Ship phase 1")).not.toBeInTheDocument();
    expect(screen.getByText("Card archived")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(screen.getByText("Ship phase 1")).toBeInTheDocument();
    expect(screen.queryByText("Card archived")).not.toBeInTheDocument();
  });

  it("dismisses the toast when another board mutation happens", async () => {
    const user = userEvent.setup();
    renderHarness();

    await user.click(screen.getByRole("button", { name: "Archive first" }));
    expect(screen.getByText("Card archived")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Add another" }));
    expect(screen.queryByText("Card archived")).not.toBeInTheDocument();
  });
});
