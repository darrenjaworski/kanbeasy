import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { HeaderMenu } from "../HeaderMenu";

function renderMenu(archiveCount = 0) {
  const onOpenModal = vi.fn();
  render(<HeaderMenu archiveCount={archiveCount} onOpenModal={onOpenModal} />);
  return { onOpenModal };
}

describe("HeaderMenu", () => {
  it("opens and shows Analytics, without Archive when empty", async () => {
    const user = userEvent.setup();
    renderMenu(0);

    await user.click(screen.getByRole("button", { name: "More" }));

    const menu = screen.getByRole("menu", { name: "More" });
    expect(menu).toBeInTheDocument();
    expect(
      screen.getByRole("menuitem", { name: /analytics/i }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("menuitem", { name: /archive/i }),
    ).not.toBeInTheDocument();
  });

  it("shows Archive with a count when the archive has cards", async () => {
    const user = userEvent.setup();
    renderMenu(3);

    await user.click(screen.getByRole("button", { name: "More" }));

    expect(
      screen.getByRole("menuitem", { name: /archive \(3\)/i }),
    ).toBeInTheDocument();
  });

  it("opens on keyboard focus and closes on Escape, returning focus to the trigger", async () => {
    const user = userEvent.setup();
    renderMenu(0);

    const trigger = screen.getByRole("button", { name: "More" });
    trigger.focus();
    await user.keyboard("{Enter}");

    expect(screen.getByRole("menu")).toBeInTheDocument();

    await user.keyboard("{Escape}");

    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("closes when clicking outside", async () => {
    const user = userEvent.setup();
    renderMenu(0);

    await user.click(screen.getByRole("button", { name: "More" }));
    expect(screen.getByRole("menu")).toBeInTheDocument();

    await user.click(document.body);

    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("moves focus with arrow keys and wraps around", async () => {
    const user = userEvent.setup();
    renderMenu(2);

    await user.click(screen.getByRole("button", { name: "More" }));

    const analytics = screen.getByRole("menuitem", { name: /analytics/i });
    const archive = screen.getByRole("menuitem", { name: /archive/i });
    expect(analytics).toHaveFocus();

    await user.keyboard("{ArrowDown}");
    expect(archive).toHaveFocus();

    await user.keyboard("{ArrowDown}");
    expect(analytics).toHaveFocus();

    await user.keyboard("{ArrowUp}");
    expect(archive).toHaveFocus();
  });

  it("opens Analytics when the item is clicked", async () => {
    const user = userEvent.setup();
    const { onOpenModal } = renderMenu(0);

    await user.click(screen.getByRole("button", { name: "More" }));
    await user.click(screen.getByRole("menuitem", { name: /analytics/i }));

    expect(onOpenModal).toHaveBeenCalledWith("analytics");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });
});
