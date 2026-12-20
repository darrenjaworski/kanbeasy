import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useRef } from "react";
import { describe, it, expect } from "vitest";
import { useFocusTrap } from "../useFocusTrap";

function Harness({ withToast }: { withToast: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, true);

  return (
    <div>
      <button type="button">Outside</button>
      <div ref={ref} role="dialog" aria-label="Test dialog">
        <button type="button">First</button>
        <button type="button">Last</button>
      </div>
      <div data-testid="toast-region" data-focus-trap-allow="">
        {withToast && (
          <>
            <button type="button">Undo</button>
            <button type="button">Dismiss</button>
          </>
        )}
      </div>
    </div>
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

    expect(first).toHaveFocus();

    await user.tab();
    expect(last).toHaveFocus();

    await user.tab();
    expect(first).toHaveFocus();

    await user.tab({ shift: true });
    expect(last).toHaveFocus();
  });

  it("does not move focus when a toast appears", () => {
    const { rerender } = render(<Harness withToast={false} />);
    const first = screen.getByRole("button", { name: "First" });
    expect(first).toHaveFocus();

    rerender(<Harness withToast />);
    expect(first).toHaveFocus();
  });
});
