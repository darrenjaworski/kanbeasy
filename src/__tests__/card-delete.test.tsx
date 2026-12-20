import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderApp } from "../test/renderApp";
import { describe, it, expect } from "vitest";
import { chooseCardAction } from "../test/menus";

describe("card delete", () => {
  it("archives a card from a column using the card's archive button", async () => {
    const user = userEvent.setup();
    renderApp();

    // Add column
    await user.click(screen.getByRole("button", { name: /add column/i }));
    const column = screen.getByRole("region", { name: /new column/i });

    // Add two cards
    const addBtn = within(column as HTMLElement).getByRole("button", {
      name: /add card/i,
    });
    await user.click(addBtn);
    await user.click(addBtn);

    // Two cards exist
    expect(
      within(column as HTMLElement).getAllByText(/new card/i),
    ).toHaveLength(2);

    // Click the archive button on the first card in the column
    const firstCardText = within(column as HTMLElement).getAllByText(
      /new card/i,
    )[0];
    // eslint-disable-next-line testing-library/no-node-access -- closest("div") navigates to card wrapper which has no accessible role
    const firstCard = firstCardText.closest("div");
    await chooseCardAction(user, firstCard as HTMLElement, /archive card/i);

    // Only one card remains
    expect(
      within(column as HTMLElement).getAllByText(/new card/i),
    ).toHaveLength(1);
  });
});
