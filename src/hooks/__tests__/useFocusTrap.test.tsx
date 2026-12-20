import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useRef } from "react";
import { describe, it, expect } from "vitest";
import { useFocusTrap } from "../useFocusTrap";

function ToastRegion({ withToast }: { withToast: boolean }) {
  return (
    <div data-testid="toast-region" data-focus-trap-allow="">
      {withToast && (
        <>
          <button type="button">Undo</button>
          <button type="button">Dismiss</button>
        </>
      )}
    </div>
  );
}

function Harness({
  withToast,
  toastFirst = false,
}: {
  withToast: boolean;
  toastFirst?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, true);

  return (
    <div>
      {toastFirst && <ToastRegion withToast={withToast} />}
      <button type="button">Outside</button>
      <div ref={ref} role="dialog" aria-label="Test dialog">
        <button type="button">First</button>
        <button type="button">Last</button>
      </div>
      {!toastFirst && <ToastRegion withToast={withToast} />}
    </div>
  );
}

function Inner() {
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, true);
  return (
    <div ref={ref} role="dialog" aria-label="Inner dialog">
      <button type="button">Inner only</button>
    </div>
  );
}

function NestedHarness({ innerOpen }: { innerOpen: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, true);
  return (
    <>
      <ToastRegion withToast />
      <div ref={ref} role="dialog" aria-label="Outer dialog">
        <button type="button">Outer only</button>
      </div>
      {innerOpen && <Inner />}
    </>
  );
}

describe("useFocusTrap with allowed regions", () => {
  it("cycles from the dialog into the toast and back", async () => {
    const user = userEvent.setup();
    render(<Harness withToast />);

    const first = screen.getByRole("button", { name: "First" });
    const last = screen.getByRole("button", { name: "Last" });
    const undo = screen.getByRole("button", { name: "Undo" });
    const dismiss = screen.getByRole("button", { name: "Dismiss" });

    expect(screen.getByRole("dialog")).toHaveFocus();

    await user.tab();
    expect(first).toHaveFocus();

    await user.tab();
    expect(last).toHaveFocus();

    await user.tab();
    expect(undo).toHaveFocus();

    await user.tab();
    expect(dismiss).toHaveFocus();

    await user.tab();
    expect(first).toHaveFocus();
  });

  it("wraps Shift+Tab from the toast into the dialog", async () => {
    const user = userEvent.setup();
    render(<Harness withToast />);

    const undo = screen.getByRole("button", { name: "Undo" });
    const last = screen.getByRole("button", { name: "Last" });

    undo.focus();
    expect(undo).toHaveFocus();

    await user.tab({ shift: true });
    expect(last).toHaveFocus();
  });

  it("keeps the plain cycle when no toast is visible", async () => {
    const user = userEvent.setup();
    render(<Harness withToast={false} />);

    const first = screen.getByRole("button", { name: "First" });
    const last = screen.getByRole("button", { name: "Last" });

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

  it("reaches the toast even when it comes before the dialog in the DOM", async () => {
    // In the app the toast region mounts at startup, so modals portalled
    // later sit after it in document order.
    const user = userEvent.setup();
    render(<Harness withToast toastFirst />);

    const first = screen.getByRole("button", { name: "First" });
    const last = screen.getByRole("button", { name: "Last" });
    const undo = screen.getByRole("button", { name: "Undo" });
    const dismiss = screen.getByRole("button", { name: "Dismiss" });

    last.focus();
    await user.tab();
    expect(undo).toHaveFocus();

    await user.tab();
    expect(dismiss).toHaveFocus();

    await user.tab();
    expect(first).toHaveFocus();

    await user.tab({ shift: true });
    expect(dismiss).toHaveFocus();
  });

  it("only the topmost trap handles Tab while focus is in the toast", async () => {
    const user = userEvent.setup();
    // The inner dialog opens after the outer one, as a confirm dialog would.
    const { rerender } = render(<NestedHarness innerOpen={false} />);
    rerender(<NestedHarness innerOpen />);

    const innerOnly = screen.getByRole("button", { name: "Inner only" });
    const undo = screen.getByRole("button", { name: "Undo" });

    expect(screen.getByRole("dialog", { name: "Inner dialog" })).toHaveFocus();
    await user.tab();
    expect(innerOnly).toHaveFocus();
    await user.tab();
    expect(undo).toHaveFocus();

    await user.tab();
    expect(screen.getByRole("button", { name: "Dismiss" })).toHaveFocus();

    // Wraps to the inner dialog, never to the outer one
    await user.tab();
    expect(innerOnly).toHaveFocus();
  });

  it("does not move focus when a toast appears", () => {
    const { rerender } = render(<Harness withToast={false} />);
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveFocus();

    rerender(<Harness withToast />);
    expect(dialog).toHaveFocus();
  });
});
