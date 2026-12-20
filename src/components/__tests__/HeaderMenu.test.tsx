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

  it("focuses and cycles the live items after the menu is reopened", async () => {
    const user = userEvent.setup();
    renderMenu(2);
    const trigger = screen.getByRole("button", { name: "More" });

    await user.click(trigger);
    await user.keyboard("{Escape}");
    await user.click(trigger);

    const analytics = screen.getByRole("menuitem", { name: /analytics/i });
    const archive = screen.getByRole("menuitem", { name: /archive/i });
    expect(analytics).toHaveFocus();

    await user.keyboard("{End}");
    expect(archive).toHaveFocus();

    await user.keyboard("{ArrowDown}");
    expect(analytics).toHaveFocus();
  });

  it("skips Archive once the archive empties", async () => {
    const user = userEvent.setup();
    const onOpenModal = vi.fn();
    const { rerender } = render(
      <HeaderMenu archiveCount={1} onOpenModal={onOpenModal} />,
    );
    await user.click(screen.getByRole("button", { name: "More" }));

    rerender(<HeaderMenu archiveCount={0} onOpenModal={onOpenModal} />);

    const analytics = screen.getByRole("menuitem", { name: /analytics/i });
    expect(analytics).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(analytics).toHaveFocus();
    await user.keyboard("{End}");
    expect(analytics).toHaveFocus();
  });

  it("closes on Tab and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    render(
      <>
        <button type="button">Before</button>
        <HeaderMenu archiveCount={1} onOpenModal={vi.fn()} />
        <button type="button">Settings</button>
      </>,
    );
    const trigger = screen.getByRole("button", { name: "More" });

    await user.click(trigger);
    await user.tab();

    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("opens Archive when the item is clicked", async () => {
    const user = userEvent.setup();
    const { onOpenModal } = renderMenu(1);

    await user.click(screen.getByRole("button", { name: "More" }));
    await user.click(screen.getByRole("menuitem", { name: /archive/i }));

    expect(onOpenModal).toHaveBeenCalledWith("archive");
  });

  it("toggles closed when the trigger is clicked again", async () => {
    const user = userEvent.setup();
    renderMenu(0);
    const trigger = screen.getByRole("button", { name: "More" });

    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    await user.click(trigger);

    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("hides the More tooltip while the menu is open so it can't peek out underneath", async () => {
    const user = userEvent.setup();
    renderMenu(0);
    const trigger = screen.getByRole("button", { name: "More" });
    expect(screen.getByRole("tooltip", { hidden: true })).toHaveTextContent(
      "More",
    );

    await user.click(trigger);
    expect(
      screen.queryByRole("tooltip", { hidden: true }),
    ).not.toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.getByRole("tooltip", { hidden: true })).toBeInTheDocument();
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
