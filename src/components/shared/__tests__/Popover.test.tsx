import "@testing-library/jest-dom";
import { useRef, useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, it, expect, vi } from "vitest";
import { Popover } from "../Popover";
import { Modal } from "../Modal";

function Harness({
  onClose: onCloseSpy = () => {},
  align,
}: {
  onClose?: () => void;
  align?: "start" | "end";
}) {
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLButtonElement>(null);
  return (
    <>
      <button ref={anchorRef} type="button" onClick={() => setOpen((o) => !o)}>
        Anchor
      </button>
      <button type="button">Elsewhere</button>
      <Popover
        open={open}
        onClose={() => {
          onCloseSpy();
          setOpen(false);
        }}
        anchorRef={anchorRef}
        align={align}
        data-testid="popover"
      >
        <button type="button">Inside</button>
      </Popover>
    </>
  );
}

describe("Popover", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders nothing while closed", () => {
    render(<Harness />);
    expect(screen.queryByTestId("popover")).not.toBeInTheDocument();
  });

  it("portals its content to document.body", async () => {
    const user = userEvent.setup();
    const { container } = render(<Harness />);
    await user.click(screen.getByRole("button", { name: "Anchor" }));

    const popover = screen.getByTestId("popover");
    expect(document.body).toContainElement(popover);
    expect(container).not.toContainElement(popover);
  });

  it("closes once on a pointer press outside", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<Harness onClose={onClose} />);
    await user.click(screen.getByRole("button", { name: "Anchor" }));

    await user.click(screen.getByRole("button", { name: "Elsewhere" }));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId("popover")).not.toBeInTheDocument();
  });

  it("stays open on a press inside, and leaves anchor presses to the anchor", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<Harness onClose={onClose} />);
    const anchor = screen.getByRole("button", { name: "Anchor" });
    await user.click(anchor);

    await user.click(screen.getByRole("button", { name: "Inside" }));
    expect(screen.getByTestId("popover")).toBeInTheDocument();

    // The anchor's own click toggles it closed; the outside handler stays out
    await user.click(anchor);
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.queryByTestId("popover")).not.toBeInTheDocument();
  });

  it("closes on Escape and returns focus to the anchor when focus was inside", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const anchor = screen.getByRole("button", { name: "Anchor" });
    await user.click(anchor);
    screen.getByRole("button", { name: "Inside" }).focus();

    await user.keyboard("{Escape}");

    expect(screen.queryByTestId("popover")).not.toBeInTheDocument();
    expect(anchor).toHaveFocus();
  });

  it("does not steal focus back when closed by a press elsewhere", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole("button", { name: "Anchor" }));

    const elsewhere = screen.getByRole("button", { name: "Elsewhere" });
    await user.click(elsewhere);

    expect(elsewhere).toHaveFocus();
  });

  it("keeps Escape from closing a surrounding modal", async () => {
    const user = userEvent.setup();
    const onModalClose = vi.fn();
    render(
      <Modal open onClose={onModalClose} title="Settings">
        <Harness />
      </Modal>,
    );
    await user.click(screen.getByRole("button", { name: "Anchor" }));

    await user.keyboard("{Escape}");
    expect(screen.queryByTestId("popover")).not.toBeInTheDocument();
    expect(onModalClose).not.toHaveBeenCalled();

    await user.keyboard("{Escape}");
    expect(onModalClose).toHaveBeenCalledTimes(1);
  });

  it("aligns to the anchor's edge and stays inside the viewport", async () => {
    const user = userEvent.setup();
    render(<Harness align="end" />);
    const anchor = screen.getByRole("button", { name: "Anchor" });
    vi.spyOn(anchor, "getBoundingClientRect").mockReturnValue({
      top: 10,
      bottom: 40,
      left: 0,
      right: 30,
      width: 30,
      height: 30,
      x: 0,
      y: 10,
      toJSON: () => ({}),
    });
    // jsdom has no layout: give the popover a width so clamping is visible
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(200);

    await user.click(anchor);

    const popover = screen.getByTestId("popover");
    // right-aligned would put it at 30 - 200 = -170; clamped to the 8px edge
    expect(popover.style.left).toBe("8px");
    expect(popover.style.top).toBe("46px");
  });

  it("stops listening once closed", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<Harness onClose={onClose} />);
    await user.click(screen.getByRole("button", { name: "Anchor" }));
    await user.keyboard("{Escape}");
    onClose.mockClear();

    fireEvent.pointerDown(document.body);
    fireEvent.keyDown(document, { key: "Escape" });

    expect(onClose).not.toHaveBeenCalled();
  });
});
