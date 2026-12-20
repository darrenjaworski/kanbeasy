import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { AddColumn } from "../AddColumn";

describe("AddColumn", () => {
  it("renders a slim strip by default", () => {
    render(<AddColumn handleOnClick={vi.fn()} />);
    const button = screen.getByRole("button", { name: "Add column" });
    expect(button).toHaveTextContent("+ Add column");
    expect(button).toHaveClass("h-10", "w-40");
    expect(button).not.toHaveClass("min-h-28");
  });

  it("renders the call to action on an empty board", () => {
    render(<AddColumn variant="empty" handleOnClick={vi.fn()} />);
    const button = screen.getByRole("button", { name: "Add column" });
    expect(button).toHaveTextContent("Add your first column");
    expect(button).not.toHaveTextContent("+ Add column");
  });

  it.each(["strip", "empty"] as const)(
    "calls handleOnClick from the %s variant",
    async (variant) => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      render(<AddColumn variant={variant} handleOnClick={onClick} />);

      await user.click(screen.getByTestId("add-column-button"));

      expect(onClick).toHaveBeenCalledTimes(1);
    },
  );
});
