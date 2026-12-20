import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { ActionMenu } from "../ActionMenu";

function setup(onArchive = vi.fn(), onCopy = vi.fn()) {
  render(
    <>
      <p>outside</p>
      <ActionMenu
        label="Card actions for Plan"
        data-testid="menu-trigger"
        items={[
          { label: "Copy card", onSelect: onCopy },
          { label: "Archive card", onSelect: onArchive, danger: true },
        ]}
      />
    </>,
  );
  return { onArchive, onCopy, trigger: screen.getByTestId("menu-trigger") };
}

describe("ActionMenu", () => {
  it("is a labelled menu button that is closed at first", () => {
    const { trigger } = setup();
    expect(trigger).toHaveAccessibleName("Card actions for Plan");
    expect(trigger).toHaveAttribute("aria-haspopup", "menu");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("opens on click, toggles aria-expanded and focuses the first item", async () => {
    const user = userEvent.setup();
    const { trigger } = setup();

    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("menu")).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Copy card" })).toHaveFocus();

    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("moves focus with the arrow, Home and End keys, wrapping at the ends", async () => {
    const user = userEvent.setup();
    const { trigger } = setup();
    await user.click(trigger);

    const copy = screen.getByRole("menuitem", { name: "Copy card" });
    const archive = screen.getByRole("menuitem", { name: "Archive card" });

    await user.keyboard("{ArrowDown}");
    expect(archive).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(copy).toHaveFocus();
    await user.keyboard("{ArrowUp}");
    expect(archive).toHaveFocus();
    await user.keyboard("{Home}");
    expect(copy).toHaveFocus();
    await user.keyboard("{End}");
    expect(archive).toHaveFocus();
  });

  it("closes on Escape and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    const { trigger } = setup();
    await user.click(trigger);

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("runs the chosen item's action and closes the menu", async () => {
    const user = userEvent.setup();
    const { onArchive, onCopy, trigger } = setup();
    await user.click(trigger);

    await user.click(screen.getByRole("menuitem", { name: "Archive card" }));

    expect(onArchive).toHaveBeenCalledTimes(1);
    expect(onCopy).not.toHaveBeenCalled();
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("activates an item with Enter", async () => {
    const user = userEvent.setup();
    const { onCopy, trigger } = setup();
    await user.click(trigger);

    await user.keyboard("{Enter}");

    expect(onCopy).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("closes when the pointer goes elsewhere", async () => {
    const user = userEvent.setup();
    const { trigger } = setup();
    await user.click(trigger);

    await user.click(screen.getByText("outside"));

    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("closes on Tab and moves focus back to the trigger", async () => {
    const user = userEvent.setup();
    const { trigger } = setup();
    await user.click(trigger);

    await user.keyboard("{Tab}");

    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});
