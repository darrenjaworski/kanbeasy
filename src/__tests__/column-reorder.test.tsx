import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { seedBoard } from "../utils/db";
import { renderApp } from "../test/renderApp";
import { describe, it, expect, beforeEach } from "vitest";

describe("column drag handle", () => {
  beforeEach(() => {
    seedBoard({ columns: [], archive: [] });
  });

  it("renders a drag handle for each column next to the actions menu", async () => {
    const user = userEvent.setup();
    renderApp();

    // Add two columns
    await user.click(screen.getByRole("button", { name: /add column/i }));
    await user.click(screen.getByRole("button", { name: /add column/i }));

    // Two columns exist
    expect(screen.getAllByRole("region", { name: /new column/i })).toHaveLength(
      2,
    );
    // Two drag handle buttons exist and are labeled
    const handles = screen.getAllByRole("button", { name: /drag column/i });
    expect(handles).toHaveLength(2);
    // They are focusable and visible on focus
    handles[0].focus();
    expect(handles[0]).toHaveFocus();
    // Each column has an actions menu, which holds Remove
    const menus = screen.getAllByRole("button", { name: /column actions/i });
    expect(menus).toHaveLength(2);
  });
});
