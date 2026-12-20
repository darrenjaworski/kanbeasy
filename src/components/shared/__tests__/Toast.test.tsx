import "@testing-library/jest-dom";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { ToastProvider } from "../ToastProvider";
import { useToast } from "../useToast";

function ToastTrigger({
  message = "Card archived",
  action,
}: Readonly<{
  message?: string;
  action?: { label: string; onClick: () => void };
}>) {
  const { show } = useToast();
  return (
    <button type="button" onClick={() => show({ message, action })}>
      Show {message}
    </button>
  );
}

/** Shows "Old toast", then "New toast", then dismisses by the old toast's id. */
function StaleDismissTrigger() {
  const { show, dismiss } = useToast();
  return (
    <button
      type="button"
      onClick={() => {
        const oldId = show({ message: "Old toast" });
        show({ message: "New toast" });
        dismiss(oldId);
      }}
    >
      Run stale dismiss
    </button>
  );
}

describe("Toast", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("mounts a persistent polite status live region before any toast is shown", () => {
    render(
      <ToastProvider>
        <div>App</div>
      </ToastProvider>,
    );

    const region = screen.getByRole("status");
    expect(region).toHaveAttribute("aria-live", "polite");
    expect(screen.queryByTestId("toast")).not.toBeInTheDocument();
  });

  it("shows a message and dismisses when the close button is clicked", () => {
    render(
      <ToastProvider>
        <ToastTrigger message="Card archived" />
      </ToastProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Show Card archived" }));
    expect(screen.getByText("Card archived")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(screen.queryByText("Card archived")).not.toBeInTheDocument();
  });

  it("fires the action callback and dismisses the toast", () => {
    const onUndo = vi.fn();
    render(
      <ToastProvider>
        <ToastTrigger
          message="Card archived"
          action={{ label: "Undo", onClick: onUndo }}
        />
      </ToastProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Show Card archived" }));
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));

    expect(onUndo).toHaveBeenCalledOnce();
    expect(screen.queryByText("Card archived")).not.toBeInTheDocument();
  });

  it("auto-dismisses after 6 seconds and pauses while hovered", () => {
    vi.useFakeTimers();
    render(
      <ToastProvider>
        <ToastTrigger message="Board cleared" />
      </ToastProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Show Board cleared" }));
    expect(screen.getByText("Board cleared")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.getByText("Board cleared")).toBeInTheDocument();

    // Hovering pauses the countdown
    fireEvent.mouseEnter(screen.getByTestId("toast"));
    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(screen.getByText("Board cleared")).toBeInTheDocument();

    // Leaving resumes the remaining time
    fireEvent.mouseLeave(screen.getByTestId("toast"));
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.queryByText("Board cleared")).not.toBeInTheDocument();
  });

  it("replaces an existing toast when a new one is shown", () => {
    render(
      <ToastProvider>
        <ToastTrigger message="First toast" />
        <ToastTrigger message="Second toast" />
      </ToastProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Show First toast" }));
    expect(screen.getByText("First toast")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Show Second toast" }));
    expect(screen.queryByText("First toast")).not.toBeInTheDocument();
    expect(screen.getByText("Second toast")).toBeInTheDocument();
  });

  it("returns focus to the previously focused element when a focused toast is dismissed", () => {
    function Harness() {
      return (
        <ToastProvider>
          <button type="button">Before</button>
          <ToastTrigger
            message="Board cleared"
            action={{ label: "Undo", onClick: vi.fn() }}
          />
        </ToastProvider>
      );
    }

    render(<Harness />);
    const before = screen.getByRole("button", { name: "Before" });
    fireEvent.click(screen.getByRole("button", { name: "Show Board cleared" }));
    const action = screen.getByTestId("toast-action");

    before.focus();
    // Simulate Tab moving from the dialog into the toast's action
    fireEvent.focus(action, { relatedTarget: before });

    fireEvent.click(action);
    expect(before).toHaveFocus();
  });

  it("ignores a dismiss scoped to a toast that was already replaced", () => {
    render(
      <ToastProvider>
        <StaleDismissTrigger />
      </ToastProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Run stale dismiss" }));
    expect(screen.queryByText("Old toast")).not.toBeInTheDocument();
    expect(screen.getByText("New toast")).toBeInTheDocument();
  });
});
