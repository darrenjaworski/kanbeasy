import { render, screen, fireEvent } from "@testing-library/react";
import { WelcomeModal } from "../WelcomeModal";
import { STORAGE_KEYS } from "../../constants/storage";
import { seedKv, kvGet } from "../../utils/db";
import { describe, it, expect, vi, afterEach } from "vitest";

function mockMatchMedia(mobile: boolean) {
  vi.spyOn(window, "matchMedia").mockImplementation((query: string) => ({
    matches: query === "(max-width: 639px)" ? mobile : false,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })) as unknown as typeof window.matchMedia;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("WelcomeModal", () => {
  it("should display the modal if the user has not seen it before", () => {
    mockMatchMedia(false);
    render(<WelcomeModal />);
    expect(screen.getByText(/Welcome to Kanbeasy/i)).toBeInTheDocument();
  });

  it("should not display the modal if the user has already seen it", () => {
    seedKv(STORAGE_KEYS.HAS_SEEN_WELCOME, "true");
    render(<WelcomeModal />);
    expect(screen.queryByText(/Welcome to Kanbeasy/i)).not.toBeInTheDocument();
  });

  it("shows the three quick tips", () => {
    mockMatchMedia(false);
    render(<WelcomeModal />);

    expect(
      screen.getByText(/Your board is ready with a few example cards/),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Move cards to the right as work progresses."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Open a card to add notes, a checklist or a due date."),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Everything stays on this device. Back it up from Settings → Data.",
      ),
    ).toBeInTheDocument();
  });

  it("shows the keyboard shortcut tip on desktop", () => {
    mockMatchMedia(false);
    render(<WelcomeModal />);
    expect(
      // jsdom's user agent is neither Mac nor iOS
      screen.getByText("Press Ctrl+K to see every command."),
    ).toBeInTheDocument();
  });

  it("hides the keyboard shortcut tip on mobile", () => {
    mockMatchMedia(true);
    render(<WelcomeModal />);
    expect(screen.queryByText(/to see every command/)).not.toBeInTheDocument();
    expect(
      screen.getByText("Move cards to the right as work progresses."),
    ).toBeInTheDocument();
  });

  it("should hide the modal when the user clicks Get started", () => {
    mockMatchMedia(false);
    render(<WelcomeModal />);
    fireEvent.click(screen.getByTestId("get-started-button"));

    expect(screen.queryByText(/Welcome to Kanbeasy/i)).not.toBeInTheDocument();
    expect(kvGet(STORAGE_KEYS.HAS_SEEN_WELCOME, null)).toBe("true");
  });
});
