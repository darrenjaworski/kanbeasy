import "@testing-library/jest-dom";
import { useEffect, useRef, useState } from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { Modal } from "../Modal";

describe("Modal", () => {
  it("calls onClose on Escape", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <Modal open onClose={onClose} title="First">
        <button type="button">Action</button>
      </Modal>,
    );

    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("closes only the topmost modal on Escape when two modals are open", async () => {
    const user = userEvent.setup();
    const onCloseFirst = vi.fn();
    const onCloseSecond = vi.fn();

    function StackedModals() {
      const [secondOpen, setSecondOpen] = useState(true);
      return (
        <>
          <Modal open onClose={onCloseFirst} title="First">
            <button type="button">First action</button>
          </Modal>
          <Modal
            open={secondOpen}
            onClose={() => {
              onCloseSecond();
              setSecondOpen(false);
            }}
            title="Second"
          >
            <button type="button">Second action</button>
          </Modal>
        </>
      );
    }

    render(<StackedModals />);

    await user.keyboard("{Escape}");
    expect(onCloseSecond).toHaveBeenCalledTimes(1);
    expect(onCloseFirst).not.toHaveBeenCalled();

    await user.keyboard("{Escape}");
    expect(onCloseFirst).toHaveBeenCalledTimes(1);
  });

  it("does not close when a child keydown handler calls preventDefault on Escape", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <Modal open onClose={onClose} title="Guarded">
        <input
          type="text"
          aria-label="Card note"
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.preventDefault();
            }
          }}
        />
      </Modal>,
    );

    const input = screen.getByLabelText("Card note");
    await user.click(input);
    await user.keyboard("{Escape}");

    expect(onClose).not.toHaveBeenCalled();
  });

  it("traps Tab and Shift+Tab focus within the modal", async () => {
    const user = userEvent.setup();

    render(
      <div>
        <button type="button">Outside</button>
        <Modal open onClose={vi.fn()}>
          <button type="button">First</button>
          <button type="button">Last</button>
        </Modal>
      </div>,
    );

    const first = screen.getByRole("button", { name: "First" });
    const last = screen.getByRole("button", { name: "Last" });

    // The dialog itself takes focus on open, so no control (typically the
    // close button) shows a focus ring or tooltip until the user presses Tab
    expect(screen.getByRole("dialog")).toHaveFocus();

    await user.tab();
    expect(first).toHaveFocus();

    await user.tab();
    expect(last).toHaveFocus();

    await user.tab();
    expect(first).toHaveFocus();

    await user.tab({ shift: true });
    expect(last).toHaveFocus();
  });

  it("Shift+Tab from the freshly opened dialog goes to its last control", async () => {
    const user = userEvent.setup();
    render(
      <Modal open onClose={vi.fn()} title="Dialog">
        <button type="button">First</button>
        <button type="button">Last</button>
      </Modal>,
    );

    await user.tab({ shift: true });
    expect(screen.getByRole("button", { name: "Last" })).toHaveFocus();
  });

  it("restores focus to the trigger element when closed", async () => {
    const user = userEvent.setup();

    function ModalWithTrigger() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            Open modal
          </button>
          <Modal open={open} onClose={() => setOpen(false)} title="Dialog">
            <button type="button">Inside</button>
          </Modal>
        </>
      );
    }

    render(<ModalWithTrigger />);

    const trigger = screen.getByRole("button", { name: "Open modal" });
    await user.click(trigger);

    expect(screen.getByRole("button", { name: "Inside" })).toBeInTheDocument();
    expect(trigger).not.toHaveFocus();

    await user.keyboard("{Escape}");

    expect(
      screen.queryByRole("button", { name: "Inside" }),
    ).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("does not steal focus from a child that focuses itself on mount", () => {
    function AutoFocusedInput() {
      const ref = useRef<HTMLInputElement>(null);
      useEffect(() => {
        ref.current?.focus();
      }, []);
      return <input ref={ref} type="text" aria-label="Search input" />;
    }

    render(
      <Modal open onClose={vi.fn()} title="Search">
        <AutoFocusedInput />
      </Modal>,
    );

    expect(screen.getByLabelText("Search input")).toHaveFocus();
  });

  it("gives each modal a unique accessible label id, even with the same title", () => {
    render(
      <>
        <Modal open onClose={() => {}} title="Clear all data?">
          <p>One</p>
        </Modal>
        <Modal open onClose={() => {}} title="Clear all data?">
          <p>Two</p>
        </Modal>
      </>,
    );

    const dialogs = screen.getAllByRole("dialog", { name: "Clear all data?" });
    expect(dialogs).toHaveLength(2);
    const ids = dialogs.map((d) => d.getAttribute("aria-labelledby"));
    expect(ids[0]).toBeTruthy();
    expect(ids[0]).not.toBe(ids[1]);
    for (const [i, dialog] of dialogs.entries()) {
      const heading = within(dialog).getByRole("heading", {
        name: "Clear all data?",
      });
      expect(heading).toHaveAttribute("id", ids[i]);
    }
  });
});
